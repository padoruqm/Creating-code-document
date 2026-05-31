export interface ReportDetail {
  Id?: string;
  ReportId?: string;
  Indicator?: string;
  IndicatorName?: string;
  Value?: number;
  Unit?: string;
  Note?: string;
  OrderIndex?: number;
}

export interface SysReport {
  Id: string;
  Code?: string;
  Name?: string;
  TypeReport?: number | null;
  Period?: number | null;
  Year?: number | null;
  Status?: number | null;
  Note?: string;
  CreatedAt?: string;
  CreatedBy?: string;
  UpdateAt?: string;
  SubmittedAt?: string;
  SubmittedBy?: string;
  ReportDetails?: ReportDetail[];
  IsChecked?: boolean;
}

export interface ReportQuery {
  Filter?: string;
  TypeReport?: number | null;
  Period?: number | null;
  Year?: number | null;
  Status?: number | null;
  Skip?: number;
  Take?: number;
}

export interface SaveReportRequest {
  Id?: string;
  Code?: string;
  Name?: string;
  TypeReport?: number | null;
  Period?: number | null;
  Year?: number | null;
  Status?: number | null;
  Note?: string;
  ReportDetails?: ReportDetail[];
}

export type ExportReportFile = import('./export-file').ExportFile;
