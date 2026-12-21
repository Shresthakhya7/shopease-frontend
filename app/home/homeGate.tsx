"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { HomeSkeleton } from "@/components/skeletons";
import CustomerHome from "./customerHome";
import type { Product } from "@/lib/productApi";

type Props = {
  initialProducts: Product[];
  initialError?: string;
};

const ROLE_HOME: Record<string, string> = {
  ADMIN: "/admin",
  DELIVERY: "/delivery",
};

export default function HomeGate({
  initialProducts,
  initialError,
}: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const redirectTo = user ? ROLE_HOME[user.role] : undefined;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (loading || redirectTo) return <HomeSkeleton />;

  return (
    <CustomerHome
      initialProducts={initialProducts}
      initialError={initialError}
    />
  );
}