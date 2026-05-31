import { apiClient } from './api-client';
import type { ApiResponse } from '@/models/api-response';
import type { ContactQuery, SaveContactRequest, SysContact } from '@/models/contact';

const PATH = 'api/system/SysContact';

export const contactService = {
  getContacts: (q: ContactQuery = {}): Promise<ApiResponse<SysContact[]>> =>
    apiClient.get<SysContact[]>(PATH, {
      params: {
        ...q,
        Skip: q.Skip ?? 0,
        Take: q.Take ?? 50,
      },
    }),

  getContactById: (id: string): Promise<ApiResponse<SysContact>> =>
    apiClient.get<SysContact>(`${PATH}/${id}`),

  createContact: (body: SaveContactRequest): Promise<ApiResponse<string>> =>
    apiClient.post<string>(PATH, { body }),

  deleteMultipleContacts: (ids: string[]): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/DeleteMultiple`, { body: { Ids: ids } }),

  deleteContact: (id: string): Promise<ApiResponse<null>> =>
    apiClient.delete<null>(`${PATH}/${id}`),
};
