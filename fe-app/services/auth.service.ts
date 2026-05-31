import { apiClient } from './api-client';
import { Config } from '@/constants/config';
import { encryptPassword } from '@/utils/crypto';
import type {
  LoginRequest,
  RegisterRequest,
  ForgotPasswordRequest,
  VerifyOtpRequest,
  ResetPasswordRequest,
  VerifyOtpResponse,
  UserInfo,
} from '@/models/auth';
import type { ApiResponse } from '@/models/api-response';

const AUTH_PATH = 'api/auth';
const SSO_LOGIN_PATH = `${AUTH_PATH}/sso/login`;
const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64Bytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const bytes: number[] = [];

  for (let i = 0; i < padded.length; i += 4) {
    const chars = padded.slice(i, i + 4);
    const indexes = chars.split('').map((char) => (char === '=' ? -1 : BASE64_ALPHABET.indexOf(char)));

    if (indexes.slice(0, 2).some((index) => index < 0)) {
      throw new Error('SSO data is not valid base64.');
    }

    const [a, b, c, d] = indexes;
    const byte1 = (a << 2) | (b >> 4);
    bytes.push(byte1);

    if (c >= 0) {
      const byte2 = ((b & 15) << 4) | (c >> 2);
      bytes.push(byte2);
    }

    if (d >= 0 && c >= 0) {
      const byte3 = ((c & 3) << 6) | d;
      bytes.push(byte3);
    }
  }

  return new Uint8Array(bytes);
}

function decodeBase64Utf8(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');

  if (typeof globalThis.atob === 'function') {
    const binary = globalThis.atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  return new TextDecoder().decode(decodeBase64Bytes(padded));
}

export const authService = {
  /**
   * Đăng nhập — password được mã hoá AES trước khi gửi.
   * Response Data: SysUserDto (có IdToken là JWT)
   */
  async login(userName: string, password: string): Promise<ApiResponse<UserInfo>> {
    const body: LoginRequest = {
      UserName: userName,
      Password: encryptPassword(password),
    };
    return apiClient.post<UserInfo>(`${AUTH_PATH}/Login`, { body, skipAuth: true });
  },

  /**
   * Đăng ký tài khoản.
   * Cả HashPassword và ConfirmHashPassword đều phải AES-encrypt.
   */
  async register(
    userName: string,
    email: string,
    password: string,
    confirmPassword: string
  ): Promise<ApiResponse<null>> {
    const body: RegisterRequest = {
      UserName: userName,
      Email: email,
      HashPassword: encryptPassword(password),
      ConfirmHashPassword: encryptPassword(confirmPassword),
    };
    return apiClient.post<null>(`${AUTH_PATH}/Register`, { body, skipAuth: true });
  },

  /**
   * Quên mật khẩu — gửi OTP về email.
   */
  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    const body: ForgotPasswordRequest = { Email: email };
    return apiClient.post<null>(`${AUTH_PATH}/ForgotPassword`, { body, skipAuth: true });
  },

  /**
   * Xác thực OTP từ email.
   */
  async verifyOtp(email: string, otpCode: string): Promise<ApiResponse<VerifyOtpResponse>> {
    const body: VerifyOtpRequest = { Email: email, OtpCode: otpCode };
    return apiClient.post<VerifyOtpResponse>(`${AUTH_PATH}/VerifyForgotPasswordOtp`, { body, skipAuth: true });
  },

  /**
   * Đặt lại mật khẩu sau khi OTP hợp lệ.
   * newPassword phải AES-encrypt.
   */
  async resetPassword(
    email: string,
    resetToken: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<ApiResponse<null>> {
    const body: ResetPasswordRequest = {
      Email: email,
      ResetToken: resetToken,
      NewHashPassword: encryptPassword(newPassword),
      ConfirmHashPassword: encryptPassword(confirmPassword),
    };
    return apiClient.post<null>(`${AUTH_PATH}/ResetPasswordByOtp`, { body, skipAuth: true });
  },

  getSsoLoginUrl(): string {
    return `${Config.API_BASE_URL.replace(/\/+$/, '')}/${SSO_LOGIN_PATH}`;
  },

  parseSsoPayload(data: string): UserInfo {
    const decoded = decodeBase64Utf8(decodeURIComponent(data));
    const user = JSON.parse(decoded) as UserInfo;

    if (!user?.IdToken) {
      throw new Error('SSO payload does not contain a token.');
    }

    return user;
  },
};
