import { apiRequest } from "@/lib/api";

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  image: string | null;
  stock: number;
  isActive: boolean;
  category?: {
    id: string;
    name: string;
  } | null;
};

type ProductsResponse = {
  products: Product[];
};

export async function getProducts(): Promise<Product[]> {
  const data = await apiRequest<ProductsResponse | Product[]>("/products");

  return Array.isArray(data) ? data : data.products;
}