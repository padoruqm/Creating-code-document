import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysFunctionOperation';

export const functionOperationService = {
  getLinks: (q: { FunctionId?: string; OperationId?: string; Skip?: number; Take?: number } = {}): Promise<ApiResponse<Array<{
    Id: string;
    FunctionId?: string;
    OperationId?: string;
  }>>> =>
    apiClient.get<Array<{ Id: string; FunctionId?: string; OperationId?: string }>>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 200,
      },
    }),

  saveByFunction: (functionId: string, operationIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/SaveByFunction`, {
      body: { FunctionId: functionId, OperationIds: operationIds },
    }),

  saveByOperation: (operationId: string, functionIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/SaveByOperation`, {
      body: { OperationId: operationId, FunctionIds: functionIds },
    }),
};
