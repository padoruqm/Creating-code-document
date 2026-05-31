import { create } from 'zustand';

interface PermissionState {
  /** Danh sách permission codes mà user hiện tại có */
  permissionCodes: string[];
  setPermissions: (codes: string[]) => void;
  hasPermission: (code: string) => boolean;
  clear: () => void;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  permissionCodes: [],

  setPermissions: (codes) => set({ permissionCodes: codes }),

  hasPermission: (code) => get().permissionCodes.includes(code),

  clear: () => set({ permissionCodes: [] }),
}));
