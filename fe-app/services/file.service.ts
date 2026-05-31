import * as Linking from 'expo-linking';

import type { ApiResponse } from '@/models/api-response';
import { apiClient } from './api-client';

const PATH = 'api/system/File';

export interface FileTemplateQuery {
  Filter?: string;
  FullName?: string;
  Skip?: number;
  Take?: number;
}

function getDocExtension(fileName?: string | null): 'pdf' | 'docx' | 'md' | null {
  const name = (fileName || '').toLowerCase();
  if (name.endsWith('.pdf')) return 'pdf';
  if (name.endsWith('.docx')) return 'docx';
  if (name.endsWith('.md')) return 'md';
  return null;
}

function buildPreviewUrl(rawUrl: string, fileName?: string | null): string {
  const type = getDocExtension(fileName);
  if (type === 'docx') {
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(rawUrl)}`;
  }
  return rawUrl;
}

async function openExternalUrl(url: string): Promise<void> {
  await Linking.openURL(url);
}

export const fileService = {
  getDocExtension,
  buildPreviewUrl,
  openExternalUrl,

  getFileById: (id: string): Promise<ApiResponse<unknown>> =>
    apiClient.get<unknown>(`${PATH}/${id}`),

  uploadFile: (
    fileUri: string,
    fileName: string,
    mimeType: string = 'application/octet-stream'
  ): Promise<ApiResponse<unknown>> => {
    const form = new FormData();
    (form as any).append('file', {
      uri: fileUri,
      name: fileName,
      type: mimeType,
    });
    return apiClient.upload<unknown>(PATH, form);
  },

  getFileItems: (itemIds: string[]): Promise<ApiResponse<unknown>> =>
    apiClient.get<unknown>(`${PATH}/GetFileItem`, {
      params: { ItemIds: itemIds.join(',') },
    }),

  downloadFileById: (id: string): Promise<ApiResponse<unknown>> =>
    apiClient.get<unknown>(`${PATH}/DownloadFileById`, {
      params: { Id: id },
    }),

  getFileTemplates: (query: FileTemplateQuery = {}): Promise<ApiResponse<unknown>> =>
    apiClient.get<unknown>(`${PATH}/GetFileTemplate`, {
      params: {
        ...query,
        Skip: query.Skip ?? 0,
        Take: query.Take ?? 20,
      },
    }),

  downloadFileTemplate: (fullName: string): Promise<ApiResponse<unknown>> =>
    apiClient.get<unknown>(`${PATH}/DownloadFileTemplate`, {
      params: { FullName: fullName },
    }),

  updateFileTemplate: (body: unknown): Promise<ApiResponse<unknown>> =>
    apiClient.put<unknown>(`${PATH}/UpdateFileTemplate`, { body: body as Record<string, any> }),

  uploadFileTemplate: (
    fileUri: string,
    fileName: string,
    query: FileTemplateQuery = {},
    mimeType: string = 'application/octet-stream'
  ): Promise<ApiResponse<unknown>> => {
    const form = new FormData();
    (form as any).append('file', {
      uri: fileUri,
      name: fileName,
      type: mimeType,
    });
    return apiClient.upload<unknown>(`${PATH}/UploadFileTemplate`, form, query);
  },
};
