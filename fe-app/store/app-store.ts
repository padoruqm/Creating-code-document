import { create } from 'zustand';
import type { Notification } from '@/models/notification';
import type { SysMenu } from '@/models/system';

interface AppState {
  /** Số notification chưa đọc */
  unreadCount: number;
  notifications: Notification[];
  marqueeText: string;
  privateMenus: SysMenu[];
  menusLoading: boolean;

  setUnreadCount: (count: number) => void;
  setNotifications: (items: Notification[]) => void;
  addNotification: (item: Notification) => void;
  markAllRead: () => void;
  setMarqueeText: (value: string) => void;
  setPrivateMenus: (items: SysMenu[]) => void;
  setMenusLoading: (loading: boolean) => void;
  clearAppState: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  unreadCount: 0,
  notifications: [],
  marqueeText: '',
  privateMenus: [],
  menusLoading: false,

  setUnreadCount: (count) => set({ unreadCount: count }),
  setNotifications: (items) => set({ notifications: items }),
  addNotification: (item) =>
    set((s) => ({
      notifications: [item, ...s.notifications],
      unreadCount: s.unreadCount + (item.IsRead ? 0 : 1),
    })),
  markAllRead: () =>
    set((s) => ({
      unreadCount: 0,
      notifications: s.notifications.map((n) => ({ ...n, IsRead: true })),
    })),
  setMarqueeText: (value) => set({ marqueeText: value }),
  setPrivateMenus: (items) => set({ privateMenus: items }),
  setMenusLoading: (loading) => set({ menusLoading: loading }),
  clearAppState: () =>
    set({
      unreadCount: 0,
      notifications: [],
      privateMenus: [],
      menusLoading: false,
    }),
}));
