import { createHash, randomBytes, randomUUID } from "node:crypto";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { tokenSchema, type ReleaseDraft } from "../lib/admin-model.ts";
import { configuredOrigin, digest } from "./auth.ts";
import { audit, dataDirectory, InputError, one, requireDatabase, transaction } from "./database.ts";
import {
  artifactResponse,
  isTrustedManifest,
  publishedReleases,
  storedManifest,
} from "./releases.ts";

type ClientTarget = Pick<ReleaseDraft, "kind" | "target" | "variant">;
type Client = ClientTarget & { id: string };

export function createUpdateClient(db: DatabaseSync, target: ClientTarget, label: string) {
  const id = randomUUID();
  const token = randomBytes(32).toString("hex");
  transaction(db, () => {
    db.prepare(
      `
      INSERT INTO update_clients(id,digest,kind,target,variant,label) VALUES (?,?,?,?,?,?)
    `,
    ).run(id, digest(token), target.kind, target.target, target.variant, label);
    audit(db, null, "update_client.create", id);
  });
  return { id, token };
}

export function revokeUpdateClient(db: DatabaseSync, id: string) {
  transaction(db, () => {
    const changed = db
      .prepare("UPDATE update_clients SET active=0 WHERE id=? AND active=1")
      .run(id);
    if (!changed.changes)
      throw new InputError("Update client was not found or is already disabled.", 404);
    audit(db, null, "update_client.revoke", id);
  });
}

function updateContext(request: Request) {
  const origin = configuredOrigin(process.env["MANISA_UPDATES_ORIGIN"]);
  if (!origin || new URL(request.url).host !== new URL(origin).host) {
    throw new InputError("Not found", 404);
  }
  const db = requireDatabase();
  const match = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get("authorization") ?? "");
  const token = match?.[1];
  if (!token || !tokenSchema.safeParse(token).success) throw new InputError("Unauthorized", 401);
  const client = one<Client>(
    db,
    `
    SELECT id,kind,target,variant FROM update_clients WHERE digest=? AND active=1
  `,
    digest(token),
  );
  if (!client) throw new InputError("Unauthorized", 401);
  const url = new URL(request.url);
  const buildValue = url.searchParams.get("build");
  if (
    buildValue === null ||
    !/^(0|[1-9]\d{0,9})$/.test(buildValue) ||
    Number(buildValue) > 2_100_000_000
  ) {
    throw new InputError("A valid installed build is required", 400);
  }
  return { origin, db, client, build: Number(buildValue) };
}

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export function rolloutEligible(release: { id: string; percent: number }, clientId: string) {
  const bucket = createHash("sha256")
    .update(release.id + ":" + clientId)
    .digest()
    .readUInt32BE();
  return bucket / 0x100000000 < release.percent / 100;
}

export async function serveUpdate(request: Request, artifactId?: string) {
  try {
    const { origin, db, client, build } = updateContext(request);
    const candidates = publishedReleases(
      db,
      client.kind,
      client.target,
      client.variant,
      build,
    ).filter((release) => rolloutEligible(release, client.id));
    if (artifactId && !candidates.some((release) => release.id === artifactId)) {
      throw new InputError("Not found", 404);
    }
    const directory = join(dataDirectory()!, "artifacts");
    for (const release of candidates) {
      if (artifactId && release.id !== artifactId) continue;
      if (!release.signature) continue;
      const manifest = storedManifest(release);
      if (!(await isTrustedManifest(manifest, release.signature))) continue;
      const item = await stat(join(directory, manifest.sha256)).catch(() => undefined);
      if (!item?.isFile() || item.size !== manifest.size) continue;
      const fresh = updateContext(request);
      const stillEligible = publishedReleases(
        db,
        client.kind,
        client.target,
        client.variant,
        build,
      ).some((current) => current.id === release.id && rolloutEligible(current, fresh.client.id));
      if (!stillEligible) continue;
      if (artifactId) return artifactResponse(directory, release, manifest);
      const download = new URL("/api/updates/artifacts/" + release.id, origin);
      download.searchParams.set("build", String(build));
      return Response.json(
        { manifest, signature: release.signature, download: download.href },
        { headers },
      );
    }
    if (artifactId) throw new InputError("Not found", 404);
    return new Response(null, { status: 204, headers });
  } catch (error) {
    if (error instanceof InputError)
      return Response.json({ error: error.message }, { status: error.status, headers });
    console.error("Update delivery failed", error);
    return Response.json({ error: "Update service unavailable" }, { status: 503, headers });
  }
}
