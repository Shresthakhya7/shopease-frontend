import { Loader2, Minus, Plus } from "lucide-react";

type Props = {
  name: string;
  value: number;
  max: number;
  pending: boolean;
  disabled: boolean;
  onChange: (quantity: number) => void;
};

export default function QuantityStepper({ name, value, max, pending, disabled, onChange }: Props) {
  const locked = disabled || pending;

  return (
    <div className="flex items-center rounded-xl border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={locked || value <= 1}
        aria-label={`Decrease quantity of ${name}`}
        className="rounded-l-xl p-2.5 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus size={16} />
      </button>

      <span
        aria-live="polite"
        className="flex min-w-10 items-center justify-center text-sm font-semibold text-gray-900"
      >
        {pending ? <Loader2 size={14} className="animate-spin text-gray-400" /> : value}
      </span>

      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={locked || value >= max}
        aria-label={`Increase quantity of ${name}`}
        className="rounded-r-xl p-2.5 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}