import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";
import { Secret, TOTP } from "otpauth";
import {
  can,
  permissionSchema,
  tokenSchema,
  type AdminAccount,
  type AdminIdentity,
  type Permission,
} from "../lib/admin-model.ts";
import { audit, InputError, one, rows, transaction } from "./database.ts";

export const sessionCookie = "__Host-manisa-admin";
export const sessionSeconds = 8 * 60 * 60;
const invitationLifetime = 24 * 60 * 60 * 1000;
const derive = promisify(scrypt);
const invalidCredentials = "نام کاربری، گذرواژه یا کد تأیید معتبر نیست.";

type AdminRow = {
  id: string;
  username: string;
  super: number;
  permissions: string;
  state: AdminAccount["state"];
  password_hash: string | null;
  otp_secret: string | null;
  otp_counter: number;
  revision: number;
};

export function configuredOrigin(value: string | undefined) {
  if (!value) return undefined;
  const url = new URL(value);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (value !== url.origin || (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
    throw new Error("Manisa origins must be HTTPS origins. HTTP is allowed only on loopback.");
  }
  return url.origin;
}

export function readAuthKey() {
  const value = process.env["MANISA_AUTH_KEY"];
  if (!value || !/^[a-f0-9]{64}$/i.test(value)) return undefined;
  return Buffer.from(value, "hex");
}

export function adminOrigin() {
  return configuredOrigin(process.env["MANISA_ADMIN_ORIGIN"]);
}

export function assertAdminOrigin(request: Request) {
  const origin = adminOrigin();
  if (!origin || request.headers.get("origin") !== origin) {
    throw new InputError("درخواست از نشانی مدیریت مانیسا ارسال نشده است.", 403);
  }
}

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function newToken() {
  return randomBytes(32).toString("hex");
}

function identity(row: AdminRow): AdminIdentity {
  return {
    id: row.id,
    username: row.username,
    superAdmin: row.super === 1,
    permissions: permissionSchema.parse(JSON.parse(row.permissions)),
  };
}

function seal(key: Buffer, value: string, context: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(context));
  const payload = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), payload]).toString("base64url");
}

function unseal(key: Buffer, encrypted: string, context: string) {
  const data = Buffer.from(encrypted, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8");
}

function getCounter(secret: string, code: string, timestamp: number) {
  const generator = new TOTP({ secret: Secret.fromBase32(secret), issuer: "Manisa", period: 30 });
  const delta = generator.validate({ token: code, timestamp, window: 1 });
  return delta === null ? -1 : Math.floor(timestamp / 30000) + delta;
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await derive(password, salt, 64)) as Buffer;
  return salt + ":" + hash.toString("hex");
}

async function verifyPassword(password: string, stored: string | null | undefined) {
  const [salt = "", hash = ""] = (stored ?? "00000000000000000000000000000000:").split(":");
  const candidate = (await derive(password, salt, 64)) as Buffer;
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function rateLimit(db: DatabaseSync, buckets: readonly (readonly [string, number])[], now: number) {
  const interval = 10 * 60 * 1000;
  const allowed = transaction(db, () => {
    db.prepare("DELETE FROM rate_limits WHERE starts <= ?").run(now - interval);
    for (const [bucket, max] of buckets) {
      const row = one<{ attempts: number }>(
        db,
        "SELECT attempts FROM rate_limits WHERE bucket=?",
        bucket,
      );
      if (row && row.attempts >= max) return false;
    }
    const increment = db.prepare(`
      INSERT INTO rate_limits(bucket,starts,attempts) VALUES (?,?,1)
      ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1
    `);
    for (const [bucket] of buckets) increment.run(bucket, now);
    return true;
  });
  if (!allowed)
    throw new InputError("تلاش‌های زیادی انجام شده است. چند دقیقهٔ دیگر دوباره امتحان کنید.", 429);
}

function startSession(db: DatabaseSync, id: string, now: number) {
  const token = newToken();
  db.prepare("DELETE FROM sessions WHERE expires <= ?").run(now);
  db.prepare("INSERT INTO sessions(digest,admin_id,expires) VALUES (?,?,?)").run(
    digest(token),
    id,
    now + sessionSeconds * 1000,
  );
  return token;
}

export function currentAdmin(db: DatabaseSync, token: string | undefined, now = Date.now()) {
  if (!tokenSchema.safeParse(token).success || !token) return null;
  const row = one<AdminRow>(
    db,
    `
    SELECT admins.* FROM sessions JOIN admins ON admins.id=sessions.admin_id
    WHERE sessions.digest=? AND sessions.expires>? AND admins.state='active'
  `,
    digest(token),
    now,
  );
  return row ? identity(row) : null;
}

export function requireAdmin(db: DatabaseSync, token: string | undefined, permission?: Permission) {
  const admin = currentAdmin(db, token);
  if (!admin) throw new InputError("برای ادامه وارد پنل مدیریت شوید.", 401);
  if (permission && !can(admin, permission))
    throw new InputError("این دسترسی برای شما فعال نیست.", 403);
  return admin;
}

export function requireSuperAdmin(actor: AdminIdentity) {
  if (!actor.superAdmin) throw new InputError("این کار به دسترسی مدیر اصلی نیاز دارد.", 403);
}

export async function login(
  db: DatabaseSync,
  key: Buffer,
  username: string,
  password: string,
  code: string,
  now = Date.now(),
) {
  rateLimit(
    db,
    [
      ["login:all", 100],
      ["login:" + username, 8],
    ],
    now,
  );
  const account = one<AdminRow>(db, "SELECT * FROM admins WHERE username=?", username);
  const valid = await verifyPassword(password, account?.password_hash);
  if (!valid || account?.state !== "active" || !account.otp_secret) {
    throw new InputError(invalidCredentials, 401);
  }
  const counter = getCounter(unseal(key, account.otp_secret, account.id), code, now);
  if (counter < 0) throw new InputError(invalidCredentials, 401);
  return transaction(db, () => {
    const changed = db
      .prepare(
        `
      UPDATE admins SET otp_counter=? WHERE id=? AND state='active' AND revision=? AND otp_counter<?
    `,
      )
      .run(counter, account.id, account.revision, counter);
    if (!changed.changes) throw new InputError(invalidCredentials, 401);
    audit(db, account.id, "admin.login", account.username);
    return startSession(db, account.id, now);
  });
}

export function logout(db: DatabaseSync, token: string | undefined) {
  if (token) db.prepare("DELETE FROM sessions WHERE digest=?").run(digest(token));
}

function issueInvitation(db: DatabaseSync, id: string, now: number) {
  const token = newToken();
  db.prepare("DELETE FROM invitations WHERE admin_id=?").run(id);
  db.prepare("INSERT INTO invitations(digest,admin_id,expires) VALUES (?,?,?)").run(
    digest(token),
    id,
    now + invitationLifetime,
  );
  return token;
}

export function bootstrapAdmin(db: DatabaseSync, username: string, now = Date.now()) {
  return transaction(db, () => {
    const existing = one<AdminRow>(db, "SELECT * FROM admins WHERE super=1 LIMIT 1");
    if (existing && (existing.state !== "pending" || existing.username !== username)) {
      throw new InputError("A primary administrator is already configured.", 409);
    }
    const id = existing?.id ?? randomUUID();
    if (!existing) {
      db.prepare(
        "INSERT INTO admins(id,username,super,permissions,state) VALUES (?,?,1,'[]','pending')",
      ).run(id, username);
    }
    audit(db, null, "admin.bootstrap", username);
    return issueInvitation(db, id, now);
  });
}

export function inviteAdmin(
  db: DatabaseSync,
  actor: AdminIdentity,
  username: string,
  permissions: Permission[],
  now = Date.now(),
) {
  requireSuperAdmin(actor);
  return transaction(db, () => {
    const existing = one<AdminRow>(db, "SELECT * FROM admins WHERE username=?", username);
    if (existing && (existing.password_hash || existing.super === 1)) {
      throw new InputError("این نام کاربری قبلاً استفاده شده است.", 409);
    }
    const id = existing?.id ?? randomUUID();
    const flags = JSON.stringify([...new Set(permissions)]);
    if (existing) {
      db.prepare(
        "UPDATE admins SET permissions=?,state='pending',revision=revision+1 WHERE id=?",
      ).run(flags, id);
    } else {
      db.prepare(
        "INSERT INTO admins(id,username,super,permissions,state) VALUES (?,?,0,?,'pending')",
      ).run(id, username, flags);
    }
    audit(db, actor.id, "admin.invite", username);
    return issueInvitation(db, id, now);
  });
}

function invitedAdmin(db: DatabaseSync, token: string, now: number) {
  const account = one<AdminRow>(
    db,
    `
    SELECT admins.* FROM invitations JOIN admins ON admins.id=invitations.admin_id
    WHERE invitations.digest=? AND invitations.expires>? AND admins.state='pending'
  `,
    digest(token),
    now,
  );
  if (!account) throw new InputError("کد فعال‌سازی معتبر نیست یا منقضی شده است.", 400);
  return account;
}

export function startEnrollment(db: DatabaseSync, key: Buffer, token: string, now = Date.now()) {
  rateLimit(db, [["enroll:all", 100]], now);
  const account = invitedAdmin(db, token, now);
  const secret = new Secret({ size: 20 }).base32;
  return { username: account.username, secret, setup: seal(key, secret, digest(token)) };
}

export async function finishEnrollment(
  db: DatabaseSync,
  key: Buffer,
  token: string,
  setup: string,
  password: string,
  code: string,
  now = Date.now(),
) {
  const invitationDigest = digest(token);
  rateLimit(
    db,
    [
      ["enroll:all", 100],
      ["enroll:" + invitationDigest, 12],
    ],
    now,
  );
  const account = invitedAdmin(db, token, now);
  let seed: string;
  try {
    seed = unseal(key, setup, invitationDigest);
  } catch {
    throw new InputError("راه‌اندازی تأیید دومرحله‌ای معتبر نیست.");
  }
  const counter = getCounter(seed, code, now);
  if (counter < 0) throw new InputError("کد تأیید دومرحله‌ای معتبر نیست.");
  const passwordHash = await hashPassword(password);
  return transaction(db, () => {
    if (invitedAdmin(db, token, Date.now()).id !== account.id)
      throw new InputError(invalidCredentials, 400);
    db.prepare(
      `
      UPDATE admins SET state='active',password_hash=?,otp_secret=?,otp_counter=?,revision=revision+1
      WHERE id=?
    `,
    ).run(passwordHash, seal(key, seed, account.id), counter, account.id);
    db.prepare("DELETE FROM invitations WHERE digest=?").run(invitationDigest);
    audit(db, account.id, "admin.activate", account.username);
    return startSession(db, account.id, now);
  });
}

export function listAdmins(db: DatabaseSync, actor: AdminIdentity): AdminAccount[] {
  requireSuperAdmin(actor);
  return rows<AdminRow>(db, "SELECT * FROM admins ORDER BY super DESC,username").map((row) => ({
    ...identity(row),
    state: row.state,
    enrolled: Boolean(row.password_hash),
    revision: row.revision,
  }));
}

export function updateAdmin(
  db: DatabaseSync,
  actor: AdminIdentity,
  id: string,
  revision: number,
  state: "active" | "disabled",
  permissions: Permission[],
) {
  requireSuperAdmin(actor);
  transaction(db, () => {
    const account = one<AdminRow>(db, "SELECT * FROM admins WHERE id=?", id);
    if (!account || account.super || (state === "active" && !account.password_hash)) {
      throw new InputError("تغییر وضعیت این حساب امکان‌پذیر نیست.", 409);
    }
    if (account.revision !== revision)
      throw new InputError("حساب تغییر کرده است. فهرست را دوباره بارگذاری کنید.", 409);
    db.prepare("UPDATE admins SET state=?,permissions=?,revision=revision+1 WHERE id=?").run(
      state,
      JSON.stringify([...new Set(permissions)]),
      id,
    );
    db.prepare("DELETE FROM sessions WHERE admin_id=?").run(id);
    db.prepare("DELETE FROM invitations WHERE admin_id=?").run(id);
    audit(db, actor.id, "admin.access." + state, account.username);
  });
}

function resetEnrollment(db: DatabaseSync, account: AdminRow, actor: string | null, now: number) {
  db.prepare(
    `
    UPDATE admins SET state='pending',password_hash=NULL,otp_secret=NULL,otp_counter=-1,revision=revision+1
    WHERE id=?
  `,
  ).run(account.id);
  db.prepare("DELETE FROM sessions WHERE admin_id=?").run(account.id);
  audit(db, actor, "admin.reset_enrollment", account.username);
  return issueInvitation(db, account.id, now);
}

export function resetStaffEnrollment(
  db: DatabaseSync,
  actor: AdminIdentity,
  id: string,
  revision: number,
  now = Date.now(),
) {
  requireSuperAdmin(actor);
  return transaction(db, () => {
    const account = one<AdminRow>(db, "SELECT * FROM admins WHERE id=?", id);
    if (!account || account.super || account.revision !== revision) {
      throw new InputError("حساب تغییر کرده است یا قابل بازنشانی نیست.", 409);
    }
    return resetEnrollment(db, account, actor.id, now);
  });
}

export function recoverPrimaryAdmin(db: DatabaseSync, username: string, now = Date.now()) {
  return transaction(db, () => {
    const account = one<AdminRow>(
      db,
      "SELECT * FROM admins WHERE username=? AND super=1",
      username,
    );
    if (!account) throw new InputError("The primary administrator was not found.", 404);
    return resetEnrollment(db, account, null, now);
  });
}

export function recentAudit(db: DatabaseSync, actor: AdminIdentity) {
  requireSuperAdmin(actor);
  return rows<{
    id: string;
    actor: string | null;
    action: string;
    subject: string;
    createdAt: number;
  }>(
    db,
    `
    SELECT audit.id, admins.username AS actor, action, subject, created_at AS createdAt
    FROM audit LEFT JOIN admins ON admins.id=audit.actor
    ORDER BY created_at DESC LIMIT 100
  `,
  );
}
