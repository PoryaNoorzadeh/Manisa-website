import { createHash, createPublicKey, randomUUID, verify } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { link, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import type { DatabaseSync } from "node:sqlite";
import {
  artifactLimit,
  manifestBytes,
  releaseManifest,
  sha256Schema,
  type AdminIdentity,
  type ReleaseDraft,
  type ReleaseManifest,
  type ReleaseStatus,
} from "../lib/admin-model.ts";
import { audit, InputError, one, rows, transaction } from "./database.ts";
import { verifyAndroidArtifact } from "./android.ts";

export type Release = ReleaseDraft & {
  id: string;
  status: ReleaseStatus;
  percent: number;
  sha256: string | null;
  size: number | null;
  keyId: string | null;
  signature: string | null;
  revision: number;
};

const fields =
  "id,kind,target,variant,version,build,notes,status,percent,sha256,size,key_id AS keyId,signature,revision";

export function listReleases(db: DatabaseSync) {
  return rows<Release>(db, `SELECT ${fields} FROM releases ORDER BY created_at DESC LIMIT 200`);
}

export function findRelease(db: DatabaseSync, id: string) {
  return one<Release>(db, `SELECT ${fields} FROM releases WHERE id=?`, id);
}

function requireRelease(db: DatabaseSync, id: string) {
  const release = findRelease(db, id);
  if (!release) throw new InputError("نسخه پیدا نشد.", 404);
  return release;
}

export function publishedReleases(
  db: DatabaseSync,
  kind: string,
  target: string,
  variant: string,
  currentBuild: number,
) {
  return rows<Release>(
    db,
    `
    SELECT ${fields} FROM releases
    WHERE kind=? AND target=? AND variant=? AND status='published' AND build>?
    ORDER BY build DESC
  `,
    kind,
    target,
    variant,
    currentBuild,
  );
}

export function createDraft(db: DatabaseSync, actor: string, draft: ReleaseDraft) {
  const id = randomUUID();
  return transaction(db, () => {
    const change = db
      .prepare(
        `
      INSERT INTO releases(id,kind,target,variant,version,build,notes,status,created_at)
      VALUES (?,?,?,?,?,?,?,'draft',?) ON CONFLICT DO NOTHING
    `,
      )
      .run(
        id,
        draft.kind,
        draft.target,
        draft.variant,
        draft.version,
        draft.build,
        draft.notes,
        Date.now(),
      );
    if (!change.changes)
      throw new InputError("نسخه یا شمارهٔ ساخت برای این مقصد قبلاً ثبت شده است.", 409);
    audit(db, actor, "release.create", id);
    return id;
  });
}

function trustDirectory() {
  const path = process.env["MANISA_RELEASE_TRUST_DIR"];
  if (!path || !isAbsolute(path)) throw new InputError("کلیدهای تأیید انتشار تنظیم نشده‌اند.", 503);
  return path;
}

export function keyFingerprint(key: ReturnType<typeof createPublicKey>) {
  return createHash("sha256")
    .update(key.export({ type: "spki", format: "der" }))
    .digest("hex");
}

export async function isTrustedManifest(manifest: ReleaseManifest, signature: string) {
  const keyId = sha256Schema.parse(manifest.keyId);
  const bytes = Buffer.from(signature, "base64");
  if (bytes.length !== 64 || bytes.toString("base64") !== signature) return false;
  const directory = trustDirectory();
  try {
    const key = createPublicKey(await readFile(join(directory, keyId + ".pem")));
    return (
      key.asymmetricKeyType === "ed25519" &&
      keyFingerprint(key) === keyId &&
      verify(null, manifestBytes(manifest), key, bytes)
    );
  } catch {
    return false;
  }
}

export function storedManifest(release: Release) {
  return releaseManifest.parse(release);
}

export async function ingestArtifact(
  db: DatabaseSync,
  directory: string,
  authorize: () => AdminIdentity,
  id: string,
  body: ReadableStream<Uint8Array>,
  keyId: string,
  signature: string,
) {
  const release = requireRelease(db, id);
  if (release.status !== "draft") throw new InputError("فایل این نسخه قابل جایگزینی نیست.", 409);
  trustDirectory();
  const artifacts = join(directory, "artifacts");
  await mkdir(artifacts, { recursive: true, mode: 0o700 });
  const staging = await mkdtemp(join(artifacts, "upload-"));
  const file = join(staging, release.kind === "android" ? "artifact.apk" : "artifact.bin");
  const hash = createHash("sha256");
  let size = 0;
  try {
    const validate = new Transform({
      transform(chunk: Buffer, _encoding, callback) {
        size += chunk.length;
        if (size > artifactLimit) {
          callback(new InputError("حجم فایل از حد مجاز بیشتر است.", 413));
          return;
        }
        hash.update(chunk);
        callback(null, chunk);
      },
    });
    await pipeline(
      Readable.fromWeb(body as NodeReadableStream<Uint8Array>),
      validate,
      createWriteStream(file, { flags: "wx", mode: 0o600 }),
    );
    if (size === 0) throw new InputError("فایل نسخه خالی است.");
    const manifest = releaseManifest.parse({ ...release, sha256: hash.digest("hex"), size, keyId });
    if (!(await isTrustedManifest(manifest, signature))) {
      throw new InputError("امضای معتبر برای فایل و مشخصات این نسخه پیدا نشد.");
    }
    if (manifest.kind === "android") await verifyAndroidArtifact(file, manifest);

    // Link the immutable, content-addressed file before recording its validation.
    // A canceled concurrent upload can leave an unreferenced object, never a partial download.
    try {
      await link(file, join(artifacts, manifest.sha256));
    } catch (error) {
      if (!(error && typeof error === "object" && "code" in error && error.code === "EEXIST"))
        throw error;
    }
    transaction(db, () => {
      const actor = authorize();
      const changed = db
        .prepare(
          `
        UPDATE releases SET status='validated',sha256=?,size=?,key_id=?,signature=?,revision=revision+1
        WHERE id=? AND status='draft'
      `,
        )
        .run(manifest.sha256, manifest.size, keyId, signature, id);
      if (!changed.changes) throw new InputError("نسخه هم‌زمان تغییر کرده است.", 409);
      audit(db, actor.id, "release.validate", id);
    });
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

export type ReleaseAction = "publish" | "pause" | "revoke" | "rollout";

export async function changeRelease(
  db: DatabaseSync,
  authorize: () => AdminIdentity,
  id: string,
  revision: number,
  action: ReleaseAction,
  percent: number,
) {
  const release = requireRelease(db, id);
  if (action === "publish" || action === "rollout") {
    if (
      !release.signature ||
      !(await isTrustedManifest(storedManifest(release), release.signature))
    ) {
      throw new InputError("فایل و امضای نسخه باید قبل از انتشار تأیید شوند.", 409);
    }
  }
  transaction(db, () => {
    const actor = authorize();
    const current = requireRelease(db, id);
    if (current.revision !== revision)
      throw new InputError("نسخه تغییر کرده است. صفحه را دوباره بارگذاری کنید.", 409);
    let status: ReleaseStatus;
    let rollout = current.percent;
    switch (action) {
      case "publish": {
        if (current.status !== "validated" && current.status !== "paused") {
          throw new InputError("فقط نسخهٔ تأییدشده یا متوقف‌شده قابل انتشار است.", 409);
        }
        const newer = one<{ id: string }>(
          db,
          `
          SELECT id FROM releases WHERE kind=? AND target=? AND variant=?
          AND build>? AND published_at IS NOT NULL LIMIT 1
        `,
          current.kind,
          current.target,
          current.variant,
          current.build,
        );
        if (newer)
          throw new InputError("برای این مقصد قبلاً شمارهٔ ساخت جدیدتری منتشر شده است.", 409);
        status = "published";
        rollout = percent;
        break;
      }
      case "rollout":
        if (current.status !== "published") throw new InputError("نسخه باید منتشر شده باشد.", 409);
        status = "published";
        rollout = percent;
        break;
      case "pause":
        if (current.status !== "published") throw new InputError("نسخه باید منتشر شده باشد.", 409);
        status = "paused";
        break;
      case "revoke":
        if (current.status === "revoked") return;
        status = "revoked";
        break;
    }
    db.prepare(
      `
      UPDATE releases SET status=?,percent=?,revision=revision+1,
      published_at=CASE WHEN ?='published' THEN COALESCE(published_at,?) ELSE published_at END
      WHERE id=?
    `,
    ).run(status, rollout, status, Date.now(), id);
    audit(db, actor.id, "release." + action, `${id}:${rollout}`);
  });
}

export function artifactResponse(directory: string, release: Release, manifest: ReleaseManifest) {
  const stream = createReadStream(join(directory, manifest.sha256));
  const extension = release.kind === "android" ? "apk" : "bin";
  return new Response(Readable.toWeb(stream) as ReadableStream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(manifest.size),
      "Content-Disposition": `attachment; filename="${release.target}-${release.version}.${extension}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
