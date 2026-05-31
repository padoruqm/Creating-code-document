import { apiClient } from './api-client';
import type {
  ChangePasswordRequest,
  SysUser,
  UserSearchQuery,
  SaveAccountRequest,
  SaveUserRequest,
} from '@/models/user';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/system/SysUser';

export const userService = {
  getUsers: (q: UserSearchQuery = {}): Promise<ApiResponse<SysUser[]>> =>
    apiClient.get<SysUser[]>(PATH, { params: { ...q, Skip: q.Skip ?? 0, Take: q.Take ?? 20 } }),

  getUserById: (id: string): Promise<ApiResponse<SysUser>> =>
    apiClient.get<SysUser>(`${PATH}/${id}`),

  getUserByToken: (token: string): Promise<ApiResponse<SysUser>> =>
    apiClient.post<SysUser>('GetUserByToken', { body: { token } }),

  getTreeSystem: (): Promise<ApiResponse<any[]>> =>
    apiClient.get<any[]>(`${PATH}/GetTreeSystem`),

  getUserRole: (id: string): Promise<ApiResponse<unknown>> =>
    apiClient.get<unknown>(`${PATH}/GetUserRole/${id}`),

  activateUser: (id: string): Promise<ApiResponse<null>> =>
    apiClient.get<null>(`${PATH}/Active/${id}`),

  saveUser: (body: SaveUserRequest): Promise<ApiResponse<SysUser>> =>
    apiClient.put<SysUser>(`${PATH}/Save`, { body }),

  saveMultipleUsers: (body: SaveUserRequest): Promise<ApiResponse<SysUser>> =>
    apiClient.put<SysUser>(`${PATH}/SaveMultiple`, { body }),

  saveAccount: (body: SaveAccountRequest): Promise<ApiResponse<SysUser>> =>
    apiClient.put<SysUser>(`${PATH}/SaveAccount`, { body }),

  changePassword: (body: ChangePasswordRequest): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/ChangePass`, { body }),

  forgotPassword: (userName: string, email: string): Promise<ApiResponse<null>> =>
    apiClient.post<null>(`${PATH}/ForgotPassword`, {
      body: { UserName: userName, Email: email },
      skipAuth: true,
    }),

  deleteUser: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(PATH, { body: { Id: id } }),

  resetPassword: (targetUserId: string): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/ResetPassword`, { body: { TargetUserId: targetUserId } }),

  lockUsers: (listIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/Lock`, { body: { ListIds: listIds } }),

  unlockUsers: (listIds: string[]): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/Unlock`, { body: { ListIds: listIds } }),

  uploadAvatar: (
    fileUri: string,
    fileName: string,
    mimeType: string = 'image/jpeg'
  ): Promise<ApiResponse<string>> => {
    const form = new FormData();
    (form as any).append('file', {
      uri: fileUri,
      name: fileName,
      type: mimeType,
    });
    return apiClient.upload<string>(`${PATH}/UploadAvatar`, form);
  },
};
