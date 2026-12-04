import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import {
  AdminError,
  AdminHeading,
  adminHead,
  cardClass,
  selectClass,
  useAdminAction,
} from "@/components/admin/Shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminReleases } from "@/lib/admin-api";
import { artifactLimit, can, signatureInput, type ReleaseDraft } from "@/lib/admin-model";
import type { Release, ReleaseAction } from "@/server/releases";

const statuses = {
  draft: "پیش‌نویس",
  validated: "امضا تأیید شده",
  published: "منتشر شده",
  paused: "متوقف شده",
  revoked: "لغو شده",
} as const;

const kinds = { firmware: "فریم‌ور تجهیزات", android: "اپلیکیشن اندروید" } as const;

export const Route = createFileRoute("/admin/releases")({
  beforeLoad: ({ context }) => {
    if (!can(context.admin, "releases.upload") && !can(context.admin, "releases.approve"))
      throw notFound();
  },
  loader: () => adminReleases(),
  head: () => adminHead("انتشار نسخه‌ها"),
  component: Releases,
});

function Releases() {
  const releases = Route.useLoaderData();
  const { admin } = Route.useRouteContext();
  const uploader = can(admin, "releases.upload");
  const approver = can(admin, "releases.approve");
  const [selected, setSelected] = useState<Release | "new">();
  return (
    <>
      <AdminHeading
        title="انتشار نسخه‌ها"
        text="فایل امضاشده را اعتبارسنجی کنید و نسخه را به‌تدریج در اختیار کلاینت‌های مجاز بگذارید."
        {...(uploader && { action: "نسخهٔ جدید", onAction: () => setSelected("new") })}
      />
      {releases.length === 0 && <p className="text-muted-foreground">هنوز نسخه‌ای ثبت نشده است.</p>}
      <div className="grid gap-4">
        {releases.map((release) => (
          <ReleaseCard
            key={release.id + ":" + release.revision}
            release={release}
            uploader={uploader}
            approver={approver}
            select={() => setSelected(release)}
          />
        ))}
      </div>
      <Dialog
        open={selected !== undefined}
        onOpenChange={(open) => {
          if (!open) setSelected(undefined);
        }}
      >
        {selected === "new" && <ReleaseCreator close={() => setSelected(undefined)} />}
        {selected && selected !== "new" && (
          <ArtifactUpload release={selected} close={() => setSelected(undefined)} />
        )}
      </Dialog>
    </>
  );
}

function ReleaseCard({
  release,
  uploader,
  approver,
  select,
}: {
  release: Release;
  uploader: boolean;
  approver: boolean;
  select: () => void;
}) {
  const action = useAdminAction();
  const router = useRouter();
  const [percent, setPercent] = useState(release.percent || 10);
  const number = new Intl.NumberFormat("fa-IR");
  const { status } = release;
  const canPublish = status === "validated" || status === "paused";
  const canRollout = status === "published";

  function change(operation: ReleaseAction) {
    if (
      operation === "revoke" &&
      !window.confirm("این نسخه برای دستگاه‌ها در دسترس نخواهد بود. لغو شود؟")
    )
      return;
    void action.run(
      {
        type: "release.change",
        id: release.id,
        revision: release.revision,
        action: operation,
        percent:
          operation === "publish" || operation === "rollout" ? percent : release.percent || 10,
      },
      async () => {
        await router.invalidate();
      },
    );
  }

  return (
    <article className={cardClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="break-all text-lg font-bold">
            <bdi>{release.target}</bdi> <bdi>{release.version}</bdi>
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {kinds[release.kind]} · <bdi>{release.variant}</bdi> · ساخت{" "}
            {number.format(release.build)}
          </p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
          {statuses[status]}
        </span>
      </div>
      <p className="mt-4 whitespace-pre-wrap break-words leading-7">{release.notes}</p>
      {release.sha256 && (
        <p className="mt-3 break-all text-sm text-muted-foreground">
          SHA-256 <bdi>{release.sha256}</bdi>
        </p>
      )}
      {canRollout && (
        <p className="mt-3 text-sm">عرضه برای {number.format(release.percent)}٪ کلاینت‌ها</p>
      )}
      <div className="mt-4 flex flex-wrap items-end gap-3">
        {uploader && status === "draft" && (
          <Button type="button" onClick={select}>
            بارگذاری فایل امضاشده
          </Button>
        )}
        {approver && (canPublish || canRollout) && (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              change(canRollout ? "rollout" : "publish");
            }}
          >
            <label className="grid gap-1 text-sm">
              درصد عرضه
              <Input
                className="w-24"
                value={percent}
                onChange={(event) => setPercent(event.currentTarget.valueAsNumber || 0)}
                type="number"
                dir="ltr"
                min={1}
                max={100}
                required
              />
            </label>
            <Button type="submit" disabled={action.busy}>
              {canRollout ? "تغییر درصد عرضه" : "انتشار"}
            </Button>
          </form>
        )}
        {approver && canRollout && (
          <Button
            type="button"
            variant="outline"
            disabled={action.busy}
            onClick={() => change("pause")}
          >
            توقف
          </Button>
        )}
        {approver && status !== "revoked" && (
          <Button
            type="button"
            variant="outline"
            disabled={action.busy}
            onClick={() => change("revoke")}
          >
            لغو نسخه
          </Button>
        )}
      </div>
      <AdminError text={action.error} />
    </article>
  );
}

function ReleaseCreator({ close }: { close: () => void }) {
  const action = useAdminAction();
  const router = useRouter();
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>نسخهٔ جدید</DialogTitle>
      </DialogHeader>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          void action.run(
            {
              type: "release.create",
              entry: {
                kind: fields.get("kind") as ReleaseDraft["kind"],
                target: String(fields.get("target")),
                variant: String(fields.get("variant")),
                version: String(fields.get("version")),
                build: Number(fields.get("build")),
                notes: String(fields.get("notes")),
              },
            },
            async () => {
              await router.invalidate();
              close();
            },
          );
        }}
      >
        <label className="grid gap-2">
          نوع نسخه
          <select name="kind" className={selectClass}>
            <option value="firmware">{kinds.firmware}</option>
            <option value="android">{kinds.android}</option>
          </select>
        </label>
        <label className="grid gap-2">
          شناسهٔ مدل یا نام بستهٔ اندروید
          <Input name="target" dir="ltr" placeholder="switch-9" maxLength={100} required />
        </label>
        <label className="grid gap-2">
          نسخهٔ سخت‌افزار یا گونهٔ برنامه
          <Input name="variant" dir="ltr" placeholder="rev-a" maxLength={100} required />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            نسخه
            <Input name="version" dir="ltr" placeholder="2.5.0" maxLength={32} required />
          </label>
          <label className="grid gap-2">
            شمارهٔ ساخت
            <Input name="build" dir="ltr" type="number" min={1} max={2100000000} required />
          </label>
        </div>
        <label className="grid gap-2">
          یادداشت انتشار
          <Textarea name="notes" rows={4} maxLength={4000} required />
        </label>
        <AdminError text={action.error} />
        <Button type="submit" disabled={action.busy}>
          ثبت پیش‌نویس
        </Button>
      </form>
    </DialogContent>
  );
}

function ArtifactUpload({ release, close }: { release: Release; close: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>اعتبارسنجی فایل نسخه</DialogTitle>
      </DialogHeader>
      <form
        className="grid gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const file = fields.get("artifact");
          const signed = signatureInput.safeParse({
            keyId: String(fields.get("keyId")).trim(),
            signature: String(fields.get("signature")).trim(),
          });
          if (
            !(file instanceof File) ||
            file.size < 1 ||
            file.size > artifactLimit ||
            !signed.success
          ) {
            setError("فایل حداکثر ۱۵۰ مگابایتی و مقادیر امضا را بررسی کنید.");
            return;
          }
          setBusy(true);
          setError("");
          try {
            const response = await fetch("/api/admin/artifacts/" + release.id, {
              method: "PUT",
              headers: {
                "Content-Type": "application/octet-stream",
                "X-Manisa-Key-Id": signed.data.keyId,
                "X-Manisa-Signature": signed.data.signature,
              },
              body: file,
            });
            if (!response.ok) {
              const result = await response.json().catch(() => ({}));
              setError(
                typeof result.error === "string" ? result.error : "بارگذاری فایل انجام نشد.",
              );
              return;
            }
            await router.invalidate();
            close();
          } catch {
            setError("ارتباط با سرور برقرار نشد.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="grid gap-2">
          فایل نسخه
          <input
            name="artifact"
            type="file"
            accept={release.kind === "android" ? ".apk" : ".bin,.ota"}
            required
          />
        </label>
        <label className="grid gap-2">
          شناسهٔ کلید امضا
          <Input name="keyId" dir="ltr" maxLength={64} required />
        </label>
        <label className="grid gap-2">
          امضا (Base64)
          <Textarea name="signature" dir="ltr" rows={3} maxLength={88} required />
        </label>
        <AdminError text={error} />
        <Button type="submit" disabled={busy}>
          {busy ? "در حال اعتبارسنجی…" : "بارگذاری و اعتبارسنجی"}
        </Button>
      </form>
    </DialogContent>
  );
}
