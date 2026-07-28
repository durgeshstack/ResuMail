import { api } from "@/api/axiosInstance";
import { create } from "zustand";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: true }),
  
logout: async () => {
  const { user } = useAuthStore.getState();

  if (!user) {
    set({
      user: null,
      isAuthenticated: false,
    });
    return;
  }

  try {
    await api.post("/auth/logout");
  } finally {
    set({
      user: null,
      isAuthenticated: false,
    });
  }
},
}));