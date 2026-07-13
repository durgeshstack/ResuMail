import React, { useEffect, useState } from "react";

import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";
import { api } from "@/api/axiosInstance";

export default function AppPersistWrapper({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    const checkActiveSession = async () => {
      try {
        const response = await api.get("/auth/me");
        if (response.data?.data?.user) {
          setUser(response.data.data.user);
        }
      } catch (error) {
        logout();
      } finally {
        setIsHydrating(false);
      }
    };

    checkActiveSession();
  }, [setUser, logout]);

 
  if (isHydrating) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}