
import type { InputHTMLAttributes, ReactNode } from "react";
import { Truck, type LucideIcon } from "lucide-react";

export type Step = {
    icon: LucideIcon;
    title: string;
    text: string;
};

type AuthShellProps = {
    heading: string;
    steps: Step[];
    children: ReactNode;
    brand?: string;
    brandIcon?: LucideIcon;
};

export function AuthShell({
    heading,
    steps,
    children,
    brand = "ShopEase",
    brandIcon: BrandIcon = Truck,
}: AuthShellProps) {
    return (
        <main className="flex min-h-[80dvh] items-center justify-center px-4 py-6">
            <div className="grid w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl shadow-blue-950/10 ring-1 ring-gray-200 lg:max-w-4xl lg:grid-cols-[5fr_6fr]">
                <aside className="hidden flex-col justify-center bg-gradient-to-br from-blue-700 to-blue-900 p-10 text-white lg:flex">
                    <p className="flex items-center gap-2 text-lg font-bold">
                        <BrandIcon size={22} aria-hidden />
                        {brand}
                    </p>

                    <h2 className="mt-8 text-3xl font-bold leading-tight">
                        {heading}
                    </h2>

                    <ol className="mt-8">
                        {steps.map(({ icon: Icon, title, text }, i) => (
                            <li
                                key={title}
                                className="relative flex gap-4 pb-6 last:pb-0"
                            >
                                {i < steps.length - 1 && (
                                    <span
                                        aria-hidden
                                        className="absolute bottom-0 left-5 top-10 w-px bg-white/30"
                                    />
                                )}

                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15">
                                    <Icon size={18} aria-hidden />
                                </span>

                                <span>
                                    <span className="block font-semibold">
                                        {title}
                                    </span>
                                    <span className="block text-sm text-blue-100">
                                        {text}
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ol>
                </aside>

                <section className="p-6 sm:px-10 sm:py-8">
                    {children}
                </section>
            </div>
        </main>
    );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
    id: string;
    label: string;
    error?: string;
    trailing?: ReactNode;
    icon?: LucideIcon;
};

export function Field({
    id,
    label,
    error,
    trailing,
    icon: Icon,
    className,
    ...props
}: FieldProps) {
    return (
        <div>
            <label
                htmlFor={id}
                className="mb-1.5 block text-sm font-medium text-gray-800"
            >
                {label}
            </label>

            <div className="relative">
                {Icon && (
                    <Icon
                        size={18}
                        aria-hidden
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                )}

                <input
                    id={id}
                    name={id}
                    required
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={`w-full rounded-lg border border-gray-300 py-2.5 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 aria-[invalid=true]:border-red-500 ${
                        Icon ? "pl-11" : "pl-3.5"
                    } ${trailing ? "pr-12" : "pr-3.5"} ${className ?? ""}`}
                    {...props}
                />

                {trailing}
            </div>

            {error && (
                <p
                    id={`${id}-error`}
                    className="mt-1.5 text-sm text-red-700"
                >
                    {error}
                </p>
            )}
        </div>
    );
}
