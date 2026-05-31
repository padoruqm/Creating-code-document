import { apiClient } from './api-client';
import type { SysParam } from '@/models/system';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysParam';

type SystemParamQuery = {
  Filter?: string;
  Skip?: number;
  Take?: number;
};

export const systemParamService = {
  getParams: (query: SystemParamQuery | string = {}): Promise<ApiResponse<SysParam[]>> => {
    const q = typeof query === 'string' ? { Filter: query } : query;
    return apiClient.get<SysParam[]>(PATH, {
      params: {
        Filter: q.Filter,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 100,
      },
    });
  },

  getByCode: (code: string, options?: { skipSpinner?: boolean }): Promise<ApiResponse<SysParam>> =>
    apiClient.get<SysParam>(`${PATH}/GetByCode`, {
      params: { Code: code },
      skipSpinner: options?.skipSpinner,
    }),

  getParamById: (id: string): Promise<ApiResponse<SysParam>> =>
    apiClient.get<SysParam>(`${PATH}/${id}`),

  createParam: (body: Partial<SysParam>): Promise<ApiResponse<SysParam>> =>
    apiClient.post<SysParam>(PATH, { body }),

  updateParam: (body: Partial<SysParam>): Promise<ApiResponse<SysParam>> =>
    apiClient.put<SysParam>(PATH, { body }),

  deleteMultipleParams: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  deleteParam: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
