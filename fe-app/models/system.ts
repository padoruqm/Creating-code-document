/** Khớp với SysMenuDto.cs */
export interface SysMenu {
  Id: string;
  Code?: string;
  Name?: string;
  Description?: string;
  Route?: string;
  Icon?: string;
  Api?: string;
  Module?: number;
  Order?: number;
  IsParent?: boolean;
  IsShow?: boolean;
  IsCheck?: boolean;
  IsPermit?: boolean;
  IsExternal?: boolean;
  ParentId?: string;
  IsActive?: boolean;
  IsChecked?: boolean;
  InverseParent?: SysMenu[];
  CreatedAt: string;
  UpdateAt?: string;
}

/** Khớp với SysParamDto.cs */
export interface SysParam {
  Id: string;
  Code?: string;
  Name?: string;
  Value?: string;
  Description?: string;
  IsChecked?: boolean;
  CreatedAt: string;
}

/** Khớp với ActionLogDto.cs */
export interface ActionLog {
  Id: string;
  Action?: string;
  UserName?: string;
  Message?: string;
  UserId?: string;
  CreatedAt: string;
  IsChecked?: boolean;
}

/** Khớp với ErrorLogDto.cs */
export interface ErrorLog {
  Id: string;
  Action?: string;
  Message?: string;
  InnerException?: string;
  CreatedAt: string;
}

/** Khớp với SysFeedbackDto.cs */
export interface SysFeedback {
  Id: string;
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  Title?: string;
  Content?: string;
  Star?: number;
  UserId?: string;
  IsAnonymous?: boolean;
  IsRecommend?: boolean;
  CreatedAt: string;
}

export interface SystemQuery {
  Filter?: string;
  FromDate?: string | null;
  ToDate?: string | null;
  Skip?: number;
  Take?: number;
}
