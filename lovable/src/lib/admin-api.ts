import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  idSchema,
  otpSchema,
  passwordSchema,
  postInput,
  productInput,
  releaseDraft,
  releasePercent,
  permissionSchema,
  revisionSchema,
  tokenSchema,
  usernameSchema,
} from "./admin-model";

export const adminSession = createServerFn({ method: "GET" }).handler(async () => {
  const [{ getCookie }, http, auth] = await Promise.all([
    import("@tanstack/react-start/server"),
    import("../server/http-admin"),
    import("../server/auth"),
  ]);
  http.noStore();
  const resources = http.authResources();
  return {
    configured: Boolean(resources),
    admin: resources ? auth.currentAdmin(resources.db, getCookie(auth.sessionCookie)) : null,
  };
});

export const adminCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { adminActor } = await import("../server/http-admin");
  const { listProducts } = await import("../server/content");
  return listProducts(adminActor("catalog.write").db);
});

export const adminPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { adminActor } = await import("../server/http-admin");
  const { listPosts } = await import("../server/content");
  return listPosts(adminActor("content.publish").db);
});

export const adminReleases = createServerFn({ method: "GET" }).handler(async () => {
  const { adminActor } = await import("../server/http-admin");
  const { listReleases } = await import("../server/releases");
  const { can } = await import("./admin-model");
  const { InputError } = await import("../server/database");
  const { db, actor } = adminActor();
  if (!can(actor, "releases.upload") && !can(actor, "releases.approve")) {
    throw new InputError("این دسترسی برای شما فعال نیست.", 403);
  }
  return listReleases(db);
});

export const adminUsers = createServerFn({ method: "GET" }).handler(async () => {
  const { adminActor } = await import("../server/http-admin");
  const { listAdmins, recentAudit } = await import("../server/auth");
  const { db, actor } = adminActor();
  return { accounts: listAdmins(db, actor), audit: recentAudit(db, actor) };
});

export const adminWebmail = createServerFn({ method: "GET" }).handler(async () => {
  const { adminActor } = await import("../server/http-admin");
  const { readWebmail } = await import("../server/webmail");
  const { db, actor } = adminActor();
  return readWebmail(db, actor);
});

const mutations = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("login"),
    username: usernameSchema,
    password: z.string().min(1).max(128),
    code: otpSchema,
  }),
  z.object({ type: z.literal("logout") }),
  z.object({ type: z.literal("enroll.start"), token: tokenSchema }),
  z.object({
    type: z.literal("enroll.finish"),
    token: tokenSchema,
    setup: z.string().regex(/^[A-Za-z0-9_-]{80}$/),
    password: passwordSchema,
    code: otpSchema,
  }),
  z.object({ type: z.literal("product.save"), entry: productInput }),
  z.object({ type: z.literal("webmail.save"), url: z.string().trim().max(512) }),
  z.object({ type: z.literal("post.save"), entry: postInput }),
  z.object({
    type: z.literal("admin.invite"),
    username: usernameSchema,
    permissions: permissionSchema,
  }),
  z.object({
    type: z.literal("admin.update"),
    id: idSchema,
    revision: revisionSchema,
    state: z.enum(["active", "disabled"]),
    permissions: permissionSchema,
  }),
  z.object({ type: z.literal("admin.reset"), id: idSchema, revision: revisionSchema }),
  z.object({ type: z.literal("release.create"), entry: releaseDraft }),
  z.object({
    type: z.literal("release.change"),
    id: idSchema,
    revision: revisionSchema,
    action: z.enum(["publish", "pause", "revoke", "rollout"]),
    percent: releasePercent,
  }),
]);

export type AdminMutation = z.input<typeof mutations>;
type MutationData = {
  invitation?: string;
  enrollment?: { username: string; secret: string; setup: string };
};

export const mutateAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: AdminMutation) => data)
  .handler(
    async ({ data }): Promise<{ ok: true; data: MutationData } | { ok: false; error: string }> => {
      const [{ getCookie }, http, auth, dbModule] = await Promise.all([
        import("@tanstack/react-start/server"),
        import("../server/http-admin"),
        import("../server/auth"),
        import("../server/database"),
      ]);
      try {
        const { db, key } = http.adminMutation();
        const parsed = mutations.safeParse(data);
        if (!parsed.success)
          return { ok: false, error: "مقادیر فرم معتبر نیستند. اطلاعات واردشده را بررسی کنید." };
        const entry = parsed.data;
        const token = getCookie(auth.sessionCookie);
        switch (entry.type) {
          case "login":
            http.addSession(await auth.login(db, key, entry.username, entry.password, entry.code));
            auth.logout(db, token);
            break;
          case "logout":
            auth.logout(db, token);
            http.removeSession();
            break;
          case "enroll.start":
            return { ok: true, data: { enrollment: auth.startEnrollment(db, key, entry.token) } };
          case "enroll.finish":
            http.addSession(
              await auth.finishEnrollment(
                db,
                key,
                entry.token,
                entry.setup,
                entry.password,
                entry.code,
              ),
            );
            auth.logout(db, token);
            break;
          case "product.save": {
            const content = await import("../server/content");
            content.saveProduct(db, auth.requireAdmin(db, token, "catalog.write").id, entry.entry);
            break;
          }
          case "post.save": {
            const content = await import("../server/content");
            content.savePost(db, auth.requireAdmin(db, token, "content.publish").id, entry.entry);
            break;
          }
          case "webmail.save": {
            const { saveWebmail } = await import("../server/webmail");
            saveWebmail(db, auth.requireAdmin(db, token), entry.url);
            break;
          }
          case "admin.invite":
            return {
              ok: true,
              data: {
                invitation: auth.inviteAdmin(
                  db,
                  auth.requireAdmin(db, token),
                  entry.username,
                  entry.permissions,
                ),
              },
            };
          case "admin.update":
            auth.updateAdmin(
              db,
              auth.requireAdmin(db, token),
              entry.id,
              entry.revision,
              entry.state,
              entry.permissions,
            );
            break;
          case "admin.reset":
            return {
              ok: true,
              data: {
                invitation: auth.resetStaffEnrollment(
                  db,
                  auth.requireAdmin(db, token),
                  entry.id,
                  entry.revision,
                ),
              },
            };
          case "release.create": {
            const releases = await import("../server/releases");
            releases.createDraft(
              db,
              auth.requireAdmin(db, token, "releases.upload").id,
              entry.entry,
            );
            break;
          }
          case "release.change": {
            const releases = await import("../server/releases");
            const authorize = () => auth.requireAdmin(db, token, "releases.approve");
            authorize();
            await releases.changeRelease(
              db,
              authorize,
              entry.id,
              entry.revision,
              entry.action,
              entry.percent,
            );
            break;
          }
        }
        return { ok: true, data: {} };
      } catch (error) {
        if (error instanceof dbModule.InputError) return { ok: false, error: error.message };
        console.error("Admin operation failed", error);
        return { ok: false, error: "خطایی در انجام عملیات رخ داد." };
      }
    },
  );
