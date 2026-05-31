/** Khớp với SysUser.cs + SysUserDto.cs */
export interface SysUser {
  Id: string;
  UserName: string;
  Email?: string;
  PhoneNumber?: string;
  FullName?: string;
  AvatarUrl?: string;
  IsLock: boolean;
  IsActive: boolean;
  IsAdmin: boolean;
  Birthday?: string;
  SexId?: boolean;
  Address?: string;
  IsChecked?: boolean;
  CreatedAt: string;
  UpdateAt?: string;
  SysUserRoles?: { Id: string; RoleId?: string }[];
  SysUserPermissions?: { Id: string; PermissionId?: string }[];
}

export interface UserSearchQuery {
  Filter?: string;
  IsActive?: boolean;
  IsAdmin?: boolean;
  IsLock?: boolean;
  RoleId?: string;
  PermissionId?: string;
  Skip?: number;
  Take?: number;
}

export interface SaveUserRequest {
  Id?: string;
  UserName: string;
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  Address?: string;
  IsLock?: boolean;
  IsActive?: boolean;
  IsAdmin?: boolean;
  PasswordBasedOn?: number;
  NewPassword?: string;
  ConfirmPassword?: string;
}

export interface SaveAccountRequest {
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  AvatarUrl?: string;
  Birthday?: string;
  SexId?: boolean;
  Address?: string;
}

export interface ChangePasswordRequest {
  OldHashPassword: string;
  NewHashPassword: string;
  ConfirmHashPassword: string;
}
