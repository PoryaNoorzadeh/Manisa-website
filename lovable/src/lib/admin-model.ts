import { z } from "zod";

export const permissions = [
  "catalog.write",
  "content.publish",
  "releases.upload",
  "releases.approve",
] as const;
export type Permission = (typeof permissions)[number];

export type AdminIdentity = {
  id: string;
  username: string;
  superAdmin: boolean;
  permissions: Permission[];
};

export type AdminAccount = AdminIdentity & {
  state: "pending" | "active" | "disabled";
  enrolled: boolean;
  revision: number;
};

export function can(admin: AdminIdentity, permission: Permission) {
  return admin.superAdmin || admin.permissions.includes(permission);
}

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9_.-]{2,63}$/);
export const passwordSchema = z.string().min(14).max(128);
export const otpSchema = z.string().regex(/^[0-9]{6}$/);
export const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);
export const idSchema = z.uuid();
export const slugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
export const permissionSchema = z.array(z.enum(permissions)).max(permissions.length);
export const revisionSchema = z.number().int().min(0);

function title(max: number) {
  return z.string().trim().min(1).max(max);
}

const editorialFields = { slug: slugSchema, revision: revisionSchema, visible: z.boolean() };
export const productInput = z.object({
  ...editorialFields,
  name: title(120),
  short: title(240),
  description: title(4000),
  category: title(90),
  image: z.enum(["/images/switch.jpg", "/images/hub.jpg", "/images/app.jpg", "/images/hero.jpg"]),
  features: z.array(title(100)).max(16),
  priceToman: z.number().int().min(0).max(1_000_000_000_000).nullable(),
  stock: z.number().int().min(0).max(1_000_000),
});

export const postInput = z.object({
  ...editorialFields,
  title: title(150),
  excerpt: title(320),
  content: title(30000),
  category: title(90),
  image: productInput.shape.image,
});

export const releaseKind = z.enum(["firmware", "android"]);
export const releaseStatus = z.enum(["draft", "validated", "published", "paused", "revoked"]);
export const releaseIdPart = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:[._-][a-z0-9]+)*$/)
  .max(100);
export const releaseBuild = z.number().int().min(1).max(2_100_000_000);
export const releasePercent = z.number().int().min(1).max(100);
export const releaseDraft = z.object({
  kind: releaseKind,
  target: releaseIdPart,
  variant: releaseIdPart,
  version: z
    .string()
    .trim()
    .regex(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
    .max(32),
  build: releaseBuild,
  notes: title(4000),
});

export const sha256Schema = z.string().regex(/^[a-f0-9]{64}$/);
export const signatureInput = z.object({
  keyId: sha256Schema,
  signature: z.string().regex(/^[A-Za-z0-9+/]{86}==$/),
});

export const artifactLimit = 150 * 1024 * 1024;
export const releaseManifest = releaseDraft.extend({
  sha256: sha256Schema,
  size: z.number().int().min(1).max(artifactLimit),
  keyId: sha256Schema,
});

export type ReleaseDraft = z.infer<typeof releaseDraft>;
export type ReleaseManifest = z.infer<typeof releaseManifest>;
export type ReleaseStatus = z.infer<typeof releaseStatus>;
export type ProductInput = z.infer<typeof productInput>;
export type PostInput = z.infer<typeof postInput>;

export function manifestBytes(manifest: ReleaseManifest) {
  const { kind, target, variant, version, build, notes, sha256, size, keyId } = manifest;
  return new TextEncoder().encode(
    JSON.stringify({
      schema: 1,
      kind,
      target,
      variant,
      version,
      build,
      notes,
      sha256,
      size,
      keyId,
    }),
  );
}
