import React, { createContext, useContext, useState, useCallback } from "react";
import { apiFetch, type ApiUser } from "@/lib/utils";

export type UserRole = "citizen" | "authority" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
  status?: "active" | "pending" | "rejected";
  phone?: string;
  address?: string;
  organization?: string;
  token?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole, department?: string) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "govai_user";

const normalizeUser = (user: ApiUser, token?: string | null): User => ({
  id: user._id || user.id,
  name: user.name || "User",
  email: user.email,
  role: user.role,
  avatar: user.avatar || "",
  department: typeof user.department === "string" ? user.department : user.department?.name || "",
  status: user.status || "active",
  phone: user.phone || "",
  address: user.address || "",
  organization: user.organization || "",
  token: token || user.token || "",
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    const data = await apiFetch<{ user: ApiUser; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const backendUser = normalizeUser(data.user, data.token);
    if (backendUser.role !== role) {
      throw new Error(`This account is not registered as ${role}`);
    }

    setUser(backendUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(backendUser));
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, role: UserRole, department?: string) => {
    const data = await apiFetch<{ user: ApiUser; token: string | null; pendingApproval?: boolean }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role, department }),
    });

    const registeredUser = normalizeUser(data.user, data.token);
    if (data.pendingApproval || registeredUser.status === "pending") {
      throw new Error("AUTHORITY_PENDING");
    }

    setUser(registeredUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registeredUser));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
