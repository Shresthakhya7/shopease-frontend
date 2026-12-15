
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
  ReactNode,
} from "react";

import { apiRequest } from "@/lib/api";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | "DELIVERY";
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  registerDelivery: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check whether a valid login session already exists.
  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: User }>("/auth/me");

      setUser(data.user ?? null);
    } catch {
      // No valid session: visitor remains logged out.
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Check session once when the application loads.
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login
  const login = async (
    email: string,
    password: string
  ) => {
    setLoading(true);

    try {
      const data = await apiRequest<{
        message: string;
        user: User;
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (!data.user) {
        throw new Error("Login response did not contain user information.");
      }

      setUser(data.user);
    } catch (error) {
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Customer registration
  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    setLoading(true);

    try {
      const data = await apiRequest<{
        message: string;
        user: User;
      }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      if (!data.user) {
        throw new Error("Registration response did not contain user information.");
      }

      setUser(data.user);
    } catch (error) {
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delivery partner registration
  const registerDelivery = async (
    name: string,
    email: string,
    password: string
  ) => {
    setLoading(true);

    try {
      const data = await apiRequest<{
        message: string;
        user: User;
      }>("/auth/delivery/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      if (!data.user) {
        throw new Error("Delivery registration response did not contain user information.");
      }

      setUser(data.user);
    } catch (error) {
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    setLoading(true);

    try {
      await apiRequest("/auth/logout", {
        method: "POST",
      });
    } finally {
      // Clear local authentication state even if the request fails.
      setUser(null);
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        registerDelivery,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
