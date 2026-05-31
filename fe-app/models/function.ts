export interface SysFunction {
  Id: string;
  Code?: string;
  Name?: string;
  Description?: string;
  IsActive?: boolean;
  IsChecked?: boolean;
  SiteId?: string;
  SitePath?: string;
  CreatedAt: string;
}

export interface FunctionQuery {
  Filter?: string;
  Code?: string;
  Name?: string;
  Description?: string;
  PermissionId?: string;
  Skip?: number;
  Take?: number;
}
