import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/updates/check")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { serveUpdate } = await import("../server/updates");
        return serveUpdate(request);
      },
    },
  },
});
