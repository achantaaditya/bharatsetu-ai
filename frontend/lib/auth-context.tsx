"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole, Profile } from "@/types";
import { api } from "./api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  sendOtp: (mobile: string, registrationData?: any) => Promise<{ success: boolean; message: string; expiresIn: number; resendAfter: number; isDemoMode?: boolean }>;
  verifyOtp: (mobile: string, otp: string, registrationData?: any) => Promise<User>;
  resendOtp: (mobile: string) => Promise<{ success: boolean; message: string; expiresIn: number; resendAfter: number; isDemoMode?: boolean }>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  switchDemoUser: (role: UserRole) => Promise<void>;
  loginAsGuestCitizen: (name?: string, email?: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const createDefaultProfile = (userId: string, data?: Partial<Profile>): Profile => ({
  id: "prof-" + userId,
  user_id: userId,
  state: data?.state || "Telangana",
  district: data?.district || "Hyderabad",
  preferred_language: data?.preferred_language || "en",
  is_farmer: !!data?.is_farmer,
  is_student: !!data?.is_student,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...data
});

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => {},
  sendOtp: async () => ({ success: true, message: "", expiresIn: 300, resendAfter: 60 }),
  verifyOtp: async () => ({} as User),
  resendOtp: async () => ({ success: true, message: "", expiresIn: 300, resendAfter: 60 }),
  register: async () => {},
  logout: async () => {},
  switchDemoUser: async () => {},
  loginAsGuestCitizen: async () => {},
  refreshUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const initAuth = async () => {
    try {
      const storedToken = localStorage.getItem("bharatsetu_token");
      const storedUser = localStorage.getItem("bharatsetu_user");

      // Reject legacy fake/dummy tokens immediately
      if (
        storedToken &&
        !storedToken.startsWith("demo-token") &&
        !storedToken.startsWith("jwt-resilient") &&
        !storedToken.startsWith("guest-token")
      ) {
        setToken(storedToken);
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch {}
        }
        try {
          const currentUser = await api.auth.getMe();
          setUser(currentUser);
          localStorage.setItem("bharatsetu_user", JSON.stringify(currentUser));
        } catch {
          // If server rejects token as expired or invalid (401), clean state
          localStorage.removeItem("bharatsetu_token");
          localStorage.removeItem("bharatsetu_user");
          setUser(null);
          setToken(null);
        }
      } else {
        // Unauthenticated visitor - strictly require OTP authentication
        if (storedToken) {
          localStorage.removeItem("bharatsetu_token");
          localStorage.removeItem("bharatsetu_user");
        }
        setUser(null);
        setToken(null);
      }
    } catch {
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
    localStorage.removeItem("bharatsetu_explicit_logout");
    try {
      const data = await api.auth.login({ email, password: pass });
      localStorage.setItem("bharatsetu_token", data.access_token);
      localStorage.setItem("bharatsetu_refresh", data.refresh_token);
      localStorage.setItem("bharatsetu_user", JSON.stringify(data.user));
      setToken(data.access_token);
      setUser(data.user);
    } catch (err: any) {
      console.error("Authentication failed:", err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    setLoading(true);
    localStorage.removeItem("bharatsetu_explicit_logout");
    try {
      const res = await api.auth.register(data);
      localStorage.setItem("bharatsetu_token", res.access_token);
      localStorage.setItem("bharatsetu_refresh", res.refresh_token);
      localStorage.setItem("bharatsetu_user", JSON.stringify(res.user));
      setToken(res.access_token);
      setUser(res.user);
    } catch (err: any) {
      console.error("Registration failed:", err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuestCitizen = async (name = "Citizen of India", email = "citizen@bharatsetu.in") => {
    // Guest bypass is disabled in mandatory OTP authentication mode
    console.warn("Guest citizen bypass is disabled. Please verify via WhatsApp OTP.");
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem("bharatsetu_token");
    localStorage.removeItem("bharatsetu_refresh");
    localStorage.removeItem("bharatsetu_user");
    localStorage.setItem("bharatsetu_explicit_logout", "true");
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.clear();
    }
    setUser(null);
    setToken(null);
  };

  const sendOtp = async (mobile: string, registrationData?: any) => {
    return await api.auth.sendOtp(mobile, registrationData);
  };

  const resendOtp = async (mobile: string) => {
    return await api.auth.resendOtp(mobile);
  };

  const verifyOtp = async (mobile: string, otp: string, registrationData?: any): Promise<User> => {
    setLoading(true);
    localStorage.removeItem("bharatsetu_explicit_logout");
    try {
      const res = await api.auth.verifyOtp(mobile, otp, registrationData);
      const tokenVal = res.token || res.access_token || "";
      localStorage.setItem("bharatsetu_token", tokenVal);
      if (res.refresh_token) {
        localStorage.setItem("bharatsetu_refresh", res.refresh_token);
      }
      localStorage.setItem("bharatsetu_user", JSON.stringify(res.user));
      setToken(tokenVal);
      setUser(res.user);
      return res.user;
    } finally {
      setLoading(false);
    }
  };

  const switchDemoUser = async (role: UserRole) => {
    console.warn("Demo user switching disabled. Please sign in with WhatsApp OTP.");
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const u = await api.auth.getMe();
      setUser(u);
      localStorage.setItem("bharatsetu_user", JSON.stringify(u));
    } catch (e) {
      console.error("Failed to refresh user:", e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        sendOtp,
        verifyOtp,
        resendOtp,
        register,
        logout,
        switchDemoUser,
        loginAsGuestCitizen,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
