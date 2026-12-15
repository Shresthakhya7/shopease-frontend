import { memo, useState } from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { LOW_STOCK_THRESHOLD, formatPrice, type CartItem } from "@/lib/utils";
import QuantityStepper from "./quantityStepper";

type Props = {
  item: CartItem;
  pending: boolean;
  disabled: boolean;
  onQuantityChange: (item: CartItem, quantity: number) => void;
  onRemove: (item: CartItem) => void;
};

function CartItemCard({ item, pending, disabled, onQuantityChange, onRemove }: Props) {
  const [confirming, setConfirming] = useState(false);

  // Order matters: check "none left" before "maximum reached"
  const outOfStock = item.stock <= 0;
  const overStock = !outOfStock && item.quantity > item.stock; // stock dropped below your quantity
  const atMax = !outOfStock && !overStock && item.quantity === item.stock;
  const lowStock = !outOfStock && item.stock <= LOW_STOCK_THRESHOLD;

  return (
    <article
      aria-busy={pending}
      className={`rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ${
        outOfStock ? "border-red-200" : "border-gray-200"
      } ${pending ? "opacity-70" : "hover:shadow-md"}`}
    >
      <div className="flex gap-4">
        {/* Image */}
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:h-32 sm:w-32">
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover ${outOfStock ? "grayscale" : ""}`}
            />
          ) : (
            <ShoppingBag size={32} className="text-gray-400" />
          )}

          {outOfStock && (
            <span className="absolute inset-x-0 bottom-0 bg-gray-900/80 py-1 text-center text-[11px] font-medium text-white">
              Out of stock
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-gray-900 sm:text-lg">{item.name}</h3>

              {item.description && (
                <p className="mt-1 hidden line-clamp-2 text-sm text-gray-500 sm:block">
                  {item.description}
                </p>
              )}

              <p className="mt-1 text-sm text-gray-500">{formatPrice(item.price)} each</p>
            </div>

            <p
              className={`shrink-0 text-base font-bold sm:text-lg ${
                outOfStock ? "text-gray-400 line-through" : "text-gray-900"
              }`}
            >
              {formatPrice(item.price * item.quantity)}
            </p>
          </div>

          {/* Stock notes */}
          {outOfStock && (
            <p className="mt-2 text-sm font-medium text-red-600">
              This item is now out of stock. Remove it to continue to checkout.
            </p>
          )}

          {overStock && (
            <p className="mt-2 text-sm font-medium text-amber-700">
              Only {item.stock} left in stock.{" "}
              <button
                type="button"
                onClick={() => onQuantityChange(item, item.stock)}
                disabled={disabled || pending}
                className="font-semibold underline disabled:opacity-50"
              >
                Update quantity to {item.stock}
              </button>
            </p>
          )}

          {atMax && (
            <p className="mt-2 text-xs font-medium text-amber-600">
              Maximum available quantity reached
            </p>
          )}

          {lowStock && !atMax && !overStock && (
            <p className="mt-2 text-xs font-medium text-amber-600">
              Only {item.stock} left in stock
            </p>
          )}

          {/* Actions */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
            <QuantityStepper
              name={item.name}
              value={item.quantity}
              max={Math.max(item.stock, 0)}
              pending={pending}
              disabled={disabled || outOfStock}
              onChange={(q) => onQuantityChange(item, q)}
            />

            {confirming ? (
              <div className="flex items-center gap-3 text-sm">
                <span className="text-gray-500">Remove this item?</span>
                <button
                  type="button"
                  onClick={() => onRemove(item)}
                  disabled={disabled || pending}
                  className="font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Yes, remove
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="font-medium text-gray-500 hover:text-gray-800"
                >
                  Keep
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => (outOfStock ? onRemove(item) : setConfirming(true))}
                disabled={disabled || pending}
                className={`inline-flex items-center gap-1.5 text-sm font-medium transition disabled:opacity-50 ${
                  outOfStock
                    ? "rounded-lg bg-red-50 px-3 py-1.5 text-red-600 hover:bg-red-100"
                    : "text-gray-500 hover:text-red-600"
                }`}
              >
                <Trash2 size={16} />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(CartItemCard);