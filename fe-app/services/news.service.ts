import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';
import type { NewsQuery, SysNews } from '@/models/news';

const PATH = 'api/system/SysNew';

export const newsService = {
  getNews: (q: NewsQuery = {}): Promise<ApiResponse<SysNews[]>> =>
    apiClient.get<SysNews[]>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 50,
      },
    }),

  getNewsById: (id: string): Promise<ApiResponse<SysNews>> =>
    apiClient.get<SysNews>(`${PATH}/${id}`),

  getPortalDetail: (
    id: string,
    relatedTake: number = 6
  ): Promise<ApiResponse<{ News: SysNews; RelatedNews: SysNews[] }>> =>
    apiClient.get<{ News: SysNews; RelatedNews: SysNews[] }>(`${PATH}/${id}/portal-detail`, {
      params: { relatedTake },
    }),

  createNews: (body: Partial<SysNews>): Promise<ApiResponse<SysNews>> =>
    apiClient.post<SysNews>(PATH, { body }),

  updateNews: (body: Partial<SysNews>): Promise<ApiResponse<SysNews>> =>
    apiClient.put<SysNews>(PATH, { body }),

  deleteMultipleNews: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  deleteNews: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
