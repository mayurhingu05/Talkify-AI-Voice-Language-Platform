import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  otpEmail: string | null;
  otpName: string | null;
  
  // Actions
  requestOTP: (email: string, name?: string) => Promise<{ success: boolean; message: string }>;
  verifyOTP: (otp: string) => Promise<{ success: boolean; message: string }>;
  setOTPEmail: (email: string | null) => void;
  setOTPName: (name: string | null) => void;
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
      otpEmail: null,
      otpName: null,

      requestOTP: async (email: string, name?: string) => {
        try {
          set({ isLoading: true });
          const response = await authAPI.requestOTP(email, name);
          
          if (response.data.success) {
            set({ otpEmail: email, otpName: name || null });
            return { success: true, message: response.data.message };
          }
          return { success: false, message: response.data.message };
        } catch (error: any) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Failed to send OTP' 
          };
        } finally {
          set({ isLoading: false });
        }
      },

      verifyOTP: async (otp: string) => {
        const { otpEmail, otpName } = get();
        
        if (!otpEmail) {
          return { success: false, message: 'Email not found. Please request OTP again.' };
        }

        try {
          set({ isLoading: true });
          const response = await authAPI.verifyOTP(otpEmail, otp, otpName || undefined);
          
          if (response.data.success) {
            const { token, user } = response.data.data;
            localStorage.setItem('talkify_token', token);
            set({ 
              token, 
              user, 
              isAuthenticated: true,
              otpEmail: null,
              otpName: null
            });
            return { success: true, message: 'Login successful!' };
          }
          return { success: false, message: response.data.message };
        } catch (error: any) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Invalid OTP' 
          };
        } finally {
          set({ isLoading: false });
        }
      },

      setOTPEmail: (email: string | null) => set({ otpEmail: email }),
      setOTPName: (name: string | null) => set({ otpName: name }),

      logout: () => {
        localStorage.removeItem('talkify_token');
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false,
          otpEmail: null,
          otpName: null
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
