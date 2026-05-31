import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';
import type { FeedbackQuery, SysFeedback } from '@/models/feedback';

const PATH = 'api/system/SysFeedback';

export const feedbackService = {
  getFeedbacks: (q: FeedbackQuery = {}): Promise<ApiResponse<SysFeedback[]>> =>
    apiClient.get<SysFeedback[]>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 20,
      },
    }),

  getPortalFeedbacks: (q: FeedbackQuery = {}): Promise<ApiResponse<SysFeedback[]>> =>
    apiClient.get<SysFeedback[]>(`${PATH}/Portal`, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 20,
      },
    }),

  getFeedbackById: (id: string): Promise<ApiResponse<SysFeedback>> =>
    apiClient.get<SysFeedback>(`${PATH}/${id}`),

  createFeedback: (body: Partial<SysFeedback>): Promise<ApiResponse<SysFeedback>> =>
    apiClient.post<SysFeedback>(PATH, { body }),

  updateFeedback: (body: Partial<SysFeedback>): Promise<ApiResponse<SysFeedback>> =>
    apiClient.put<SysFeedback>(PATH, { body }),

  deleteMultipleFeedbacks: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  deleteFeedback: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
