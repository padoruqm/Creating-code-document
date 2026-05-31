export interface SysOperation {
  Id: string;
  Code?: string;
  Name?: string;
  Description?: string;
  Method?: string;
  Api?: string;
  Type?: number;
  IsActive?: boolean;
  IsChecked?: boolean;
  SiteId?: string;
  SitePath?: string;
  CreatedAt: string;
}

export interface OperationQuery {
  Filter?: string;
  Code?: string;
  Name?: string;
  Api?: string;
  Description?: string;
  Type?: number;
  FunctionId?: string;
  Skip?: number;
  Take?: number;
}
