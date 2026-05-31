import { apiClient } from './api-client';
import type { ExportFile } from '@/models/export-file';
import type { ApiResponse } from '@/models/api-response';
import type { OperationQuery, SysOperation } from '@/models/operation';

const PATH = 'api/system/SysOperation';

export const operationService = {
  getOperations: (q: OperationQuery = {}): Promise<ApiResponse<SysOperation[]>> =>
    apiClient.get<SysOperation[]>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 50,
      },
    }),

  getOperationById: (id: string): Promise<ApiResponse<SysOperation>> =>
    apiClient.get<SysOperation>(`${PATH}/${id}`),

  createOperation: (body: Partial<SysOperation>): Promise<ApiResponse<SysOperation>> =>
    apiClient.post<SysOperation>(PATH, { body }),

  updateOperation: (body: Partial<SysOperation>): Promise<ApiResponse<SysOperation>> =>
    apiClient.put<SysOperation>(PATH, { body }),

  deleteMultipleOperations: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  exportExcel: (q: OperationQuery = {}): Promise<ApiResponse<ExportFile[]>> =>
    apiClient.get<ExportFile[]>(`${PATH}/ExportExcel`, { params: { ...q } }),

  deleteOperation: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
