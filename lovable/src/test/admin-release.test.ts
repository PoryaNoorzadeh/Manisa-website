import { createServer } from "node:http";
import { once } from "node:events";
import { Route as checkRoute } from "@/routes/api.updates.check";
import { Route as artifactRoute } from "@/routes/api.updates.artifacts.$id";
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Secret, TOTP } from "otpauth";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manifestBytes, productInput, type ReleaseDraft } from "@/lib/admin-model";
import {
  assertAdminOrigin,
  bootstrapAdmin,
  currentAdmin,
  finishEnrollment,
  inviteAdmin,
  listAdmins,
  login,
  requireAdmin,
  recoverPrimaryAdmin,
  resetStaffEnrollment,
  startEnrollment,
  updateAdmin,
} from "@/server/auth";
import {
  listPosts,
  listProducts,
  publicPosts,
  publicProducts,
  savePost,
  saveProduct,
} from "@/server/content";
import { getDatabase, openDatabase } from "@/server/database";
import {
  changeRelease,
  createDraft,
  findRelease,
  ingestArtifact,
  keyFingerprint,
} from "@/server/releases";
import {
  createUpdateClient,
  revokeUpdateClient,
  rolloutEligible,
  serveUpdate,
} from "@/server/updates";

const password = "test-fixture-password-42";

async function activate(
  db: ReturnType<typeof openDatabase>,
  key: Buffer,
  code: string,
  now: number,
) {
  const { secret, setup } = startEnrollment(db, key, code, now);
  const otp = new TOTP({ secret: Secret.fromBase32(secret), issuer: "Manisa", period: 30 });
  const session = await finishEnrollment(
    db,
    key,
    code,
    setup,
    password,
    otp.generate({ timestamp: now }),
    now,
  );
  return { session, otp, setup };
}

afterEach(() => vi.unstubAllEnvs());

describe("administration", () => {
  it("enforces MFA, one-time tokens, permissions and session revocation", async () => {
    const db = openDatabase(":memory:");
    try {
      const now = Date.now();
      const key = randomBytes(32);
      const code = bootstrapAdmin(db, "primary", now);
      const primary = await activate(db, key, code, now);
      expect(currentAdmin(db, primary.session, now)?.superAdmin).toBe(true);
      expect(() => startEnrollment(db, key, code, now)).toThrow();
      await expect(
        login(db, key, "primary", password, primary.otp.generate({ timestamp: now }), now),
      ).rejects.toThrow();
      expect(() => bootstrapAdmin(db, "another", now)).toThrow();
      const manager = requireAdmin(db, primary.session);
      const invitation = inviteAdmin(db, manager, "uploader", ["releases.upload"], now);
      const staff = await activate(db, key, invitation, now);
      expect(requireAdmin(db, staff.session, "releases.upload").username).toBe("uploader");
      expect(() => requireAdmin(db, staff.session, "releases.approve")).toThrow();
      const account = listAdmins(db, manager).find((row) => row.username === "uploader")!;
      const staffNewSession = await login(
        db,
        key,
        "uploader",
        password,
        staff.otp.generate({ timestamp: now + 30_000 }),
        now + 30_000,
      );
      updateAdmin(db, manager, account.id, account.revision, "disabled", []);
      expect(currentAdmin(db, staff.session)).toBeNull();
      expect(currentAdmin(db, staffNewSession)).toBeNull();
      expect(() => updateAdmin(db, manager, manager.id, 0, "disabled", [])).toThrow();
      const disabled = listAdmins(db, manager).find((row) => row.id === account.id)!;
      const renewal = resetStaffEnrollment(db, manager, disabled.id, disabled.revision, now);
      expect(startEnrollment(db, key, renewal, now).username).toBe("uploader");
      const recovery = recoverPrimaryAdmin(db, "primary", now);
      expect(currentAdmin(db, primary.session)).toBeNull();
      expect(startEnrollment(db, key, recovery, now).username).toBe("primary");
    } finally {
      db.close();
    }
  });

  it("checks admin mutation origin and limits unauthenticated attempts", async () => {
    const db = openDatabase(":memory:");
    try {
      const now = Date.now();
      const key = randomBytes(32);
      vi.stubEnv("MANISA_ADMIN_ORIGIN", "https://admin.example.test");
      expect(() =>
        assertAdminOrigin(new Request("https://admin.example.test/action", { method: "POST" })),
      ).toThrow();
      expect(() =>
        assertAdminOrigin(
          new Request("https://admin.example.test/action", {
            method: "POST",
            headers: { origin: "https://admin.example.test" },
          }),
        ),
      ).not.toThrow();
      for (let attempt = 0; attempt < 8; attempt++) {
        await expect(login(db, key, "missing", password, "123456", now)).rejects.toMatchObject({
          status: 401,
        });
      }
      await expect(login(db, key, "missing", password, "123456", now)).rejects.toMatchObject({
        status: 429,
      });
    } finally {
      db.close();
    }
  });

  it("persists editorial changes and prevents overwriting a newer edit", async () => {
    const directory = await mkdtemp(join(tmpdir(), "manisa-editorial-test-"));
    const filename = join(directory, "content.sqlite");
    try {
      const db = openDatabase(filename);
      const key = randomBytes(32);
      const code = bootstrapAdmin(db, "primary");
      const { session } = await activate(db, key, code, Date.now());
      const actor = requireAdmin(db, session);
      const item = productInput.parse(listProducts(db)[0]);
      saveProduct(db, actor.id, { ...item, name: "نسخهٔ تغییر یافته", stock: 27 });
      expect(() => saveProduct(db, actor.id, { ...item, name: "ویرایش قدیمی" })).toThrow();
      const article = listPosts(db)[0]!;
      savePost(db, actor.id, { ...article, visible: false });
      db.close();

      const reopened = openDatabase(filename);
      expect(publicProducts(reopened)[0]).toMatchObject({ name: "نسخهٔ تغییر یافته" });
      expect(publicProducts(reopened)[0]).not.toHaveProperty("stock");
      expect(listProducts(reopened)[0]?.stock).toBe(27);
      expect(publicPosts(reopened).some(({ slug }) => slug === article.slug)).toBe(false);
      reopened.close();
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

describe("signed release delivery", () => {
  it("validates signatures, preserves staged eligibility and refuses paused or revoked releases", async () => {
    const directory = await mkdtemp(join(tmpdir(), "manisa-release-test-"));
    const trust = join(directory, "trust");
    await mkdir(trust);
    vi.stubEnv("MANISA_DATA_DIR", directory);
    vi.stubEnv("MANISA_RELEASE_TRUST_DIR", trust);
    vi.stubEnv("MANISA_UPDATES_ORIGIN", "https://update.example.test");
    const db = getDatabase()!;
    try {
      const now = Date.now();
      const key = randomBytes(32);
      const code = bootstrapAdmin(db, "primary", now);
      const { session } = await activate(db, key, code, now);
      const approve = () => requireAdmin(db, session, "releases.approve");
      const upload = () => requireAdmin(db, session, "releases.upload");
      const { privateKey, publicKey } = generateKeyPairSync("ed25519");
      const keyId = keyFingerprint(publicKey);
      await writeFile(
        join(trust, keyId + ".pem"),
        publicKey.export({ type: "spki", format: "pem" }),
      );
      const artifact = "harmless release fixture";
      const draft: ReleaseDraft = {
        kind: "firmware",
        target: "test-switch",
        variant: "rev-a",
        version: "2.0.0",
        build: 20,
        notes: "Test release",
      };
      const manifest = {
        ...draft,
        sha256: createHash("sha256").update(artifact).digest("hex"),
        keyId,
        size: Buffer.byteLength(artifact),
      };
      const signature = sign(null, manifestBytes(manifest), privateKey).toString("base64");
      const id = createDraft(db, upload().id, draft);
      await expect(changeRelease(db, approve, id, 1, "publish", 10)).rejects.toMatchObject({
        status: 409,
      });
      await expect(
        ingestArtifact(
          db,
          directory,
          upload,
          id,
          new Response("different").body!,
          keyId,
          signature,
        ),
      ).rejects.toMatchObject({ status: 400 });
      expect(findRelease(db, id)?.status).toBe("draft");
      await ingestArtifact(
        db,
        directory,
        upload,
        id,
        new Response(artifact).body!,
        keyId,
        signature,
      );
      expect(findRelease(db, id)?.status).toBe("validated");
      const client = createUpdateClient(db, draft, "correct target");
      const other = createUpdateClient(db, { ...draft, variant: "rev-b" }, "wrong variant");
      const check = (token: string, build = 1) =>
        new Request("https://update.example.test/api/updates/check?build=" + build, {
          headers: { authorization: "Bearer " + token },
        });
      await changeRelease(db, approve, id, 2, "publish", 10);
      expect((await serveUpdate(check(client.token))).status).toBe(
        rolloutEligible({ id, percent: 10 }, client.id) ? 200 : 204,
      );
      await changeRelease(db, approve, id, 3, "rollout", 100);
      expect((await serveUpdate(check(other.token))).status).toBe(204);
      expect((await serveUpdate(check(client.token, draft.build))).status).toBe(204);
      // Exercise the file routes over loopback, simulating TLS termination at ingress.
      const server = createServer(async (req, res) => {
        try {
          const url = new URL(req.url!, "https://update.example.test");
          const request = new Request(url, {
            headers: { authorization: req.headers.authorization ?? "" },
          });
          const params = { id: url.pathname.split("/").pop()! };
          const route = url.pathname === "/api/updates/check" ? checkRoute : artifactRoute;
          const handlers = route.options.server!.handlers!;
          if (typeof handlers === "function") throw Error("Expected GET handler");
          const get = handlers.GET as unknown as (ctx: {
            request: Request;
            params: typeof params;
          }) => Promise<Response>;
          const result = await get({ request, params });
          res.writeHead(result.status, Object.fromEntries(result.headers));
          res.end(Buffer.from(await result.arrayBuffer()));
        } catch {
          res.writeHead(500).end();
        }
      });
      server.listen(0, "127.0.0.1");
      await once(server, "listening");
      const address = server.address();
      if (!address || typeof address === "string") throw Error("No port");
      const local = (request: Request) => {
        const url = new URL(request.url);
        return fetch("http://127.0.0.1:" + address.port + url.pathname + url.search, {
          headers: request.headers,
          redirect: "error",
        });
      };
      let download: Request;
      try {
        expect((await local(check(other.token))).status).toBe(204);
        expect((await local(check(client.token, draft.build))).status).toBe(204);
        const wrong = createUpdateClient(db, { ...draft, target: "other" }, "wrong model");
        expect((await local(check(wrong.token))).status).toBe(204);
        expect((await local(check(client.token, -1))).status).toBe(400);
        expect((await local(check("invalid"))).status).toBe(401);
        const replace = db.prepare("UPDATE releases SET signature=? WHERE id=?");
        replace.run(Buffer.alloc(64).toString("base64"), id);
        expect((await local(check(client.token))).status).toBe(204);
        replace.run(signature, id);
        const descriptor = await (await local(check(client.token))).json();
        expect(descriptor.manifest).toEqual(manifest);
        expect(descriptor.signature).toBe(signature);
        download = new Request(descriptor.download, {
          headers: { authorization: "Bearer " + client.token },
        });
        expect((await local(new Request(descriptor.download))).status).toBe(401);
        const response = await local(download);
        expect(response.status).toBe(200);
        expect(await response.text()).toBe(artifact);
        await changeRelease(db, approve, id, 4, "pause", 100);
        expect((await local(download)).status).toBe(404);
        expect((await local(check(client.token))).status).toBe(204);
      } finally {
        server.close();
        await once(server, "close");
      }
      await expect(local(check(client.token))).rejects.toThrow();
      await changeRelease(db, approve, id, 5, "publish", 100);
      await changeRelease(db, approve, id, 6, "revoke", 100);
      expect((await serveUpdate(download, id)).status).toBe(404);
      await expect(changeRelease(db, approve, id, 7, "publish", 100)).rejects.toMatchObject({
        status: 409,
      });
      revokeUpdateClient(db, client.id);
      expect((await serveUpdate(check(client.token))).status).toBe(401);
    } finally {
      db.close();
      await rm(directory, { recursive: true, force: true });
    }
  });
});
