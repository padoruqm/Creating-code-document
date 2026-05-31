import { apiClient } from './api-client';
import type { ExportFile } from '@/models/export-file';
import type { ActionLog, ErrorLog, SysFeedback, SystemQuery } from '@/models/system';
import type { ApiResponse } from '@/models/api-response';

const ACTION_LOG_PATH = 'api/system/ActionLog';
const ERROR_LOG_PATH  = 'api/system/ErrorLog';
const FEEDBACK_PATH   = 'api/system/SysFeedback';

export const logService = {
  getActionLogs: (q: SystemQuery = {}): Promise<ApiResponse<ActionLog[]>> =>
    apiClient.get<ActionLog[]>(ACTION_LOG_PATH, { params: { ...q, Skip: q.Skip ?? 0, Take: q.Take ?? 20 } }),

  getErrorLogs: (q: SystemQuery = {}): Promise<ApiResponse<ErrorLog[]>> =>
    apiClient.get<ErrorLog[]>(ERROR_LOG_PATH, { params: { ...q, Skip: q.Skip ?? 0, Take: q.Take ?? 20 } }),

  getFeedbacks: (q: SystemQuery = {}): Promise<ApiResponse<SysFeedback[]>> =>
    apiClient.get<SysFeedback[]>(FEEDBACK_PATH, { params: { ...q, Skip: q.Skip ?? 0, Take: q.Take ?? 20 } }),

  exportActionLogs: (q: SystemQuery = {}): Promise<ApiResponse<ExportFile[]>> =>
    apiClient.get<ExportFile[]>(`${ACTION_LOG_PATH}/ExportExcel`, { params: { ...q } }),

  deleteFeedback: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${FEEDBACK_PATH}/${id}`),
};
