"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Home, Loader2, Lock, Mail, Package, ShoppingBag, Truck, User } from "lucide-react";
import { AuthShell, Field, type Step } from "@/components/AuthShell";
import { useAuth } from "@/context/authContext";

const MIN_PASSWORD = 8;
const linkClass = "font-semibold text-blue-600 hover:underline";

const STEPS: Step[] = [
    { icon: ShoppingBag, title: "Order placed", text: "Pick your items and check out." },
    { icon: Package, title: "Packed", text: "Your order gets ready to leave." },
    { icon: Truck, title: "Out for delivery", text: "A delivery partner brings it to you." },
    { icon: Home, title: "Delivered", text: "It arrives at your door." },
];

const STRENGTH = [
    { label: "Weak", bar: "bg-red-500" },
    { label: "Fair", bar: "bg-amber-500" },
    { label: "Good", bar: "bg-lime-600" },
    { label: "Strong", bar: "bg-green-600" },
];

// A guide for the user only; it never blocks submission.
function getStrength(password: string) {
    if (password.length < MIN_PASSWORD) return 0;
    const extras = [
        password.length >= 12,
        /[a-z]/.test(password) && /[A-Z]/.test(password),
        /\d/.test(password),
        /[^A-Za-z0-9]/.test(password),
    ].filter(Boolean).length;
    return Math.min(extras, 3);
}

export default function RegisterPage() {
    const router = useRouter();
    const { register, isAuthenticated } = useAuth();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [confirmTouched, setConfirmTouched] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [registered, setRegistered] = useState(false);

    const strength = getStrength(password);
    const remaining = MIN_PASSWORD - password.length;
    const matches = confirmPassword !== "" && password === confirmPassword;
    const mismatch = confirmTouched && confirmPassword !== "" && !matches;
    const passwordType = showPassword ? "text" : "password";

    useEffect(() => {
        if (isAuthenticated) router.replace("/");
        else if (registered) router.replace("/login");
    }, [isAuthenticated, registered, router]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return;

        const form = e.currentTarget;
        const data = new FormData(form);
        const name = String(data.get("name")).trim();
        const email = String(data.get("email")).trim();

        // Show the message and move the cursor to the field that needs fixing.
        const fail = (field: string, message: string) => {
            setError(message);
            (form.elements.namedItem(field) as HTMLInputElement).focus();
        };

        setConfirmTouched(true);
        if (!name) return fail("name", "Enter your full name.");
        if (remaining > 0) return fail("password", `Password must be at least ${MIN_PASSWORD} characters.`);
        if (!matches) return fail("confirmPassword", "Passwords do not match.");

        setError("");
        setLoading(true);

        try {
            await register(name, email, password);
            setRegistered(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Registration failed. Try again.");
            setLoading(false);
        }
    };

    return (
        <AuthShell heading="From your cart to your door." steps={STEPS} brand="ShopEase" brandIcon={ShoppingBag}>
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
            <p className="mt-1 text-gray-600">Join ShopEase today</p>

            <div role="alert">
                {error && (
                    <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
                )}
            </div>

            <form onSubmit={handleSubmit} onChange={() => error && setError("")} className="mt-5 space-y-4">
                <Field id="name" label="Full name" icon={User} autoComplete="name" placeholder="Your name" />
                <Field
                    id="email"
                    label="Email address"
                    icon={Mail}
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                />
                <div>
                    <Field
                        id="password"
                        label="Password"
                        icon={Lock}
                        type={passwordType}
                        autoComplete="new-password"
                        minLength={MIN_PASSWORD}
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
                    <div aria-hidden className="mt-2 grid grid-cols-4 gap-1">
                        {STRENGTH.map((level, i) => (
                            <span
                                key={level.label}
                                className={`h-1 rounded-full ${password && i <= strength ? STRENGTH[strength].bar : "bg-gray-200"}`}
                            />
                        ))}
                    </div>
                    <p aria-live="polite" className="mt-1.5 text-sm text-gray-600">
                        {!password
                            ? `Use at least ${MIN_PASSWORD} characters`
                            : remaining > 0
                              ? `${remaining} more characters needed`
                              : `Password strength: ${STRENGTH[strength].label}`}
                    </p>
                </div>
                <div>
                    <Field
                        id="confirmPassword"
                        label="Confirm password"
                        icon={Lock}
                        type={passwordType}
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        onBlur={() => setConfirmTouched(true)}
                        error={mismatch ? "Passwords do not match" : undefined}
                    />
                    <p aria-live="polite" className="text-sm text-green-700">
                        {matches && "Passwords match"}
                    </p>
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading && <Loader2 size={18} className="animate-spin motion-reduce:hidden" aria-hidden />}
                    {loading ? "Creating account…" : "Create account"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-gray-600">
                Already have an account? <Link href="/login" className={linkClass}>Log in</Link>
            </p>
            <p className="mt-4 border-t border-gray-200 pt-4 text-center text-sm text-gray-600">
                Want to deliver orders for ShopEase?{" "}
                <Link href="/delivery/register" className={linkClass}>Register as a delivery partner</Link>
            </p>
        </AuthShell>
    );
}