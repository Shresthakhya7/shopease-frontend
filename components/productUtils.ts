import type { Product } from "@/lib/productApi";

export const LOW_STOCK = 10; // "low stock" means 1..LOW_STOCK units left
export const HOME_LIMIT = 7;
export const PAGE_SIZE = 12; // divides evenly into 2, 3 and 4 columns

export const formatPrice = (price: Product["price"]) =>
  `Rs. ${Number(price).toLocaleString("en-IN")}`;

// Accepts `category: "Shoes"` or `category: { name: "Shoes" }`
export function getCategory(product: Product): string {
  const raw = (product as unknown as { category?: unknown }).category;
  if (typeof raw === "string") return raw.trim();
  const name = (raw as { name?: unknown } | null | undefined)?.name;
  return typeof name === "string" ? name.trim() : "";
}
