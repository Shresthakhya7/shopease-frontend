"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingCart,
  Package,
  Store,
  User,
  LogOut,
  LayoutDashboard,
  Truck,
  ShoppingBag,
  Menu,
  X,
  LogIn,
} from "lucide-react";

import { useCart } from "@/context/cartContext";
import { useAuth } from "@/context/authContext";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: number;
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const { cart } = useCart();
  const { user, loading, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Build links per role in one place (no duplicated JSX)
  const links: NavItem[] = (() => {
    const products: NavItem = { href: "/products", label: "Products", icon: ShoppingBag };

    switch (user?.role) {
      case "CUSTOMER":
        return [
          products,
          { href: "/cart", label: "Cart", icon: ShoppingCart, badge: count },
          { href: "/orders", label: "Orders", icon: Package },
        ];
      case "ADMIN":
        return [products, { href: "/admin", label: "Admin Dashboard", icon: LayoutDashboard }];
      case "DELIVERY":
        return [{ href: "/delivery", label: "Delivery Dashboard", icon: Truck }];
      default:
        return [products];
    }
  })();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      await logout();
      setMenuOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() ?? "U";

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md transition-shadow ${scrolled ? "border-gray-200 shadow-sm" : "border-transparent"
        }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6"
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5" aria-label="ShopEase home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
            <Store size={20} />
          </span>
          <span className="text-xl font-bold tracking-tight text-gray-900">
            Shop<span className="text-blue-600">Ease</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 lg:flex">
          {loading
            ? [0, 1, 2].map((i) => (
              <span key={i} className="mx-1 h-8 w-20 animate-pulse rounded-lg bg-gray-100" />
            ))
            : links.map(({ href, label, icon: Icon, badge }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                >
                  <Icon size={18} />
                  {label}
                  {typeof badge === "number" && badge > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-semibold leading-none text-white">
                      {badge > 99 ? "99+" : badge}
                    </span>
                  )}
                </Link>
              );
            })}
        </div>

        {/* Desktop auth */}
        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <span className="h-9 w-24 animate-pulse rounded-lg bg-gray-100" />
          ) : user ? (
            <>
              <div className="flex items-center gap-2.5 rounded-full border border-gray-200 py-1 pl-1 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  {initial}
                </span>
                <div className="leading-tight">
                  <p className="max-w-[120px] truncate text-sm font-medium text-gray-800">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    {user.role}
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                <LogOut size={17} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 lg:hidden">
          {!loading && user?.role === "CUSTOMER" && (
            <Link
              href="/cart"
              aria-label={`Cart, ${count} items`}
              className="relative rounded-lg p-2 text-gray-700 hover:bg-gray-100"
            >
              <ShoppingCart size={22} />
              {count > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          )}

          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`lg:hidden ${menuOpen ? "block" : "hidden"}`}
      >
        {/* Backdrop */}
        <div
          className="fixed inset-x-0 bottom-0 top-16 bg-black/30"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 top-16 max-h-[calc(100vh-4rem)] overflow-y-auto border-b bg-white px-4 pb-5 pt-3 shadow-lg">
          {user && (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-gray-50 p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                  {user.role}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            {links.map(({ href, label, icon: Icon, badge }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition-colors ${active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  <Icon size={20} />
                  <span className="flex-1">{label}</span>
                  {typeof badge === "number" && badge > 0 && (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t pt-4">
            {user ? (
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                <LogOut size={18} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            ) : (
              !loading && (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    <LogIn size={18} />
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="flex items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Register
                  </Link>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </header>
  );
}