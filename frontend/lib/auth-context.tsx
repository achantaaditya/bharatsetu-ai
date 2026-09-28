"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "@/types";
import { api } from "./api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  switchDemoUser: (role: UserRole) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const DEMO_CREDENTIALS: Record<UserRole, { email: string; pass: string }> = {
  CITIZEN: { email: "citizen@demo.local", pass: "Demo@1234" },
  OFFICER: { email: "officer@demo.local", pass: "Demo@1234" },
  ADMIN: { email: "admin@demo.local", pass: "Demo@1234" },
  SUPER_ADMIN: { email: "superadmin@demo.local", pass: "Demo@1234" },
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  switchDemoUser: async () => {},
  refreshUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const initAuth = async () => {
    try {
      const storedToken = localStorage.getItem("bharatsetu_token");
      if (storedToken) {
        setToken(storedToken);
        const currentUser = await api.auth.getMe();
        setUser(currentUser);
      } else {
        // Auto-login citizen in demo mode if empty for instant hackathon evaluation!
        await switchDemoUser("CITIZEN");
      }
    } catch {
      localStorage.removeItem("bharatsetu_token");
      localStorage.removeItem("bharatsetu_refresh");
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const data = await api.auth.login({ email, password: pass });
      localStorage.setItem("bharatsetu_token", data.access_token);
      localStorage.setItem("bharatsetu_refresh", data.refresh_token);
      setToken(data.access_token);
      setUser(data.user);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    setLoading(true);
    try {
      const res = await api.auth.register(data);
      localStorage.setItem("bharatsetu_token", res.access_token);
      localStorage.setItem("bharatsetu_refresh", res.refresh_token);
      setToken(res.access_token);
      setUser(res.user);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem("bharatsetu_token");
    localStorage.removeItem("bharatsetu_refresh");
    setUser(null);
    setToken(null);
  };

  const switchDemoUser = async (role: UserRole) => {
    const creds = DEMO_CREDENTIALS[role] || DEMO_CREDENTIALS.CITIZEN;
    try {
      setLoading(true);
      const data = await api.auth.login({ email: creds.email, password: creds.pass });
      localStorage.setItem("bharatsetu_token", data.access_token);
      localStorage.setItem("bharatsetu_refresh", data.refresh_token);
      setToken(data.access_token);
      setUser(data.user);
    } catch (e) {
      console.warn("Could not auto-login demo user:", e);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const u = await api.auth.getMe();
      setUser(u);
    } catch (e) {
      console.error("Failed to refresh user:", e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, switchDemoUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
