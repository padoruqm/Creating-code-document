/** Khớp với SysPermissionDto.cs */
export interface SysPermission {
  Id: string;
  Code?: string;
  Name?: string;
  Description?: string;
  IsActive?: boolean;
  IsChecked?: boolean;
  CreatedAt: string;
}

/** Khớp với SysRoleDto.cs */
export interface SysRole {
  Id: string;
  Code?: string;
  Name?: string;
  Description?: string;
  IsActive?: boolean;
  IsChecked?: boolean;
  CreatedAt: string;
  SysUserRoles?: { Id: string; UserId?: string }[];
}

export interface PermissionQuery {
  Filter?: string;
  FunctionId?: string;
  Skip?: number;
  Take?: number;
}

export interface RoleQuery {
  Filter?: string;
  Skip?: number;
  Take?: number;
}
