import { create } from 'zustand';

interface User {
  id: string;
  phone: string;
  userType: 'parent' | 'teacher';
  token: string;
}

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}));