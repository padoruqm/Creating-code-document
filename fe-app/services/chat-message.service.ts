import { apiClient } from './api-client';
import { Platform } from 'react-native';
import type { ChatMessage, MessageQuery, UploadDocumentResult, DocumentType } from '@/models/chat';
import type { ApiResponse } from '@/models/api-response';

const MESSAGE_PATH    = 'api/ai/Chat/Message';
const UPLOAD_PATH     = 'api/ai/Chat/Message/Upload';

export const chatMessageService = {
  /**
   * Lấy tất cả messages của một session.
   */
  async getMessages(query: MessageQuery): Promise<ApiResponse<ChatMessage[]>> {
    return apiClient.get<ChatMessage[]>(MESSAGE_PATH, {
      params: {
        SessionId: query.SessionId,
        GuestKey: query.GuestKey,
        Skip: query.Skip ?? 0,
        Take: query.Take ?? 9999,
      },
    });
  },

  /**
   * Upload file .py và sinh tài liệu.
   *
   * @param sessionId  - UUID của session hiện tại
   * @param fileUri    - URI local của file .py (từ expo-document-picker)
   * @param fileName   - Tên file (ví dụ: "main.py")
   * @param fileBytes  - Nội dung file dạng Blob / File
   * @param docType    - DocumentType: Markdown=0, Word=1, Pdf=2
   *
   * Response Data: { UserMessage, AssistantMessage, SessionTitle }
   */
  async uploadAndGenerate(
    sessionId: string,
    fileName: string,
    fileBlob: Blob,
    docType: DocumentType,
    guestKey?: string
  ): Promise<ApiResponse<UploadDocumentResult>> {
    const form = new FormData();
    form.append('file', {
      uri: (fileBlob as any).uri ?? fileBlob,
      name: fileName,
      type: 'text/x-python',
    } as any);

    return apiClient.upload<UploadDocumentResult>(UPLOAD_PATH, form, {
      sessionId,
      documentType: docType,
      guestKey,
      showSpinner: true,
    });
  },

  /**
   * Upload trực tiếp từ file URI (expo-document-picker result).
   */
  async uploadFromUri(
    sessionId: string,
    fileUri: string,
    fileName: string,
    docType: DocumentType,
    guestKey?: string
  ): Promise<ApiResponse<UploadDocumentResult>> {
    try {
      const form = new FormData();

      if (Platform.OS === 'web') {
        const response = await fetch(fileUri);
        const fileBlob = await response.blob();
        form.append('file', new File([fileBlob], fileName, { type: 'text/x-python' }));
      } else {
        form.append('file', {
          uri: fileUri,
          name: fileName,
          type: 'text/x-python',
        } as any);
      }

      return apiClient.upload<UploadDocumentResult>(UPLOAD_PATH, form, {
        sessionId,
        documentType: docType,
        guestKey,
        showSpinner: true,
      });
    } catch (error) {
      return {
        IsError: true,
        Code: 0,
        Message: `Upload error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        Data: null,
        Count: 0,
      };
    }
  },
};
