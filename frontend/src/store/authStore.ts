import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '@/api/types';

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  
  setToken: (token: string) => void;
  setUser: (user: User) => void;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setHasHydrated: (state) => {
        set({ _hasHydrated: state });
      },

      setToken: (token) => {
        set({ token, isAuthenticated: true });
      },

      setUser: (user) => set({ user }),

      login: (token, user) => {
        console.log('[authStore] login called with token:', token ? token.substring(0, 20) + '...' : 'null');
        set({ token, user, isAuthenticated: true });
        // 强制同步写入 localStorage 作为备份
        if (token) {
          localStorage.setItem('access_token', token);
        }
      },

      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
        // 清除备份的 token
        localStorage.removeItem('access_token');
        localStorage.removeItem('auth_token');
      },

      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        token: state.token, 
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('Failed to rehydrate auth state:', error);
        }
        // 标记 hydration 完成
        state?.setHasHydrated(true);
      },
    }
  )
);

// 辅助函数：获取当前 token（用于 API client）
export const getAuthToken = (): string | null => {
  return useAuthStore.getState().token;
};
