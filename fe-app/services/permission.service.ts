import { apiClient } from './api-client';
import type { PermissionQuery, SysPermission } from '@/models/permission';
import type { ApiResponse } from '@/models/api-response';

const PERM_PATH = 'api/system/SysPermission';

export const permissionService = {
  getPermissions: (q: PermissionQuery = {}): Promise<ApiResponse<SysPermission[]>> =>
    apiClient.get<SysPermission[]>(PERM_PATH, { params: { ...q, Skip: q.Skip ?? 0, Take: q.Take ?? 50 } }),

  getPermissionById: (id: string): Promise<ApiResponse<SysPermission>> =>
    apiClient.get<SysPermission>(`${PERM_PATH}/${id}`),

  createPermission: (body: Partial<SysPermission>): Promise<ApiResponse<SysPermission>> =>
    apiClient.post<SysPermission>(PERM_PATH, { body }),

  updatePermission: (body: Partial<SysPermission>): Promise<ApiResponse<SysPermission>> =>
    apiClient.put<SysPermission>(PERM_PATH, { body }),

  deletePermission: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PERM_PATH}/${id}`),
};
