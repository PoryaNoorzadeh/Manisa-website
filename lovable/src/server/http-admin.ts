import {
  deleteCookie,
  getCookie,
  getRequest,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";
import {
  adminOrigin,
  assertAdminOrigin,
  readAuthKey,
  requireAdmin,
  sessionCookie,
  sessionSeconds,
} from "./auth.ts";
import { getDatabase, InputError, requireDatabase } from "./database.ts";
import type { Permission } from "../lib/admin-model.ts";

const cookieOptions = { secure: true, httpOnly: true, sameSite: "strict", path: "/" } as const;

export function noStore() {
  setResponseHeader("Cache-Control", "private, no-store");
}

export function authResources() {
  const db = getDatabase();
  const key = readAuthKey();
  return db && key && adminOrigin() ? { db, key } : null;
}

export function adminActor(permission?: Permission) {
  noStore();
  const resources = authResources();
  if (!resources) throw new InputError("پنل مدیریت برای این محیط تنظیم نشده است.", 503);
  return { ...resources, actor: requireAdmin(resources.db, getCookie(sessionCookie), permission) };
}

export function addSession(token: string) {
  setCookie(sessionCookie, token, { ...cookieOptions, maxAge: sessionSeconds });
}

export function removeSession() {
  deleteCookie(sessionCookie, cookieOptions);
}

export function adminMutation() {
  noStore();
  assertAdminOrigin(getRequest());
  const resources = authResources();
  if (!resources) throw new InputError("پنل مدیریت برای این محیط تنظیم نشده است.", 503);
  return resources;
}

export function requestActor(request: Request, permission: Permission) {
  if (!authResources()) throw new InputError("پنل مدیریت برای این محیط تنظیم نشده است.", 503);
  assertAdminOrigin(request);
  const prefix = sessionCookie + "=";
  const cookie = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix));
  const db = requireDatabase();
  return requireAdmin(db, cookie?.slice(prefix.length), permission);
}
