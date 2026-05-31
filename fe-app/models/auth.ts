/** Khớp với SysUserDto.cs + BaseDto.cs */
export interface UserInfo {
  Id: string;
  UserName: string;
  Email?: string;
  FullName?: string;
  AvatarUrl?: string;
  PhoneNumber?: string;
  IsLock?: boolean;
  IsActive?: boolean;
  IsAdmin?: boolean;
  Birthday?: string;
  Address?: string;
  /** JWT Bearer token — lưu vào AsyncStorage */
  IdToken?: string;
  SysUserRoles?: UserRole[];
  SysUserPermissions?: UserPermission[];
  CreatedAt?: string;
  UpdateAt?: string;
}

export interface UserRole {
  Id: string;
  RoleId?: string;
  UserId?: string;
}

export interface UserPermission {
  Id: string;
  PermissionId?: string;
  UserId?: string;
  Permission?: {
    Id?: string;
    Code?: string;
    Name?: string;
  };
}

/** Body gửi lên POST /api/auth/Login */
export interface LoginRequest {
  UserName: string;
  /** Mật khẩu đã được mã hoá AES-256 rồi encode base64 */
  Password: string;
}

/** Body gửi lên POST /api/auth/Register */
export interface RegisterRequest {
  UserName: string;
  Email?: string;
  /** AES-encrypted password */
  HashPassword: string;
  /** AES-encrypted confirm password */
  ConfirmHashPassword: string;
}

/** Body gửi lên POST /api/auth/ForgotPassword */
export interface ForgotPasswordRequest {
  Email: string;
}

/** Body gửi lên POST /api/auth/VerifyForgotPasswordOtp */
export interface VerifyOtpRequest {
  Email: string;
  OtpCode: string;
}

/** Body gửi lên POST /api/auth/ResetPasswordByOtp */
export interface ResetPasswordRequest {
  Email: string;
  ResetToken: string;
  /** AES-encrypted new password */
  NewHashPassword: string;
  /** AES-encrypted confirm password */
  ConfirmHashPassword: string;
}

export interface VerifyOtpResponse {
  ResetToken: string;
  ExpiredAt: string;
}
