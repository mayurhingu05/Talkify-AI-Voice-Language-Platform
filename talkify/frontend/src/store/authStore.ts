import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  register: (email: string, name: string, password: string) => Promise<{ success: boolean; message: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      register: async (email: string, name: string, password: string) => {
        try {
          set({ isLoading: true });
          const response = await authAPI.register(email, name, password);
          
          if (response.data.success) {
            const { token, user } = response.data.data;
            localStorage.setItem('talkify_token', token);
            set({
              token,
              user,
              isAuthenticated: true
            });
            return { success: true, message: response.data.message };
          }
          return { success: false, message: response.data.message };
        } catch (error: any) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Failed to create account' 
          };
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true });
          const response = await authAPI.login(email, password);
          
          if (response.data.success) {
            const { token, user } = response.data.data;
            localStorage.setItem('talkify_token', token);
            set({ 
              token, 
              user, 
              isAuthenticated: true
            });
            return { success: true, message: 'Login successful!' };
          }
          return { success: false, message: response.data.message };
        } catch (error: any) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Invalid email or password' 
          };
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        localStorage.removeItem('talkify_token');
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false
        });
      },

      updateUser: (updates: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...updates } });
        }
      },

      fetchUser: async () => {
        try {
          const response = await authAPI.getMe();
          if (response.data.success) {
            set({ user: response.data.data.user, isAuthenticated: true });
          }
        } catch (error) {
          console.error('Failed to fetch user:', error);
        }
      },
    }),
    {
      name: 'talkify-auth',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token, 
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);
