import type { DatabaseSync } from "node:sqlite";
import type { AdminIdentity } from "../lib/admin-model.ts";
import { requireSuperAdmin } from "./auth.ts";
import { audit, InputError, one, transaction } from "./database.ts";

export function readWebmail(db: DatabaseSync, actor: AdminIdentity) {
  requireSuperAdmin(actor);
  return one<{ url: string }>(db, "SELECT url FROM webmail_settings WHERE id=1")?.url ?? "";
}

export function saveWebmail(db: DatabaseSync, actor: AdminIdentity, value: string) {
  requireSuperAdmin(actor);
  if (!value) {
    transaction(db, () => {
      const result = db.prepare("DELETE FROM webmail_settings WHERE id=1").run();
      if (result.changes) audit(db, actor.id, "webmail.clear", "webmail");
    });
    return;
  }

  let url: URL;
  try {
    url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      /(?:^|\/)cpsess\d+(?:\/|$)/i.test(decodeURIComponent(url.pathname))
    ) {
      throw new Error("Invalid webmail URL");
    }
  } catch {
    throw new InputError("نشانی ثابت و HTTPS وب‌میل را بدون پارامتر یا شناسهٔ نشست وارد کنید.");
  }

  transaction(db, () => {
    const change = db
      .prepare(
        `
      INSERT INTO webmail_settings(id,url) VALUES (1,?)
      ON CONFLICT(id) DO UPDATE SET url=excluded.url WHERE url<>excluded.url
    `,
      )
      .run(url.href);
    if (change.changes) audit(db, actor.id, "webmail.configure", url.host);
  });
}
