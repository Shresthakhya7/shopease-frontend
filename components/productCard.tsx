import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Loader2, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/productApi";

import { LOW_STOCK, formatPrice, getCategory } from "./productUtils";

type Props = {
  product: Product;
  priority: boolean;
  canAddToCart: boolean;
  inCart: number;
  adding: boolean;
  added: boolean;
  onAdd: (product: Product) => void;
};

function ProductCard({ product, priority, canAddToCart, inCart, adding, added, onAdd }: Props) {
  const outOfStock = product.stock <= 0; // really none left, for everyone
  const maxInCart = !outOfStock && inCart >= product.stock; // this customer holds them all
  const lowStock = !outOfStock && product.stock <= LOW_STOCK; // true availability, same for all users

  const category = getCategory(product);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-white transition hover:-translate-y-0.5 hover:shadow-xl">
      <div className="relative h-40 sm:h-56 bg-gray-100">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            unoptimized
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={`object-cover transition duration-300 group-hover:scale-105 ${
              outOfStock ? "grayscale" : ""
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No image
          </div>
        )}

        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-gray-900/80 px-3 py-1 text-xs font-medium text-white">
            Out of stock
          </span>
        )}
        {lowStock && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-medium text-white">
            Only {product.stock} left
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        {category && <p className="truncate text-xs text-gray-500">{category}</p>}
        <h3 className="line-clamp-1 text-base sm:text-lg font-bold text-gray-900">{product.name}</h3>

        <p className="mt-2 min-h-10 line-clamp-2 text-sm text-gray-500">
          {product.description || "No description available"}
        </p>

        <p className="mt-auto pt-3 text-lg font-bold text-gray-900 sm:text-xl">
          {formatPrice(product.price)}
        </p>

        {inCart > 0 && (
          <p className="mt-1 text-xs font-medium text-blue-600">
            {maxInCart
              ? "All available units are in your cart"
              : `${inCart} in your cart`}
          </p>
        )}

        {canAddToCart ? (
          maxInCart && !added ? (
            <Link
              href="/cart"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <ShoppingCart size={18} />
              View cart
              <ArrowRight size={16} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(product)}
              disabled={outOfStock || adding || added}
              aria-label={`Add ${product.name} to cart`}
              className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed ${
                added
                  ? "bg-green-600"
                  : outOfStock
                  ? "bg-gray-300"
                  : "bg-blue-600 hover:bg-blue-700 disabled:opacity-70"
              }`}
            >
              {adding ? (
                <Loader2 size={18} className="animate-spin" />
              ) : added ? (
                <Check size={18} />
              ) : (
                <ShoppingCart size={18} />
              )}
              {adding ? "Adding..." : added ? "Added" : outOfStock ? "Out of stock" : "Add to cart"}
            </button>
          )
        ) : (
          <p
            className={`mt-4 text-sm font-medium ${
              outOfStock ? "text-red-600" : "text-gray-500"
            }`}
          >
            {outOfStock ? "Out of stock" : `${product.stock} in stock`}
          </p>
        )}
      </div>
    </article>
  );
}

export default memo(ProductCard);