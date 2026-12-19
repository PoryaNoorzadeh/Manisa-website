import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { posts, products } from "./src/lib/data";

export default defineConfig(({ mode }) => {
  const publicRelease = mode === "public-release";
  const publicRouteTree = fileURLToPath(
    new URL("./.tanstack/routeTree.public.gen.ts", import.meta.url),
  );
  const publicPaths = [
    "/",
    "/about",
    "/contact",
    "/products",
    ...products.map(({ slug }) => `/products/${slug}`),
    "/blog",
    ...posts.map(({ slug }) => `/blog/${slug}`),
  ];

  return {
    resolve: {
      tsconfigPaths: true,
      alias: publicRelease
        ? {
            "./routeTree.gen": publicRouteTree,
            "@/lib/public-content": fileURLToPath(
              new URL("./src/lib/public-content.static.ts", import.meta.url),
            ),
          }
        : {},
    },
    plugins: [
      tailwindcss(),
      tanstackStart(
        publicRelease
          ? {
              router: {
                generatedRouteTree: publicRouteTree,
                routeFileIgnorePattern: "^(admin[._]|api[.])",
              },
              pages: publicPaths.map((path) => ({ path })),
              prerender: {
                enabled: true,
                autoStaticPathsDiscovery: false,
                crawlLinks: false,
              },
            }
          : undefined,
      ),
      react(),
      nitro({ preset: "node-server" }),
    ],
  };
});
