import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';
import type { FunctionQuery, SysFunction } from '@/models/function';

const PATH = 'api/system/SysFunction';

export const functionService = {
  getFunctions: (q: FunctionQuery = {}): Promise<ApiResponse<SysFunction[]>> =>
    apiClient.get<SysFunction[]>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 100,
      },
    }),

  getFunctionById: (id: string): Promise<ApiResponse<SysFunction>> =>
    apiClient.get<SysFunction>(`${PATH}/${id}`),

  createFunction: (body: Partial<SysFunction>): Promise<ApiResponse<SysFunction>> =>
    apiClient.post<SysFunction>(PATH, { body }),

  updateFunction: (body: Partial<SysFunction>): Promise<ApiResponse<SysFunction>> =>
    apiClient.put<SysFunction>(PATH, { body }),

  deleteMultipleFunctions: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  deleteFunction: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
