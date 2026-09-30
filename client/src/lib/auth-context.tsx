"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getToken, removeToken } from "@/lib/auth";
import type { StudentProfile } from "@/types/StudentProfile";

export type SocialLinks = {
  instagram?: string;
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  website?: string;
};

export type User = {
  _id: string;
  username: string;
  email: string;
  role: "student" | "instructor" | "owner";
  academyId: string;
  avatarUrl?: string;
  bio?: string;
  interests?: string[];
  socialLinks?: SocialLinks;
  // Student learning state (xp, rank, paths, floors, duels, pomodoro) lives
  // here, nested rather than merged, so identity and learning data stay
  // distinct. Null for instructors and owners, who have no profile.
  studentProfile?: StudentProfile | null;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function refreshUser() {
    const token = getToken();
    if (!token) {
      setUser(null);
      return;
    }

    try {
      const res = await api.get("/auth/");
      setUser(res.data.data);
    } catch {
      removeToken();
      setUser(null);
    }
  }

  useEffect(() => {
    async function loadUser() {
      await refreshUser();
      setLoading(false);
    }

    loadUser();
  }, []);

  function logout() {
    removeToken();
    setUser(null);
    router.push("/");
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// For components (like PathsSection) that render both inside and outside
// AuthProvider — returns null instead of throwing when there's no provider.
export function useAuthOptional() {
  return useContext(AuthContext);
}