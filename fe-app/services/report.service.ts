import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';
import type { ExportReportFile, ReportDetail, ReportQuery, SaveReportRequest, SysReport } from '@/models/report';

const PATH = 'api/report/Report';

export const reportService = {
  getReports: (q: ReportQuery = {}): Promise<ApiResponse<SysReport[]>> =>
    apiClient.get<SysReport[]>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 50,
      },
    }),

  getReportById: (id: string): Promise<ApiResponse<SysReport>> =>
    apiClient.get<SysReport>(`${PATH}/${id}`),

  createReport: (body: SaveReportRequest): Promise<ApiResponse<SysReport>> =>
    apiClient.post<SysReport>(PATH, { body }),

  updateReport: (body: SaveReportRequest): Promise<ApiResponse<SysReport>> =>
    apiClient.put<SysReport>(PATH, { body }),

  deleteReport: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(PATH, { body: { Id: id } }),

  synthesize: (
    typeReport: number,
    period: number | null,
    year: number
  ): Promise<ApiResponse<ReportDetail[]>> =>
    apiClient.get<ReportDetail[]>(`${PATH}/Synthesize`, {
      params: {
        TypeReport: typeReport,
        Period: period ?? undefined,
        Year: year,
      },
    }),

  submitReports: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/Submit`, { body: { Ids: ids } }),

  cancelReports: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/Cancel`, { body: { Ids: ids } }),

  approveReports: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.put<null>(`${PATH}/Approve`, { body: { Ids: ids } }),

  exportExcelReports: (ids: string[]): Promise<ApiResponse<ExportReportFile[]>> =>
    apiClient.post<ExportReportFile[]>(`${PATH}/ExportExcel`, { body: { Ids: ids } }),
};
