import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Config } from '@/constants/config';
import type { ApiResponse } from '@/models/api-response';
import { useAuthStore } from '@/store/auth-store';
import { useNetworkStore } from '@/store/network-store';
import { showWarning } from '@/utils/toast';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
type QueryValue = string | number | boolean | undefined | null;

export interface ApiRequestOptions {
  params?: object;
  body?: Record<string, any>;
  formData?: FormData;
  skipAuth?: boolean;
  skipSpinner?: boolean;
  showSpinner?: boolean;
}

const UNAUTHORIZED_CODES = new Set([401]);
const FORBIDDEN_CODES = new Set([403]);
let isHandlingUnauthorized = false;

async function getToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(Config.STORAGE_TOKEN_KEY);
  } catch {
    return null;
  }
}

function buildQueryString(params: object): string {
  const entries = Object.entries(params as Record<string, QueryValue>)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);

  return entries.length > 0 ? `?${entries.join('&')}` : '';
}

function buildApiErrorResponse<T>(code: number, message: string): ApiResponse<T> {
  return {
    IsError: true,
    Code: code,
    Message: message,
    Data: null,
    Count: 0,
  };
}

function normalizeMessage(message: string): string {
  return message
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd')
    .replace(/\u0110/g, 'D')
    .toLowerCase();
}

function isPermissionDeniedMessage(message: string): boolean {
  const normalized = normalizeMessage(message || '');
  return normalized.includes('khong co quyền') || normalized.includes('chua phan quyền');
}

function isAuthExpiredApiResponse(body: unknown): body is ApiResponse<unknown> {
  if (!body || typeof body !== 'object') {
    return false;
  }

  const response = body as ApiResponse<unknown>;
  if (response.IsError !== true) {
    return false;
  }

  return UNAUTHORIZED_CODES.has(Number(response.Code));
}

function isForbiddenApiResponse(body: unknown): body is ApiResponse<unknown> {
  if (!body || typeof body !== 'object') {
    return false;
  }

  const response = body as ApiResponse<unknown>;
  if (response.IsError !== true) {
    return false;
  }

  return FORBIDDEN_CODES.has(Number(response.Code))
    || isPermissionDeniedMessage(response.Message || '');
}

async function handleUnauthorized(message?: string): Promise<void> {
  if (isHandlingUnauthorized) {
    return;
  }

  isHandlingUnauthorized = true;

  const displayMessage = message?.trim() || 'Phien dang nhap da het han.';

  await useAuthStore.getState().logout();

  useNetworkStore.getState().resetRequests();
  showWarning(displayMessage, 'Canh bao');

  setTimeout(() => {
    router.replace('/auth/login');
  }, 0);

  setTimeout(() => {
    isHandlingUnauthorized = false;
  }, 500);
}

function handleForbidden(message?: string, silent = false): void {
  if (silent) {
    return;
  }

  const displayMessage = message?.trim() || 'Ban khong co quyen truy cap.';
  showWarning(displayMessage, 'Canh bao');
}

async function request<T = any>(
  method: HttpMethod,
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    params,
    body,
    formData,
    skipAuth = false,
    skipSpinner = true,
    showSpinner,
  } = options;

  const shouldShowSpinner = showSpinner ?? !skipSpinner;
  if (shouldShowSpinner) {
    useNetworkStore.getState().beginRequest();
  }

  const qs = params ? buildQueryString(params) : '';
  const url = `${Config.API_BASE_URL}/${path.replace(/^\//, '')}${qs}`;
  const headers: Record<string, string> = {};

  if (!skipAuth) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  if (!formData) {
    headers['Content-Type'] = 'application/json; charset=utf-8';
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), Config.REQUEST_TIMEOUT_MS);

  try {
    const init: RequestInit = {
      method,
      headers,
      signal: controller.signal,
    };

    if (formData) {
      init.body = formData;
    } else if (body) {
      init.body = JSON.stringify(body);
    }

    const response = await fetch(url, init);
    const text = await response.text();

    if (!text) {
      if (UNAUTHORIZED_CODES.has(response.status)) {
        await handleUnauthorized(response.statusText);
      } else if (FORBIDDEN_CODES.has(response.status)) {
        handleForbidden(response.statusText, skipSpinner);
      }

      return buildApiErrorResponse<T>(response.status, 'Phan hoi trong tu server.');
    }

    let json: ApiResponse<T>;

    try {
      json = JSON.parse(text) as ApiResponse<T>;
    } catch {
      if (UNAUTHORIZED_CODES.has(response.status)) {
        await handleUnauthorized(response.statusText);
      } else if (FORBIDDEN_CODES.has(response.status)) {
        handleForbidden(response.statusText, skipSpinner);
      }

      return buildApiErrorResponse<T>(response.status, 'Phản hồi không hợp lệ từ server.');
    }

    if (UNAUTHORIZED_CODES.has(response.status) || isAuthExpiredApiResponse(json)) {
      await handleUnauthorized(json.Message || response.statusText);
    } else if (FORBIDDEN_CODES.has(response.status) || isForbiddenApiResponse(json)) {
      handleForbidden(json.Message || response.statusText, skipSpinner);
    }

    return json;
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      return buildApiErrorResponse<T>(408, 'Request timeout. Vui lòng thử lại.');
    }

    return buildApiErrorResponse<T>(0, error?.message ?? 'Lỗi kết nối mạng.');
  } finally {
    clearTimeout(timeoutId);

    if (shouldShowSpinner) {
      useNetworkStore.getState().endRequest();
    }
  }
}

export const apiClient = {
  get: <T = any>(path: string, options?: Omit<ApiRequestOptions, 'body' | 'formData'>) =>
    request<T>('GET', path, options),

  post: <T = any>(path: string, options?: ApiRequestOptions) =>
    request<T>('POST', path, options),

  put: <T = any>(path: string, options?: ApiRequestOptions) =>
    request<T>('PUT', path, options),

  delete: <T = any>(path: string, options?: ApiRequestOptions) =>
    request<T>('DELETE', path, options),

  upload: <T = any>(
    path: string,
    form: FormData,
    params?: object,
    skipSpinner?: boolean
  ) => request<T>('POST', path, { formData: form, params, skipSpinner }),
};
