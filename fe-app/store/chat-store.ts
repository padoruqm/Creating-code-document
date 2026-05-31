import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config } from '@/constants/config';
import { generateUUID } from '@/utils/crypto';
import { chatSessionService } from '@/services/chat-session.service';
import { chatMessageService } from '@/services/chat-message.service';
import type { AiChatLimitData, ChatSession, ChatMessage, DocumentType } from '@/models/chat';

interface ChatState {
  // ─── Session list ─────────────────────────────────────────────────────────
  sessions: ChatSession[];
  sessionsLoading: boolean;

  // ─── Current session ──────────────────────────────────────────────────────
  currentSessionId: string | null;
  messages: ChatMessage[];
  messagesLoading: boolean;

  // ─── Sending ──────────────────────────────────────────────────────────────
  isSending: boolean;

  // ─── Guest key ────────────────────────────────────────────────────────────
  guestKey: string | null;

  // ─── Actions ──────────────────────────────────────────────────────────────
  initGuestKey: () => Promise<void>;

  loadSessions: (userId?: string) => Promise<void>;
  createSession: (userId?: string, title?: string) => Promise<ChatSession | null>;
  deleteSession: (sessionId: string) => Promise<boolean>;
  updateSessionTitle: (sessionId: string, title: string) => void;

  setCurrentSession: (sessionId: string | null) => void;
  loadMessages: (sessionId: string) => Promise<void>;

  /** Gửi file .py và nhận response AI */
  sendFile: (
    fileUri: string,
    fileName: string,
    docType: DocumentType,
    userId?: string
  ) => Promise<{ ok: boolean; message: string; code?: number; limitData?: AiChatLimitData | null }>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  sessionsLoading: false,
  currentSessionId: null,
  messages: [],
  messagesLoading: false,
  isSending: false,
  guestKey: null,

  // ─── Guest Key ───────────────────────────────────────────────────────────
  initGuestKey: async () => {
    let key = await AsyncStorage.getItem(Config.STORAGE_GUEST_KEY);
    if (!key) {
      key = generateUUID();
      await AsyncStorage.setItem(Config.STORAGE_GUEST_KEY, key);
    }
    set({ guestKey: key });
  },

  // ─── Sessions ────────────────────────────────────────────────────────────
  loadSessions: async (userId) => {
    set({ sessionsLoading: true });
    try {
      const { guestKey } = get();
      const res = await chatSessionService.getSessions({
        UserId: userId,
        GuestKey: userId ? undefined : (guestKey ?? undefined),
        Skip: 0,
        Take: 100,
      });
      if (!res.IsError && res.Data) {
        set({ sessions: res.Data });
      }
    } finally {
      set({ sessionsLoading: false });
    }
  },

  createSession: async (userId, title = 'New Chat') => {
    const { guestKey } = get();
    const res = await chatSessionService.addSession(
      title,
      userId,
      userId ? undefined : (guestKey ?? undefined)
    );
    if (!res.IsError && res.Data) {
      const newSession = res.Data;
      set((s) => ({ sessions: [newSession, ...s.sessions] }));
      return newSession;
    }
    return null;
  },

  deleteSession: async (sessionId) => {
    const { guestKey } = get();
    const res = await chatSessionService.deleteSession(sessionId, guestKey ?? undefined);
    if (!res.IsError) {
      set((s) => ({
        sessions: s.sessions.filter((s) => s.Id !== sessionId),
        currentSessionId: s.currentSessionId === sessionId ? null : s.currentSessionId,
        messages: s.currentSessionId === sessionId ? [] : s.messages,
      }));
      return true;
    }
    return false;
  },

  updateSessionTitle: (sessionId, title) => {
    set((s) => ({
      sessions: s.sessions.map((ss) =>
        ss.Id === sessionId ? { ...ss, Title: title } : ss
      ),
    }));
  },

  // ─── Messages ────────────────────────────────────────────────────────────
  setCurrentSession: (sessionId) => {
    set({ currentSessionId: sessionId, messages: [] });
  },

  loadMessages: async (sessionId) => {
    set({ messagesLoading: true });
    try {
      const { guestKey } = get();
      const res = await chatMessageService.getMessages({
        SessionId: sessionId,
        GuestKey: guestKey ?? undefined,
      });
      if (!res.IsError && res.Data) {
        set({ messages: res.Data });
      }
    } finally {
      set({ messagesLoading: false });
    }
  },

  // ─── Send File ───────────────────────────────────────────────────────────
  sendFile: async (fileUri, fileName, docType, userId) => {
    const { currentSessionId, guestKey } = get();
    if (!currentSessionId) {
      return { ok: false, message: 'Chưa có session. Vui lòng tạo cuộc trò chuyện mới.', code: 400 };
    }

    set({ isSending: true });
    try {
      const res = await chatMessageService.uploadFromUri(
        currentSessionId,
        fileUri,
        fileName,
        docType,
        guestKey ?? undefined
      );

      if (res.IsError || !res.Data) {
        return {
          ok: false,
          code: res.Code,
          message: res.Message || 'Có lỗi xảy ra khi xử lý file.',
          limitData: res.Code === 429 ? (res.Data as AiChatLimitData | null) : null,
        };
      }

      const { UserMessage, AssistantMessage, SessionTitle } = res.Data;

      // Append 2 messages vào list
      set((s) => ({
        messages: [...s.messages, UserMessage, AssistantMessage],
      }));

      // Cập nhật title session nếu BE sinh title mới
      if (SessionTitle) {
        get().updateSessionTitle(currentSessionId, SessionTitle);
      }

      return { ok: true, message: 'Tạo tài liệu thành công!', code: 200, limitData: null };
    } catch (err: any) {
      return {
        ok: false,
        code: 0,
        message: err?.message ?? 'Lỗi không xác định.',
        limitData: null,
      };
    } finally {
      set({ isSending: false });
    }
  },
}));
