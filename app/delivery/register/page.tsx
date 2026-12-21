"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Home, Loader2, Package, UserPlus } from "lucide-react";
import {  AuthShell, Field, type Step } from "@/components/AuthShell";
import { useAuth } from "@/context/authContext";

const MIN_PASSWORD = 8;
const linkClass = "font-semibold text-blue-600 hover:underline";

const STEPS: Step[] = [
    { icon: UserPlus, title: "Sign up", text: "Create your delivery partner account." },
    { icon: Package, title: "Collect orders", text: "Pick up the packages you deliver." },
    { icon: Home, title: "Deliver", text: "Drop them at the customer’s door." },
];

export default function DeliveryRegisterPage() {
    const router = useRouter();
    const { registerDelivery } = useAuth();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [confirmTouched, setConfirmTouched] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const remaining = MIN_PASSWORD - password.length;
    const mismatch = confirmTouched && confirmPassword !== "" && password !== confirmPassword;
    const passwordType = showPassword ? "text" : "password";

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return;

        const data = new FormData(e.currentTarget);
        const name = String(data.get("name")).trim();
        const email = String(data.get("email")).trim();

        setConfirmTouched(true);
        if (!name) return setError("Enter your full name.");
        if (remaining > 0) return setError(`Password must be at least ${MIN_PASSWORD} characters.`);
        if (password !== confirmPassword) return setError("Passwords do not match.");

        setError("");
        setLoading(true);

        try {
            await registerDelivery(name, email, password);
            router.replace("/delivery");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Registration failed. Try again.");
            setLoading(false);
        }
    };

    return (
        <AuthShell heading="Deliver with ShopEase." steps={STEPS}>
            <h1 className="text-2xl font-bold text-gray-900">Become a delivery partner</h1>
            <p className="mt-1 text-gray-600">Create your account to get started</p>

            <div role="alert">
                {error && (
                    <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
            </div>

            <form onSubmit={handleSubmit} onChange={() => error && setError("")} className="mt-5 space-y-4">
                <Field id="name" label="Full name" autoComplete="name" placeholder="Your name" />
                <Field
                    id="email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                />
                <Field
                    id="password"
                    label="Password"
                    type={passwordType}
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={password && remaining > 0 ? `${remaining} more characters needed` : undefined}
                    trailing={
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-gray-500 hover:text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    }
                />
                <Field
                    id="confirmPassword"
                    label="Confirm password"
                    type={passwordType}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onBlur={() => setConfirmTouched(true)}
                    error={mismatch ? "Passwords do not match" : undefined}
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading && <Loader2 size={18} className="animate-spin motion-reduce:hidden" aria-hidden />}
                    {loading ? "Creating account…" : "Register as delivery partner"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-gray-600">
                Already have an account? <Link href="/login" className={linkClass}>Log in</Link>
            </p>
            <p className="mt-4 border-t border-gray-200 pt-4 text-center text-sm text-gray-600">
                Here to shop? <Link href="/register" className={linkClass}>Create a customer account</Link>
            </p>
        </AuthShell>
    );
}