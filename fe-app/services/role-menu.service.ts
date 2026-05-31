import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysRoleMenu';

export const roleMenuService = {
  saveByRole: (roleId: string, menuIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/SaveByRole`, { body: { RoleId: roleId, MenuIds: menuIds } }),
};
