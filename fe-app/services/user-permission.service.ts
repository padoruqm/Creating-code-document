import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysUserPermission';

export const userPermissionService = {
  saveByPermission: (permissionId: string, userIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/SaveByPermission`, {
      body: { PermissionId: permissionId, UserIds: userIds },
    }),
};
