import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysPermissionFunction';

export const permissionFunctionService = {
  saveByFunction: (functionId: string, permissionIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/SaveByFunction`, {
      body: { FunctionId: functionId, PermissionIds: permissionIds },
    }),

  saveByPermission: (permissionId: string, functionIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/SaveByPermission`, {
      body: { PermissionId: permissionId, FunctionIds: functionIds },
    }),
};
