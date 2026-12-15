"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { HomeSkeleton } from "@/components/skeletons";

const CustomerHome = dynamic(() => import("./customerHome"), {
  loading: () => <HomeSkeleton />,
});

const ROLE_HOME: Record<string, string> = {
  ADMIN: "/admin",
  DELIVERY: "/delivery",
};

export default function HomeGate() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const redirectTo = user ? ROLE_HOME[user.role] : undefined;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  // Staff see a skeleton while redirecting instead of a blank flash
  if (loading || redirectTo) return <HomeSkeleton />;

  return <CustomerHome />;
}