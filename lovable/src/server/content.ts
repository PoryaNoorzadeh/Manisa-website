import type { DatabaseSync } from "node:sqlite";
import type { PostInput, ProductInput } from "../lib/admin-model.ts";
import { posts, products, type Post, type Product } from "../lib/data.ts";
import { audit, getDatabase, InputError, rows, transaction } from "./database.ts";

type EditorialTable = "catalog" | "articles";
type EditorialRow = { slug: string; payload: string; visible: number; revision: number };

function listEntries<T>(db: DatabaseSync, table: EditorialTable, onlyVisible: boolean): T[] {
  return rows<EditorialRow>(
    db,
    `
    SELECT slug,payload,visible,revision FROM ${table} ${onlyVisible ? "WHERE visible=1" : ""}
    ORDER BY position,slug
  `,
  ).map((row) => ({
    ...JSON.parse(row.payload),
    slug: row.slug,
    visible: row.visible === 1,
    revision: row.revision,
  }));
}

export function listProducts(db: DatabaseSync) {
  return listEntries<ProductInput>(db, "catalog", false);
}

export function listPosts(db: DatabaseSync) {
  return listEntries<PostInput>(db, "articles", false);
}

export function publicProducts(db = getDatabase()): Product[] {
  if (!db) return products;
  return listEntries<ProductInput>(db, "catalog", true).map(
    ({ slug, name, short, description, category, image, features }) => ({
      slug,
      name,
      short,
      description,
      category,
      image,
      features,
    }),
  );
}

export function publicPosts(db = getDatabase()): Post[] {
  if (!db) return posts;
  return listEntries<PostInput>(db, "articles", true).map(
    ({ slug, title, excerpt, content, category, image }) => ({
      slug,
      title,
      excerpt,
      content,
      category,
      image,
    }),
  );
}

function saveEntry(
  db: DatabaseSync,
  actor: string,
  table: EditorialTable,
  input: ProductInput | PostInput,
) {
  const { slug, visible, revision, ...fields } = input;
  const payload = JSON.stringify(fields);
  transaction(db, () => {
    const changed =
      revision === 0
        ? db
            .prepare(
              `
          INSERT INTO ${table}(slug,payload,visible,position)
          VALUES (?,?,?,(SELECT COALESCE(MAX(position),-1)+1 FROM ${table}))
          ON CONFLICT(slug) DO NOTHING
        `,
            )
            .run(slug, payload, Number(visible))
        : db
            .prepare(
              `
          UPDATE ${table} SET payload=?,visible=?,revision=revision+1 WHERE slug=? AND revision=?
        `,
            )
            .run(payload, Number(visible), slug, revision);
    if (!changed.changes) {
      throw new InputError(
        "این شناسه وجود دارد یا مورد هم‌زمان تغییر کرده است. فهرست را دوباره بارگذاری کنید.",
        409,
      );
    }
    audit(db, actor, `${table}.${visible ? "save_public" : "save_hidden"}`, slug);
  });
}

export function saveProduct(db: DatabaseSync, actor: string, input: ProductInput) {
  saveEntry(db, actor, "catalog", input);
}

export function savePost(db: DatabaseSync, actor: string, input: PostInput) {
  saveEntry(db, actor, "articles", input);
}
