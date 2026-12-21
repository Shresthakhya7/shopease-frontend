
import type { Product } from "@/lib/productApi";

export async function getProductsServer(): Promise<Product[]> {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("API_URL is not configured");
  }

  const response = await fetch(`${apiUrl}/products`);

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status}`);
  }

  const data = await response.json();

  return Array.isArray(data) ? data : data.products ?? [];
}
