import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { Config } from '@/constants/config';
import type { UserInfo } from '@/models/auth';
import { authService } from '@/services/auth.service';
import { usePermissionStore } from './permission-store';

function extractPermissionCodes(user: UserInfo | null): string[] {
  if (!user?.SysUserPermissions?.length) return [];

  return user.SysUserPermissions
    .map((item) => item.Permission?.Code)
    .filter((code): code is string => !!code);
}

async function persistSession(user: UserInfo): Promise<string> {
  const token = user.IdToken ?? '';

  await Promise.all([
    AsyncStorage.setItem(Config.STORAGE_TOKEN_KEY, token),
    AsyncStorage.setItem(Config.STORAGE_USER_KEY, JSON.stringify(user)),
  ]);

  return token;
}

interface AuthState {
  user: UserInfo | null;
  token: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  isHydrated: boolean;
  init: () => Promise<void>;
  login: (userName: string, password: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  applySession: (user: UserInfo) => Promise<void>;
  setUser: (user: UserInfo) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoggedIn: false,
  isLoading: false,
  isHydrated: false,

  init: async () => {
    try {
      const [token, userRaw] = await Promise.all([
        AsyncStorage.getItem(Config.STORAGE_TOKEN_KEY),
        AsyncStorage.getItem(Config.STORAGE_USER_KEY),
      ]);

      if (token && userRaw) {
        const user: UserInfo = JSON.parse(userRaw);
        usePermissionStore.getState().setPermissions(extractPermissionCodes(user));
        set({ token, user, isLoggedIn: true });
      }
    } catch {
      // Ignore storage hydration errors.
    } finally {
      set({ isHydrated: true });
    }
  },

  login: async (userName, password) => {
    set({ isLoading: true });

    try {
      const res = await authService.login(userName, password);
      if (res.IsError || !res.Data) {
        return { ok: false, message: res.Message || 'Đăng nhập thất bại.' };
      }

      await useAuthStore.getState().applySession(res.Data);
      return { ok: true, message: 'Đăng nhập thành công.' };
    } catch (err: any) {
      return { ok: false, message: err?.message ?? 'Lỗi không xác định.' };
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    await Promise.all([
      AsyncStorage.removeItem(Config.STORAGE_TOKEN_KEY),
      AsyncStorage.removeItem(Config.STORAGE_USER_KEY),
    ]);

    usePermissionStore.getState().clear();
    set({ user: null, token: null, isLoggedIn: false });
  },

  applySession: async (user) => {
    const token = await persistSession(user);
    usePermissionStore.getState().setPermissions(extractPermissionCodes(user));
    set({ user, token, isLoggedIn: true });
  },

  setUser: (user) => {
    AsyncStorage.setItem(Config.STORAGE_USER_KEY, JSON.stringify(user));
    usePermissionStore.getState().setPermissions(extractPermissionCodes(user));
    set({ user });
  },
}));
