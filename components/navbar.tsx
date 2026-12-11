
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Package,
  Store,
  User,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import { useCart } from "@/context/cartContext";
import { useAuth } from "@/context/authContext";

export default function Navbar() {
  const router = useRouter();

  const { cart } = useCart();
  const { user, loading, logout } = useAuth();

  const count = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const isCustomer = user?.role === "CUSTOMER";
  const isAdmin = user?.role === "ADMIN";

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-bold text-blue-600"
        >
          <Store />
          ShopEase
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-6">

          <Link
            href="/products"
            className="text-gray-600 hover:text-blue-600"
          >
            Products
          </Link>

          {/* Customer Navigation */}
          {!loading && isCustomer && (
            <>
              <Link
                href="/cart"
                className="flex items-center gap-2 text-gray-600 hover:text-blue-600"
              >
                <ShoppingCart size={20} />
                Cart

                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                  {count}
                </span>
              </Link>

              <Link
                href="/orders"
                className="flex items-center gap-2 text-gray-600 hover:text-blue-600"
              >
                <Package size={20} />
                Orders
              </Link>
            </>
          )}

          {/* Admin Navigation */}
          {!loading && isAdmin && (
            <Link
              href="/admin"
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600"
            >
              <LayoutDashboard size={20} />
              Admin Dashboard
            </Link>
          )}

          {/* Authentication */}
          {loading ? (
            <span className="text-sm text-gray-400">
              Loading...
            </span>
          ) : user ? (
            <div className="flex items-center gap-4">
              <span className="hidden items-center gap-2 text-sm font-medium text-gray-700 md:flex">
                <User size={18} />
                {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="font-medium text-gray-600 hover:text-blue-600"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
