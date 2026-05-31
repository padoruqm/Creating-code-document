import { apiClient } from './api-client';
import type { ChatSession, SessionQuery } from '@/models/chat';
import type { ApiResponse } from '@/models/api-response';

const SESSION_PATH = 'api/ai/Chat/Session';

export const chatSessionService = {
  /**
   * Lấy danh sách session (phân trang).
   * Nếu user đã login → truyền UserId.
   * Nếu guest → truyền GuestKey.
   */
  async getSessions(query: SessionQuery): Promise<ApiResponse<ChatSession[]>> {
    return apiClient.get<ChatSession[]>(SESSION_PATH, {
      params: {
        UserId: query.UserId,
        GuestKey: query.GuestKey,
        Skip: query.Skip ?? 0,
        Take: query.Take ?? 50,
      },
    });
  },

  /**
   * Tạo session mới.
   * Title mặc định "New Chat" — BE sẽ tự sinh title sau khi gửi file đầu tiên.
   */
  async addSession(
    title: string = 'New Chat',
    userId?: string,
    guestKey?: string
  ): Promise<ApiResponse<ChatSession>> {
    return apiClient.post<ChatSession>(SESSION_PATH, {
      body: {
        UserId: userId ?? null,
        GuestKey: guestKey ?? null,
        Title: title,
      },
    });
  },

  /**
   * Đổi tên session.
   */
  async updateSession(id: string, title: string, guestKey?: string): Promise<ApiResponse<ChatSession>> {
    return apiClient.put<ChatSession>(SESSION_PATH, {
      body: { Id: id, Title: title, GuestKey: guestKey ?? null },
    });
  },

  /**
   * Xóa session + toàn bộ messages bên trong (cascade trong BE).
   */
  async deleteSession(id: string, guestKey?: string): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(SESSION_PATH, {
      body: { Id: id, GuestKey: guestKey ?? null },
    });
  },
};
