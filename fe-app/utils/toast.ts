import { useToastStore, type ToastType } from '@/store/toast-store';

export function showToast(message: string, type: ToastType = 'info', title?: string, duration?: number) {
  useToastStore.getState().showToast({ message, type, title, duration });
}

export function showSuccess(message: string, title: string = 'Thành công') {
  showToast(message, 'success', title);
}

export function showError(message: string, title: string = 'Lỗi') {
  showToast(message, 'error', title);
}

export function showWarning(message: string, title: string = 'Thông báo') {
  showToast(message, 'warning', title);
}

export function showInfo(message: string, title: string = 'Thông tin') {
  showToast(message, 'info', title);
}
