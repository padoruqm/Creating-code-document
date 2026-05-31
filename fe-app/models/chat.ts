/** Khớp với AiChatSessionDto.cs + BaseDto.cs */
export interface ChatSession {
  Id: string;
  UserId?: string;
  GuestKey?: string;
  Title: string;
  AiChatMessages?: ChatMessage[];
  CreatedAt: string;
  UpdateAt?: string;
}

/** Khớp với AiChatMessageDto.cs + BaseDto.cs */
export interface ChatMessage {
  Id: string;
  SessionId: string;
  /** 'user' | 'assistant' */
  Role: 'user' | 'assistant';
  Content?: string;
  FileName?: string;
  /** Supabase public URL */
  FilePath?: string;
  PromptTokens?: number;
  CompletionTokens?: number;
  TotalTokens?: number;
  CreatedAt: string;
}

export interface AiChatLimitData {
  LimitType?: string;
  Limit?: number;
  Used?: number | null;
  Remaining?: number | null;
  WindowHours?: number;
  RetryAfterSeconds?: number;
  RetryAtUtc?: string;
  RequiresLogin?: boolean;
  MaxFileSizeMb?: number;
  ActualFileSizeBytes?: number;
}

/** DocumentType enum khớp với BE (Markdown=0, Word=1, Pdf=2) */
export enum DocumentType {
  Markdown = 0,
  Word = 1,
  Pdf = 2,
}

/** Đuôi file / type helper */
export type DocFileType = 'pdf' | 'docx' | 'md' | null;

/** Response Data của POST /api/ai/Chat/Message/Upload */
export interface UploadDocumentResult {
  UserMessage: ChatMessage;
  AssistantMessage: ChatMessage;
  /** Title mới được sinh tự động — null nếu session đã có title */
  SessionTitle?: string | null;
}

/** Tham số query GET /api/ai/Chat/Session */
export interface SessionQuery {
  UserId?: string;
  GuestKey?: string;
  Skip?: number;
  Take?: number;
}

/** Tham số query GET /api/ai/Chat/Message */
export interface MessageQuery {
  SessionId: string;
  GuestKey?: string;
  Skip?: number;
  Take?: number;
}
