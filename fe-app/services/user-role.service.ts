import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysUserRole';

export const userRoleService = {
  saveByRole: (roleId: string, userIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/SaveByRole`, { body: { RoleId: roleId, UserIds: userIds } }),
};
