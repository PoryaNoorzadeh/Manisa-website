import { describe, expect, it } from "vitest";
import { filterProducts } from "@/lib/catalog";
import { products } from "@/lib/data";

describe("catalog search", () => {
  it.each(["کلید ۹", "كليد 9", "کلید ٩"])(
    "matches Persian and Arabic spelling and digits for %s",
    (query) => {
      expect(filterProducts(products, query).map(({ slug }) => slug)).toEqual(["smart-switch-9"]);
    },
  );

  it("matches words with ordinary spaces or Persian half-spaces", () => {
    expect(filterProducts(products, "مینی هاب").map(({ slug }) => slug)).toEqual(["mini-hub"]);
  });

  it("combines the query with the selected category", () => {
    expect(filterProducts(products, "هاب", "کلید و پریز")).toEqual([]);
    expect(filterProducts(products, "", "هاب و کنترلر").map(({ slug }) => slug)).toEqual([
      "smart-hub",
      "mini-hub",
    ]);
  });
});
