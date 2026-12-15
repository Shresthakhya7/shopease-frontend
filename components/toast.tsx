"use client";

import { useEffect } from "react";
import { AlertCircle, X } from "lucide-react";

export default function Toast({
  message,
  onClose,
  durationMs = 4000,
}: {
  message: string;
  onClose: () => void;
  durationMs?: number;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, durationMs);
    return () => clearTimeout(t);
  }, [message, onClose, durationMs]);

  return (
    <div
      role="alert"
      className="fixed bottom-6 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg"
    >
      <AlertCircle size={18} className="shrink-0 text-red-400" />
      <p className="flex-1">{message}</p>
      <button onClick={onClose} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
        <X size={16} />
      </button>
    </div>
  );
}