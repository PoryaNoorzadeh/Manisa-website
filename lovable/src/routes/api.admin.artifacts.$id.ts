import { createFileRoute } from "@tanstack/react-router";
import { artifactLimit, idSchema, signatureInput } from "@/lib/admin-model";

export const Route = createFileRoute("/api/admin/artifacts/$id")({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        const { dataDirectory, InputError, requireDatabase } = await import("../server/database");
        const { requestActor } = await import("../server/http-admin");
        const { ingestArtifact } = await import("../server/releases");
        const headers = { "Cache-Control": "private, no-store" };
        try {
          const authorize = () => requestActor(request, "releases.upload");
          authorize();
          const id = idSchema.parse(params.id);
          const signature = signatureInput.safeParse({
            keyId: request.headers.get("x-manisa-key-id"),
            signature: request.headers.get("x-manisa-signature"),
          });
          if (
            !signature.success ||
            request.headers.get("content-type") !== "application/octet-stream" ||
            !request.body
          ) {
            throw new InputError("فایل، شناسهٔ کلید و امضای معتبر را وارد کنید.", 400);
          }
          if (Number(request.headers.get("content-length")) > artifactLimit) {
            throw new InputError("حجم فایل از حد مجاز بیشتر است.", 413);
          }
          await ingestArtifact(
            requireDatabase(),
            dataDirectory()!,
            authorize,
            id,
            request.body,
            signature.data.keyId,
            signature.data.signature,
          );
          return new Response(null, { status: 204, headers });
        } catch (error) {
          if (error instanceof InputError)
            return Response.json({ error: error.message }, { status: error.status, headers });
          if (!idSchema.safeParse(params.id).success) {
            return Response.json({ error: "نسخه پیدا نشد." }, { status: 404, headers });
          }
          console.error("Artifact upload failed", error);
          return Response.json({ error: "بارگذاری فایل انجام نشد." }, { status: 500, headers });
        }
      },
    },
  },
});
