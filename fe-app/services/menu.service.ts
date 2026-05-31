import { apiClient } from './api-client';
import type { SysMenu } from '@/models/system';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysMenu';

type MenuQuery = {
  Filter?: string;
  Module?: number;
  ParentId?: string;
  IsParent?: boolean;
  Skip?: number;
  Take?: number;
};

export const menuService = {
  getMenus: (query: MenuQuery | string = {}): Promise<ApiResponse<SysMenu[]>> => {
    const q = typeof query === 'string' ? { Filter: query } : query;
    return apiClient.get<SysMenu[]>(PATH, {
      params: {
        Filter: q.Filter,
        Module: q.Module,
        ParentId: q.ParentId,
        IsParent: q.IsParent,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 200,
      },
    });
  },

  getMenuById: (id: string): Promise<ApiResponse<SysMenu>> =>
    apiClient.get<SysMenu>(`${PATH}/${id}`),

  getMenu: (moduleId: string): Promise<ApiResponse<SysMenu[]>> =>
    apiClient.get<SysMenu[]>(`${PATH}/GetMenu`, { params: { ModuleId: moduleId } }),

  getMenuTree: (roleId?: string): Promise<ApiResponse<SysMenu[]>> =>
    apiClient.get<SysMenu[]>(`${PATH}/GetMenuTree`, { params: { RoleId: roleId, Skip: 0, Take: 200 } }),

  getMenusByRole: (options?: { skipSpinner?: boolean }): Promise<ApiResponse<SysMenu[]>> =>
    apiClient.get<SysMenu[]>(`${PATH}/GetMenuByRole`, {
      params: { Skip: 0, Take: 200 },
      skipSpinner: options?.skipSpinner,
    }),

  getPermission: (id: string): Promise<ApiResponse<unknown>> =>
    apiClient.get<unknown>(`${PATH}/GetPermission/${id}`),

  createMenu: (body: Partial<SysMenu>): Promise<ApiResponse<SysMenu>> =>
    apiClient.post<SysMenu>(PATH, { body }),

  updateMenu: (body: Partial<SysMenu>): Promise<ApiResponse<SysMenu>> =>
    apiClient.put<SysMenu>(PATH, { body }),

  deleteMultipleMenus: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  deleteMenu: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
