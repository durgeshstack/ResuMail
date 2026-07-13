
import { useAuthStore } from "@/hooks/useAuthStore";
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function Protected(WrappedComponent: React.ComponentType<any>) {
  return function ProtectedRoute(props: any) {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const location = useLocation();

    if (!isAuthenticated) {
      return <Navigate  to="/?auth=signin"  state={{ from: location }} replace />;
    }

    return <WrappedComponent {...props} />;
  };
}