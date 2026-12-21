
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
  ReactNode,
} from "react";

import { apiRequest, ApiError } from "@/lib/api";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | "DELIVERY";
};

type Register = (
  name: string,
  email: string,
  password: string
) => Promise<void>;

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: Register;
  registerDelivery: Register;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const createAccount = async (
  path: string,
  name: string,
  email: string,
  password: string
) => {
  await apiRequest(path, {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
};

const register: Register = (name, email, password) =>
  createAccount("/auth/register", name, email, password);

const registerDelivery: Register = (name, email, password) =>
  createAccount("/auth/delivery/register", name, email, password);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: User }>("/auth/me");
      setUser(data.user ?? null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null);
        return;
      }

      console.error("Failed to refresh authentication:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    setLoading(true);

    try {
      const data = await apiRequest<{ message: string; user: User }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }
      );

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

  const logout = async () => {
    setLoading(true);

    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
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
