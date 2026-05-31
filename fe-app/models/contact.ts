export interface SysContact {
  Id: string;
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  Topic?: number;
  Content?: string;
  CreatedAt: string;
  IsChecked?: boolean;
}

export interface ContactQuery {
  Filter?: string;
  FullName?: string;
  Email?: string;
  Topic?: number;
  Skip?: number;
  Take?: number;
}

export interface SaveContactRequest {
  FullName?: string;
  Email?: string;
  PhoneNumber?: string;
  Topic?: number;
  Content?: string;
}
