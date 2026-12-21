"use client";

import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle, Info, X } from "lucide-react";

type Tone = "success" | "error" | "info";
type Item = { id: number; tone: Tone; message: string };

type Api = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<Api | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

const STYLES: Record<Tone, { icon: ReactNode; border: string }> = {
  success: { icon: <CheckCircle size={18} className="text-green-600" />, border: "border-green-200" },
  error: { icon: <AlertCircle size={18} className="text-red-600" />, border: "border-red-200" },
  info: { icon: <Info size={18} className="text-blue-600" />, border: "border-blue-200" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback(
    (id: number) => setItems((prev) => prev.filter((i) => i.id !== id)),
    []
  );

  const push = useCallback(
    (tone: Tone, message: string) => {
      const id = nextId.current++;
      setItems((prev) => [...prev.slice(-2), { id, tone, message }]);
      window.setTimeout(() => dismiss(id), tone === "error" ? 6500 : 4000);
    },
    [dismiss]
  );

  const api = useMemo<Api>(
    () => ({
      success: (m) => push("success", m),
      error: (m) => push("error", m),
      info: (m) => push("info", m),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col gap-2 sm:left-auto sm:w-96"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 text-sm shadow-lg ${STYLES[item.tone].border}`}
          >
            <span className="mt-0.5">{STYLES[item.tone].icon}</span>
            <p className="flex-1 text-gray-800">{item.message}</p>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss"
              className="text-gray-400 hover:text-gray-700"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
