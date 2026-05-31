import { apiClient } from './api-client';
import type { DashboardStats } from '@/models/dashboard';
import type { ApiResponse } from '@/models/api-response';

const PATH = 'api/dashboard';

export const dashboardService = {
  getDashboard: (): Promise<ApiResponse<DashboardStats>> =>
    apiClient.get<DashboardStats>(PATH),
};
