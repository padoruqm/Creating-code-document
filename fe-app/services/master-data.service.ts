import { apiClient } from './api-client';
import type { ExportFile } from '@/models/export-file';
import type { ApiResponse } from '@/models/api-response';
import type { MasterDataQuery, SysMasterData } from '@/models/master-data';

const PATH = 'api/system/SysMasterData';

export const masterDataService = {
  getMasterData: (q: MasterDataQuery = {}): Promise<ApiResponse<SysMasterData[]>> =>
    apiClient.get<SysMasterData[]>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 100,
      },
    }),

  getMasterDataById: (id: string): Promise<ApiResponse<SysMasterData>> =>
    apiClient.get<SysMasterData>(`${PATH}/${id}`),

  getMasterDataByCode: (code: string): Promise<ApiResponse<SysMasterData>> =>
    apiClient.get<SysMasterData>(`${PATH}/GetByCode/${encodeURIComponent(code)}`),

  createMasterData: (body: Partial<SysMasterData>): Promise<ApiResponse<SysMasterData>> =>
    apiClient.post<SysMasterData>(PATH, { body }),

  updateMasterData: (body: Partial<SysMasterData>): Promise<ApiResponse<SysMasterData>> =>
    apiClient.put<SysMasterData>(PATH, { body }),

  deleteMultipleMasterData: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  exportExcel: (q: MasterDataQuery = {}): Promise<ApiResponse<ExportFile[]>> =>
    apiClient.get<ExportFile[]>(`${PATH}/ExportExcel`, { params: { ...q } }),

  deleteMasterData: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
