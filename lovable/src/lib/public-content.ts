import { createServerFn } from "@tanstack/react-start";

export const getPublicProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { publicProducts } = await import("../server/content");
  return publicProducts();
});

export const getPublicPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { publicPosts } = await import("../server/content");
  return publicPosts();
});
