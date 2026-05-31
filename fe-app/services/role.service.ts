import { apiClient } from './api-client';
import type { SysRole } from '@/models/role';
import type { ApiResponse } from '@/models/api-response';

const ROLE_PATH = 'api/system/SysRole';

export const roleService = {
  getRoles: (q: { Filter?: string; Skip?: number; Take?: number } = {}): Promise<ApiResponse<SysRole[]>> =>
    apiClient.get<SysRole[]>(ROLE_PATH, { params: { ...q, Skip: q.Skip ?? 0, Take: q.Take ?? 50 } }),

  getRoleById: (id: string): Promise<ApiResponse<SysRole>> =>
    apiClient.get<SysRole>(`${ROLE_PATH}/${id}`),

  createRole: (body: Partial<SysRole>): Promise<ApiResponse<SysRole>> =>
    apiClient.post<SysRole>(ROLE_PATH, { body }),

  updateRole: (body: Partial<SysRole>): Promise<ApiResponse<SysRole>> =>
    apiClient.put<SysRole>(ROLE_PATH, { body }),

  deleteRole: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${ROLE_PATH}/${id}`),
};
