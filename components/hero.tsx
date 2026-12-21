import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Wallet } from "lucide-react";

const PERKS = [
  { icon: Truck, label: "Fast delivery" },
  { icon: Wallet, label: "Cash on delivery" },
  { icon: ShieldCheck, label: "Secure checkout" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 px-6 py-8 text-white sm:px-10 sm:py-12">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

      <p className="text-sm font-semibold uppercase tracking-widest text-blue-100">
        Welcome to ShopEase
      </p>

      <h1 className="mt-3 max-w-xl text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
        Find products you love, at prices you&apos;ll love.
      </h1>

      <p className="mt-4 max-w-md text-blue-100">
        Discover our latest collection, delivered right to your door.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
        >
          Shop all products
          <ArrowRight size={18} />
        </Link>
        <Link href="/orders" className="text-sm font-medium text-blue-100 hover:text-white">
          Track my orders
        </Link>
      </div>

      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100">
        {PERKS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2">
            <Icon size={16} />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}