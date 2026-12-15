import Hero from "@/components/hero";
import ProductCatalog from "@/components/productCatalog";

export default function CustomerHome() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <Hero />
      <ProductCatalog className="pt-12" />
    </main>
  );
}