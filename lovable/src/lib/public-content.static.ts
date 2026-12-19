import { posts, products } from "./data";

export async function getPublicProducts() {
  return products;
}

export async function getPublicPosts() {
  return posts;
}
