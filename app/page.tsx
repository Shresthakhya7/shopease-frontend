import type { Metadata } from "next";
import { Suspense } from "react";
import HomeGate from "./home/homeGate";
import { getProductsServer } from "@/lib/productApi.server";
import type { Product } from "@/lib/productApi";
import { HomeSkeleton } from "@/components/skeletons";

export const metadata: Metadata = {
  title: "ShopEase | Shop products you love",
  description:
    "Discover our latest collection of products at prices you'll love.",
};

async function HomeContent() {
  let products: Product[] = [];
  let error = "";

  try {
    products = await getProductsServer();
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Failed to load products";
  }

  return (
    <HomeGate
      initialProducts={products}
      initialError={error}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}