"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle, X } from "lucide-react";

type Props = {
  type: "success" | "error";
  message: string;
  onClose: () => void;
  autoHideMs?: number;
};

export default function Alert({ type, message, onClose, autoHideMs = 5000 }: Props) {
  useEffect(() => {
    if (type !== "success") return;
    const t = setTimeout(onClose, autoHideMs);
    return () => clearTimeout(t);
  }, [type, message, onClose, autoHideMs]);

  const isSuccess = type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`mb-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
        isSuccess
          ? "border-green-200 bg-green-50 text-green-800"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {isSuccess ? <CheckCircle size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
      <p className="flex-1">{message}</p>
      <button onClick={onClose} aria-label="Dismiss" className="shrink-0 opacity-60 hover:opacity-100">
        <X size={16} />
      </button>
    </div>
  );
}