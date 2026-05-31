import { apiClient } from './api-client';
import type { Notification, NotificationQuery } from '@/models/notification';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/Notifycation';

export const notificationService = {
  getNotifications: (
    q: NotificationQuery,
    options?: { skipSpinner?: boolean }
  ): Promise<ApiResponse<Notification[]>> =>
    apiClient.get<Notification[]>(PATH, {
      params: { ...q, Skip: q.Skip ?? 0, Take: q.Take ?? 20 },
      skipSpinner: options?.skipSpinner,
    }),

  countNotifications: (
    q?: NotificationQuery,
    options?: { skipSpinner?: boolean }
  ): Promise<ApiResponse<number>> =>
    apiClient.get<number>(`${PATH}/Count`, {
      params: q ? { ...q } : undefined,
      skipSpinner: options?.skipSpinner,
    }),

  markRead: (id: string): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/IsRead/${id}`),

  markAllRead: (userId: string): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/IsReadAll/${userId}`),

  deleteNotification: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
