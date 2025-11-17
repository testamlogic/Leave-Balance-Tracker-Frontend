"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useAuth(requiredRole?: string) {
  const router = useRouter();
  const [user, setUser] = useState<{ sub: string; role: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    if (requiredRole && parsedUser.role !== requiredRole) {
      router.push(parsedUser.role === "admin" ? "/admin/leaves" : "/dashboard");
    }
  }, [requiredRole, router]);

  const logout = () => {
    localStorage.clear();
    setUser(null);
    toast.info("You have been logged out.");
    router.push("/login");
  };

  return { user, logout };
}
