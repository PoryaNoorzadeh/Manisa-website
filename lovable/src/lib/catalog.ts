import { products, type Product } from "./data";

export const categories = [...new Set(products.map((product) => product.category))];

const easternDigits = "۰۱۲۳۴۵۶۷۸۹";
const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

function normalizeText(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (digit) => String(easternDigits.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[\u200c\u200d]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function filterProducts(query = "", category?: string): Product[] {
  const terms = normalizeText(query).split(" ").filter(Boolean);
  return products.filter((product) => {
    if (category && product.category !== category) return false;
    const searchText = normalizeText(
      [product.name, product.short, product.category, ...product.features].join(" "),
    );
    return terms.every((term) => searchText.includes(term));
  });
}
