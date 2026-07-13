import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import { useAuthStore } from "../hooks/useAuthStore";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, 
});

let isRefreshing = false;
// FIX 1: Change the queue array types to pass down the correct resolved AxiosResponse data
let failedQueue: Array<{
  resolve: (value: AxiosResponse | PromiseLike<AxiosResponse>) => void;
  reject: (error: any) => void;
  config: AxiosRequestConfig;
}> = [];

const processQueue = (error: any) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      // FIX 2: Re-run the queued request with the new active cookie session and resolve it!
      prom.resolve(api(prom.config));
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    
    // Check if the endpoint itself is the refresh endpoint to prevent recursive loop crashes
    if (error.response?.status !== 401 || originalRequest._retry || originalRequest.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    // FIX 3: Correctly handle concurrent requests while refresh loop runs
    if (isRefreshing) {
      return new Promise<AxiosResponse>((resolve, reject) => {
        failedQueue.push({ resolve, reject, config: originalRequest });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await api.post("/auth/refresh", {});

      // Make sure this matches your dynamic server layout shape (e.g., response.data?.data?.user)
      const user = response.data?.user || response.data?.data?.user;
      if (user) {
        useAuthStore.getState().setUser(user);
      }

      processQueue(null);
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError);
      useAuthStore.getState().logout();
      
      // Only force redirect if you're not already on the auth gate screen
      if (window.location.pathname !== "/") {
        window.location.href = "/?auth=sign-in";
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);