"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Home, Loader2, Lock, Mail, Package, ShoppingBag, Truck } from "lucide-react";
import { AuthShell, Field, type Step } from "@/components/AuthShell";
import { useAuth } from "@/context/authContext";

const STEPS: Step[] = [
    { icon: ShoppingBag, title: "Order placed", text: "Pick your items and check out." },
    { icon: Package, title: "Packed", text: "Your order gets ready to leave." },
    { icon: Truck, title: "Out for delivery", text: "A delivery partner brings it to you." },
    { icon: Home, title: "Delivered", text: "It arrives at your door." },
];

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuth();

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);

    // Next.js can keep this page alive after you leave it, so clear it on the way out.
    useLayoutEffect(() => {
        const form = formRef.current;
        return () => {
            form?.reset();
            setError("");
            setLoading(false);
            setShowPassword(false);
            setCapsLock(false);
        };
    }, []);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return;

        const form = e.currentTarget;
        const data = new FormData(form);

        setError("");
        setLoading(true);

        try {
            await login(String(data.get("email")).trim(), String(data.get("password")));
            form.reset();
            setShowPassword(false);
            setLoading(false);
            router.replace("/");
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed. Check your details and try again.");
            setLoading(false);
            (form.elements.namedItem("password") as HTMLInputElement).select();
        }
    };

    const checkCapsLock = (e: KeyboardEvent<HTMLInputElement>) =>
        setCapsLock(e.getModifierState("CapsLock"));

    return (
        <AuthShell heading="Your cart is waiting." steps={STEPS} brand="ShopEase" brandIcon={ShoppingBag}>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
            <p className="mt-1 text-gray-600">Log in to your ShopEase account</p>

            <div role="alert">
                {error && (
                    <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
            </div>

            <form ref={formRef} autoComplete="off" onSubmit={handleSubmit} onChange={() => error && setError("")} className="mt-6 space-y-4">
                <Field
                    id="email"
                    label="Email address"
                    icon={Mail}
                    type="email"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                />
                <div>
                    <Field
                        id="password"
                        label="Password"
                        icon={Lock}
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Enter your password"
                        onKeyDown={checkCapsLock}
                        onKeyUp={checkCapsLock}
                        onBlur={() => setCapsLock(false)}
                        trailing={
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-gray-500 hover:text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        }
                    />
                    <p aria-live="polite" className="text-sm text-amber-700">
                        {capsLock && "Caps Lock is on"}
                    </p>
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading && <Loader2 size={18} className="animate-spin motion-reduce:hidden" aria-hidden />}
                    {loading ? "Logging in…" : "Log in"}
                </button>
            </form>

            <p className="mt-6 border-t border-gray-200 pt-4 text-center text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-semibold text-blue-600 hover:underline">
                    Create one
                </Link>
            </p>
        </AuthShell>
    );
}