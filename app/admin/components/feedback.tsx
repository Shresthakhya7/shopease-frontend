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
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { Modal, cn } from "./ui";

/**
 * Replaces window.alert / window.confirm with non-blocking toasts and
 * a styled promise-based confirm dialog.
 *
 *   const { toast, confirm } = useFeedback();
 *   toast.success("Saved");
 *   if (await confirm({ title: "Delete?" })) { ... }
 */

type ToastTone = "success" | "error" | "info";

type ToastItem = { id: number; tone: ToastTone; message: string };

type ConfirmOptions = {
    title: string;
    message?: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: "danger" | "primary";
};

type FeedbackContextValue = {
    toast: {
        success: (message: string) => void;
        error: (message: string) => void;
        info: (message: string) => void;
    };
    confirm: (options: ConfirmOptions) => Promise<boolean>;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function useFeedback() {
    const context = useContext(FeedbackContext);

    if (!context) {
        throw new Error("useFeedback must be used inside <FeedbackProvider>");
    }

    return context;
}

const TOAST_STYLES: Record<ToastTone, { icon: ReactNode; classes: string }> = {
    success: {
        icon: <CheckCircle2 size={18} className="text-green-600" />,
        classes: "border-green-200",
    },
    error: {
        icon: <AlertCircle size={18} className="text-red-600" />,
        classes: "border-red-200",
    },
    info: {
        icon: <Info size={18} className="text-blue-600" />,
        classes: "border-blue-200",
    },
};

export function FeedbackProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const [dialog, setDialog] = useState<ConfirmOptions | null>(null);

    const nextId = useRef(1);
    const resolver = useRef<((value: boolean) => void) | null>(null);

    const dismiss = useCallback((id: number) => {
        setToasts((previous) => previous.filter((item) => item.id !== id));
    }, []);

    const push = useCallback(
        (tone: ToastTone, message: string) => {
            const id = nextId.current++;

            setToasts((previous) => [...previous.slice(-3), { id, tone, message }]);

            window.setTimeout(() => dismiss(id), tone === "error" ? 6500 : 4000);
        },
        [dismiss]
    );

    const confirm = useCallback((options: ConfirmOptions) => {
        return new Promise<boolean>((resolve) => {
            resolver.current = resolve;
            setDialog(options);
        });
    }, []);

    const settle = (value: boolean) => {
        resolver.current?.(value);
        resolver.current = null;
        setDialog(null);
    };

    const value = useMemo<FeedbackContextValue>(
        () => ({
            toast: {
                success: (message) => push("success", message),
                error: (message) => push("error", message),
                info: (message) => push("info", message),
            },
            confirm,
        }),
        [push, confirm]
    );

    return (
        <FeedbackContext.Provider value={value}>
            {children}

            {/* Toasts */}
            <div
                aria-live="polite"
                className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
            >
                {toasts.map((item) => (
                    <div
                        key={item.id}
                        className={cn(
                            "pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 text-sm shadow-lg",
                            TOAST_STYLES[item.tone].classes
                        )}
                    >
                        <span className="mt-0.5">{TOAST_STYLES[item.tone].icon}</span>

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

            {/* Confirm dialog */}
            {dialog && (
                <Modal
                    size="sm"
                    title={dialog.title}
                    onClose={() => settle(false)}
                    footer={
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => settle(false)}
                                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                {dialog.cancelLabel ?? "Cancel"}
                            </button>

                            <button
                                type="button"
                                autoFocus
                                onClick={() => settle(true)}
                                className={cn(
                                    "rounded-lg px-4 py-2 text-sm font-medium text-white",
                                    dialog.tone === "danger"
                                        ? "bg-red-600 hover:bg-red-700"
                                        : "bg-blue-600 hover:bg-blue-700"
                                )}
                            >
                                {dialog.confirmLabel ?? "Confirm"}
                            </button>
                        </div>
                    }
                >
                    {dialog.message && (
                        <div className="text-sm text-gray-600">{dialog.message}</div>
                    )}
                </Modal>
            )}
        </FeedbackContext.Provider>
    );
}
