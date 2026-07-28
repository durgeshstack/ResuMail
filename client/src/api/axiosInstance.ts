import axios from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "../hooks/useAuthStore";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Separate instance for refresh to avoid interceptor recursion
const refreshApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  withCredentials: true,
});

// Shared refresh promise
let refreshPromise: Promise<AxiosResponse<any>> | null = null;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const isRefreshRequest =
      originalRequest.url?.includes("/auth/refresh");

    // Ignore if:
    // - Not 401
    // - Already retried
    // - Refresh endpoint itself
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      isRefreshRequest
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Create refresh request only once
      if (!refreshPromise) {
        refreshPromise = refreshApi
          .post("/auth/refresh")
          .finally(() => {
            refreshPromise = null;
          });
      }

      const response = await refreshPromise;

      const user =
        response.data?.user ??
        response.data?.data?.user;

      if (user) {
        useAuthStore.getState().setUser(user);
      }

      // Retry original request
      return api(originalRequest);
    } catch (refreshError) {

      
      useAuthStore.getState().logout();

      if (window.location.pathname !== "/") {
        window.location.replace("/?auth=sign-in");
      }

      return Promise.reject(refreshError);
    }
  }
);