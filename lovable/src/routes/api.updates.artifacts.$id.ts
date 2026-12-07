import { createFileRoute } from "@tanstack/react-router";
import { idSchema } from "@/lib/admin-model";

export const Route = createFileRoute("/api/updates/artifacts/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        if (!idSchema.safeParse(params.id).success) return new Response(null, { status: 404 });
        const { serveUpdate } = await import("../server/updates");
        return serveUpdate(request, params.id);
      },
    },
  },
});
