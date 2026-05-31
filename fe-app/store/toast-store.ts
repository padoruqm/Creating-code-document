import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastState {
  visible: boolean;
  title?: string;
  message: string;
  type: ToastType;
  duration: number;
  showToast: (payload: { title?: string; message: string; type?: ToastType; duration?: number }) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  visible: false,
  title: undefined,
  message: '',
  type: 'info',
  duration: 2400,
  showToast: ({ title, message, type = 'info', duration = 2400 }) =>
    set({
      visible: true,
      title,
      message,
      type,
      duration,
    }),
  hideToast: () =>
    set((state) => ({
      ...state,
      visible: false,
    })),
}));
