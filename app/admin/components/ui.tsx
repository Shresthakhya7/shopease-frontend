"use client";

import { ReactNode, useEffect, useRef } from "react";
import { AlertTriangle, Loader2, RefreshCw, Search, X } from "lucide-react";

export function cn(...classes: (string | false | null | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */

export type Tone =
    | "green"
    | "red"
    | "amber"
    | "blue"
    | "purple"
    | "indigo"
    | "orange"
    | "gray";

const TONE_CLASSES: Record<Tone, string> = {
    green: "bg-green-50 text-green-700 ring-green-600/20",
    red: "bg-red-50 text-red-700 ring-red-600/20",
    amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
    blue: "bg-blue-50 text-blue-700 ring-blue-600/20",
    purple: "bg-purple-50 text-purple-700 ring-purple-600/20",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    orange: "bg-orange-50 text-orange-700 ring-orange-600/20",
    gray: "bg-gray-100 text-gray-600 ring-gray-500/20",
};

const DOT_CLASSES: Record<Tone, string> = {
    green: "bg-green-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
    blue: "bg-blue-500",
    purple: "bg-purple-500",
    indigo: "bg-indigo-500",
    orange: "bg-orange-500",
    gray: "bg-gray-400",
};

export function Badge({
    tone = "gray",
    children,
    dot = true,
}: {
    tone?: Tone;
    children: ReactNode;
    dot?: boolean;
}) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                TONE_CLASSES[tone]
            )}
        >
            {dot && (
                <span className={cn("h-1.5 w-1.5 rounded-full", DOT_CLASSES[tone])} />
            )}
            {children}
        </span>
    );
}

const STATUS_TONES: Record<string, Tone> = {
    DELIVERED: "green",
    COMPLETE: "green",
    COMPLETED: "green",
    VERIFIED: "green",
    CANCELLED: "red",
    FAILED: "red",
    SHIPPED: "purple",
    OUT_FOR_DELIVERY: "purple",
    PICKED_UP: "indigo",
    PROCESSING: "blue",
    ACCEPTED: "blue",
    PENDING: "amber",
};

export const statusTone = (status: string): Tone =>
    STATUS_TONES[status.toUpperCase()] ?? "gray";

export function StatusBadge({ status }: { status: string }) {
    return (
        <Badge tone={statusTone(status)}>
            <span className="capitalize">
                {status.replaceAll("_", " ").toLowerCase()}
            </span>
        </Badge>
    );
}

/* ------------------------------------------------------------------ */
/* Cards & headers                                                     */
/* ------------------------------------------------------------------ */

export function StatCard({
    title,
    value,
    icon,
    hint,
    onClick,
}: {
    title: string;
    value: ReactNode;
    icon: ReactNode;
    hint?: ReactNode;
    onClick?: () => void;
}) {
    const Wrapper = onClick ? "button" : "div";

    return (
        <Wrapper
            onClick={onClick}
            className={cn(
                "rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm",
                onClick &&
                "transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-gray-500">{title}</p>

                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    {icon}
                </div>
            </div>

            <p className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
                {value}
            </p>

            {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
        </Wrapper>
    );
}

export function SectionHeader({
    title,
    description,
    actions,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    return (
        <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
                <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                {description && (
                    <p className="mt-1 text-sm text-gray-500">{description}</p>
                )}
            </div>

            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

export function Card({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "rounded-2xl border border-gray-200 bg-white shadow-sm",
                className
            )}
        >
            {children}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Buttons & inputs                                                    */
/* ------------------------------------------------------------------ */

export function RefreshButton({
    onClick,
    refreshing,
    label = "Refresh",
}: {
    onClick: () => void;
    refreshing: boolean;
    label?: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
        >
            <RefreshCw size={16} className={cn(refreshing && "animate-spin")} />
            {label}
        </button>
    );
}

export function SearchInput({
    value,
    onChange,
    placeholder = "Search...",
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="relative w-full sm:w-72">
            <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
        </div>
    );
}

export function FilterChips<T extends string>({
    options,
    value,
    onChange,
}: {
    options: { value: T; label: string; count?: number }[];
    value: T;
    onChange: (value: T) => void;
}) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((option) => {
                const active = option.value === value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                            active
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                        )}
                    >
                        {option.label}

                        {option.count !== undefined && (
                            <span
                                className={cn(
                                    "rounded-full px-1.5 text-xs",
                                    active
                                        ? "bg-white/20 text-white"
                                        : "bg-gray-100 text-gray-600"
                                )}
                            >
                                {option.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export function ShowMore({
    shown,
    total,
    onMore,
}: {
    shown: number;
    total: number;
    onMore: () => void;
}) {
    if (shown >= total) return null;

    return (
        <div className="flex items-center justify-center gap-3 border-t border-gray-100 p-4 text-sm text-gray-500">
            Showing {shown} of {total}
            <button
                type="button"
                onClick={onMore}
                className="rounded-lg border border-gray-200 px-3 py-1.5 font-medium text-blue-600 hover:bg-blue-50"
            >
                Show more
            </button>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Feedback states                                                     */
/* ------------------------------------------------------------------ */

export function Spinner({ className }: { className?: string }) {
    return <Loader2 className={cn("animate-spin", className)} />;
}

export function EmptyState({
    icon,
    title,
    description,
    action,
}: {
    icon: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="rounded-2xl bg-gray-100 p-4 text-gray-400">
                {icon}
            </div>

            <p className="mt-4 font-semibold text-gray-900">{title}</p>

            {description && (
                <p className="mt-1 max-w-sm text-sm text-gray-500">
                    {description}
                </p>
            )}

            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function TableSkeleton({
    rows = 5,
    cols = 5,
}: {
    rows?: number;
    cols?: number;
}) {
    return (
        <div className="divide-y divide-gray-100" aria-busy="true">
            {Array.from({ length: rows }).map((_, row) => (
                <div key={row} className="flex items-center gap-6 p-4">
                    {Array.from({ length: cols }).map((__, col) => (
                        <div
                            key={col}
                            className="h-4 flex-1 animate-pulse rounded bg-gray-100"
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}

export function ErrorBanner({
    message,
    hasData,
    onRetry,
}: {
    message: string;
    /** true = we still show older data, so the wording is softer */
    hasData?: boolean;
    onRetry?: () => void;
}) {
    return (
        <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
            <AlertTriangle size={18} className="shrink-0" />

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

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

const MODAL_SIZES = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-2xl",
    xl: "max-w-5xl",
};

export function Modal({
    title,
    subtitle,
    onClose,
    children,
    footer,
    size = "lg",
}: {
    title: ReactNode;
    subtitle?: ReactNode;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
    size?: keyof typeof MODAL_SIZES;
}) {
    const closeRef = useRef(onClose);

    useEffect(() => {
        closeRef.current = onClose;
    });

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeRef.current();
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                className={cn(
                    "flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl",
                    MODAL_SIZES[size]
                )}
            >
                <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold text-gray-900">
                            {title}
                        </h2>

                        {subtitle && (
                            <p className="mt-0.5 text-sm text-gray-500">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

                {footer && (
                    <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Detail helpers (used inside modals)                                 */
/* ------------------------------------------------------------------ */

export function DetailSection({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {title}
            </h3>
            {children}
        </section>
    );
}

export function DetailRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="flex justify-between gap-6 py-1.5 text-sm">
            <span className="shrink-0 text-gray-500">{label}</span>
            <span className="min-w-0 break-words text-right font-medium text-gray-900">
                {children}
            </span>
        </div>
    );
}

export function Avatar({ name }: { name: string }) {
    return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
            {name.charAt(0).toUpperCase() || "?"}
        </div>
    );
}
