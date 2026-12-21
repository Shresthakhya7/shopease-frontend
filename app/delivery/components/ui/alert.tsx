import { AlertCircle } from "lucide-react";

type Props = {
  message: string;
  /** true when older data is still on screen */
  hasData?: boolean;
  onRetry?: () => void;
};

/** Connection / loading problem banner. Success and action feedback use toasts. */
export default function Alert({ message, hasData = false, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    >
      <AlertCircle size={18} className="shrink-0" />

      <p className="min-w-0 flex-1">
        {hasData
          ? `Live updates are paused (${message}). Showing the last data we received - retrying automatically.`
          : message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 font-medium hover:bg-red-100"
        >
          Retry
        </button>
      )}
    </div>
  );
}
