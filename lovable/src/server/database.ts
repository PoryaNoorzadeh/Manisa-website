import { randomUUID } from "node:crypto";
import { mkdirSync, statSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { posts, products } from "../lib/data.ts";

export class InputError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function rows<T>(db: DatabaseSync, statement: string, ...args: SQLInputValue[]): T[] {
  return db.prepare(statement).all(...args) as T[];
}

export function one<T>(
  db: DatabaseSync,
  statement: string,
  ...args: SQLInputValue[]
): T | undefined {
  return db.prepare(statement).get(...args) as T | undefined;
}

export function transaction<T>(db: DatabaseSync, operation: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function audit(db: DatabaseSync, actor: string | null, action: string, subject: string) {
  db.prepare(
    "INSERT INTO audit (id, actor, action, subject, created_at) VALUES (?, ?, ?, ?, ?)",
  ).run(randomUUID(), actor, action, subject, Date.now());
}

export function openDatabase(filename: string) {
  const db = new DatabaseSync(filename);
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;");
  transaction(db, () => {
    const version = one<{ user_version: number }>(db, "PRAGMA user_version")?.user_version;
    if (version === 2) return;
    if (version !== 0 && version !== 1) throw new Error("Unsupported Manisa database version.");
    if (version === 0) {
      db.exec(`
      CREATE TABLE admins (
        id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE,
        super INTEGER NOT NULL CHECK (super IN (0, 1)), permissions TEXT NOT NULL,
        state TEXT NOT NULL CHECK (state IN ('pending', 'active', 'disabled')),
        password_hash TEXT, otp_secret TEXT, otp_counter INTEGER NOT NULL DEFAULT -1,
        revision INTEGER NOT NULL DEFAULT 1
      ) STRICT;
      CREATE TABLE invitations (
        digest TEXT PRIMARY KEY, admin_id TEXT NOT NULL UNIQUE REFERENCES admins(id),
        expires INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE sessions (
        digest TEXT PRIMARY KEY, admin_id TEXT NOT NULL REFERENCES admins(id), expires INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX sessions_admin ON sessions(admin_id);
      CREATE TABLE rate_limits (
        bucket TEXT PRIMARY KEY, starts INTEGER NOT NULL, attempts INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE audit (
        id TEXT PRIMARY KEY, actor TEXT REFERENCES admins(id), action TEXT NOT NULL,
        subject TEXT NOT NULL, created_at INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX audit_recent ON audit(created_at DESC);
      CREATE TABLE catalog (
        slug TEXT PRIMARY KEY, payload TEXT NOT NULL, visible INTEGER NOT NULL CHECK (visible IN (0, 1)),
        revision INTEGER NOT NULL DEFAULT 1, position INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE articles (
        slug TEXT PRIMARY KEY, payload TEXT NOT NULL, visible INTEGER NOT NULL CHECK (visible IN (0, 1)),
        revision INTEGER NOT NULL DEFAULT 1, position INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE releases (
        id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('firmware', 'android')),
        target TEXT NOT NULL, variant TEXT NOT NULL, version TEXT NOT NULL, build INTEGER NOT NULL,
        notes TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('draft', 'validated', 'published', 'paused', 'revoked')),
        percent INTEGER NOT NULL DEFAULT 0 CHECK (percent BETWEEN 0 AND 100),
        sha256 TEXT, size INTEGER, key_id TEXT, signature TEXT,
        created_at INTEGER NOT NULL, published_at INTEGER, revision INTEGER NOT NULL DEFAULT 1,
        UNIQUE(kind, target, variant, build), UNIQUE(kind, target, variant, version)
      ) STRICT;
      CREATE INDEX rollout_candidates ON releases(kind, target, variant, status, build DESC);
      CREATE TABLE update_clients (
        id TEXT PRIMARY KEY, digest TEXT NOT NULL UNIQUE, kind TEXT NOT NULL,
        target TEXT NOT NULL, variant TEXT NOT NULL, label TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1
      ) STRICT;
    `);
      const productInsert = db.prepare(
        "INSERT INTO catalog(slug,payload,visible,position) VALUES (?,?,1,?)",
      );
      products.forEach((product, index) => {
        productInsert.run(
          product.slug,
          JSON.stringify({ ...product, priceToman: null, stock: 0 }),
          index,
        );
      });
      const postInsert = db.prepare(
        "INSERT INTO articles(slug,payload,visible,position) VALUES (?,?,1,?)",
      );
      posts.forEach((post, index) => postInsert.run(post.slug, JSON.stringify(post), index));
    }
    db.exec(`
      CREATE TABLE webmail_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        url TEXT NOT NULL
      ) STRICT;
      PRAGMA user_version=2;
    `);
  });
  return db;
}

let currentDatabase: DatabaseSync | undefined;

export function dataDirectory() {
  const path = process.env["MANISA_DATA_DIR"];
  if (!path) return undefined;
  if (!isAbsolute(path)) throw new Error("MANISA_DATA_DIR must be an absolute path.");
  return path;
}

export function getDatabase() {
  const path = dataDirectory();
  if (!path) return undefined;
  if (!currentDatabase) {
    mkdirSync(path, { mode: 0o700, recursive: true });
    if ((statSync(path).mode & 0o077) !== 0) {
      throw new Error("MANISA_DATA_DIR must be private to the application user (mode 0700).");
    }
    currentDatabase = openDatabase(join(path, "manisa.sqlite"));
  }
  return currentDatabase;
}

export function requireDatabase() {
  const db = getDatabase();
  if (!db) throw new InputError("ذخیره‌سازی مانیسا تنظیم نشده است.", 503);
  return db;
}
