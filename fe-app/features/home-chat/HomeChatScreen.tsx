import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { ChatBubble, TypingIndicator } from '@/components/chat/ChatBubble';
import { FilePickerCard } from '@/components/document/FilePickerCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { AiChatLimitData, DocumentType } from '@/models/chat';
import { useAuthStore } from '@/store/auth-store';
import { useChatStore } from '@/store/chat-store';

type LimitNotice = AiChatLimitData & {
  message: string;
};

export default function HomeChatScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const flatRef = useRef<FlatList>(null);
  const { user, isLoggedIn } = useAuthStore();
  const {
    sessions,
    sessionsLoading,
    messages,
    messagesLoading,
    isSending,
    loadSessions,
    createSession,
    setCurrentSession,
    loadMessages,
    sendFile,
  } = useChatStore();
  const { sessionId } = useLocalSearchParams<{ sessionId?: string }>();
  const [limitNotice, setLimitNotice] = useState<LimitNotice | null>(null);

  const activeSessionId = typeof sessionId === 'string' ? sessionId : null;
  const activeSession = useMemo(
    () => sessions.find((item) => item.Id === activeSessionId) ?? null,
    [activeSessionId, sessions]
  );

  useEffect(() => {
    loadSessions(user?.Id);
  }, [loadSessions, user?.Id]);

  useEffect(() => {
    if (!activeSessionId) {
      setCurrentSession(null);
      setLimitNotice(null);
      return;
    }

    setCurrentSession(activeSessionId);
    loadMessages(activeSessionId);
    setLimitNotice(null);
  }, [activeSessionId, loadMessages, setCurrentSession]);

  useEffect(() => {
    if ((messages.length > 0 || isSending) && activeSessionId) {
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [activeSessionId, isSending, messages.length]);

  const handleNewChat = async () => {
    const session = await createSession(user?.Id);
    if (!session) {
      Alert.alert('Lỗi', 'Không thể tạo cuộc trò chuyện mới');
      return;
    }

    router.replace({
      pathname: '/home-chat',
      params: { sessionId: session.Id },
    });
  };

  const handleSelectSession = (id: string) => {
    router.replace({
      pathname: '/home-chat',
      params: { sessionId: id },
    });
  };

  const handleSend = async (fileUri: string, fileName: string, docType: DocumentType) => {
    const res = await sendFile(fileUri, fileName, docType, user?.Id);
    if (!res.ok) {
      if (res.code === 429) {
        setLimitNotice({
          ...(res.limitData ?? {}),
          message: res.message,
        });
        return;
      }

      Alert.alert('Lỗi', res.message);
      return;
    }

    setLimitNotice(null);
    await loadSessions(user?.Id);
  };

  const formatRetryAt = (retryAtUtc?: string) => {
    if (!retryAtUtc) {
      return null;
    }

    const retryAt = new Date(retryAtUtc);
    if (Number.isNaN(retryAt.getTime())) {
      return null;
    }

    return retryAt.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    });
  };

  const getLimitTypeLabel = (limitType?: string) => {
    switch (limitType) {
      case 'upload':
        return 'upload file';
      case 'token':
        return 'token AI';
      case 'file_size':
        return 'dung luong file';
      default:
        return 'sủ dụng';
    }
  };

  const retryAtText = formatRetryAt(limitNotice?.RetryAtUtc);
  const limitMeta = limitNotice
    ? [
        retryAtText ? `Mở lại lúc ${retryAtText}` : null,
        limitNotice.Limit ? `Giới hạn ${getLimitTypeLabel(limitNotice.LimitType)}: ${limitNotice.Limit}` : null,
        limitNotice.Used != null && limitNotice.LimitType === 'token'
          ? `Da dung ${limitNotice.Used} token`
          : null,
        limitNotice.MaxFileSizeMb ? `Tỗi đa ${limitNotice.MaxFileSizeMb} MB` : null,
      ]
        .filter(Boolean)
        .join(' | ')
    : null;

  const renderHeader = () => (
    <>
      <View style={[styles.heroCard, { backgroundColor: C.card, borderColor: C.border }]}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, { backgroundColor: C.primary + '20' }]}>
            <Ionicons name="sparkles-outline" size={22} color={C.primary} />
          </View>
          <View style={styles.heroBody}>
            <Text style={[styles.heroTitle, { color: C.text }]}>AI Documentation Generator</Text>
            <Text style={[styles.heroSubtitle, { color: C.textMuted }]}>
              Tải file Python, chọn định dạng đầu ra và để AI tạo tài liệu.
            </Text>
          </View>
        </View>

        <View style={styles.heroMetaRow}>
          <View style={[styles.heroBadge, { backgroundColor: isLoggedIn ? C.success + '18' : C.textMuted + '18' }]}>
            <Ionicons
              name={isLoggedIn ? 'person-outline' : 'person-circle-outline'}
              size={14}
              color={isLoggedIn ? C.success : C.textMuted}
            />
            <Text style={[styles.heroBadgeText, { color: isLoggedIn ? C.success : C.textMuted }]}>
              {isLoggedIn ? user?.FullName || user?.UserName || 'Tài khoản' : 'Khách'}
            </Text>
          </View>

          {!isLoggedIn ? (
            <TouchableOpacity activeOpacity={0.82} onPress={() => router.push('/auth/login')}>
              <Text style={[styles.loginLink, { color: C.primary }]}>Đăng nhập để lưu lịch sử lâu hơn</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={[styles.sessionCard, { backgroundColor: C.card, borderColor: C.border }]}>
        <View style={styles.sessionCardHead}>
          <View>
            <Text style={[styles.sectionTitle, { color: C.text }]}>Cuộc trò chuyện</Text>
            <Text style={[styles.sectionHint, { color: C.textMuted }]}>
              {sessions.length > 0
                ? `${sessions.length} phiên đang có`
                : 'Tạo session mới để bắt đầu sinh tài liệu'}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={handleNewChat}
            style={[styles.newChatBtn, { backgroundColor: C.primary }]}
          >
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={styles.newChatBtnText}>New Chat</Text>
          </TouchableOpacity>
        </View>

        {sessionsLoading ? (
          <LoadingView message="Đang tải danh sách session..." />
        ) : sessions.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sessionStrip}>
            {sessions.map((item) => {
              const active = item.Id === activeSessionId;
              return (
                <TouchableOpacity
                  key={item.Id}
                  activeOpacity={0.82}
                  onPress={() => handleSelectSession(item.Id)}
                  style={[
                    styles.sessionPill,
                    {
                      backgroundColor: active ? C.primary + '18' : C.surface,
                      borderColor: active ? C.primary : C.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={active ? 'chatbubble-ellipses' : 'chatbubble-outline'}
                    size={15}
                    color={active ? C.primary : C.textMuted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.sessionTitle, { color: active ? C.primary : C.text }]} numberOfLines={1}>
                      {item.Title}
                    </Text>
                    <Text style={[styles.sessionDate, { color: C.textMuted }]} numberOfLines={1}>
                      {new Date(item.UpdateAt || item.CreatedAt).toLocaleDateString('vi-VN')}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      {activeSession ? (
        <View style={[styles.activeCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.activeEyebrow, { color: C.textMuted }]}>Đang làm việc trong</Text>
          <Text style={[styles.activeTitle, { color: C.text }]} numberOfLines={1}>
            {activeSession.Title}
          </Text>
          <Text style={[styles.activeHint, { color: C.textMuted }]}>
            Chọn file .py và tạo tài liệu PDF, Word hoặc Markdown ngay trong màn này.
          </Text>
        </View>
      ) : null}
    </>
  );

  if (activeSessionId && messagesLoading) {
    return (
      <AppScreen noSafeArea>
        <AppHeader
          title="Home Chat"
          rightNode={
            <TouchableOpacity onPress={handleNewChat} style={{ padding: 4 }}>
              <Ionicons name="add-circle-outline" size={24} color={C.primary} />
            </TouchableOpacity>
          }
        />
        <LoadingView message="Đang tải nội dung cuộc trò chuyện..." />
      </AppScreen>
    );
  }

  return (
    <AppScreen noSafeArea>
      <AppHeader
        title="Home Chat"
        rightNode={
          <TouchableOpacity onPress={handleNewChat} style={{ padding: 4 }}>
            <Ionicons name="add-circle-outline" size={24} color={C.primary} />
          </TouchableOpacity>
        }
      />

      <FlatList
        ref={flatRef}
        data={activeSessionId ? messages : []}
        keyExtractor={(item) => item.Id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <EmptyState
            icon={activeSessionId ? 'document-text-outline' : 'chatbubbles-outline'}
            title={activeSessionId ? 'Chưa có tin nhắn nào' : 'Chọn cuộc trò chuyện tạo phiên mới'}
            subtitle={
              activeSessionId
                ? 'Tải file .py ở khung bên dưới để AI phân tích và sinh tài liệu'
                : 'Màn hình này đóng vai trò khung chat chính'
            }
            actionLabel={activeSessionId ? undefined : 'Tạo cuộc trò chuyện'}
            onAction={activeSessionId ? undefined : handleNewChat}
          />
        }
        ListFooterComponent={activeSessionId && isSending ? <TypingIndicator /> : <View style={{ height: Spacing.xl }} />}
        onContentSizeChange={() => {
          if (activeSessionId) {
            flatRef.current?.scrollToEnd({ animated: true });
          }
        }}
      />

      {activeSessionId ? (
        <View style={styles.composerWrap}>
          {limitNotice ? (
            <View style={[styles.limitCard, { backgroundColor: C.card, borderColor: C.warning + '55' }]}>
              <View style={styles.limitCardHead}>
                <View style={[styles.limitIcon, { backgroundColor: C.warning + '20' }]}>
                  <Ionicons name="time-outline" size={18} color={C.warning} />
                </View>
                <View style={styles.limitBody}>
                  <Text style={[styles.limitTitle, { color: C.text }]}>{limitNotice.message}</Text>
                  {limitMeta ? (
                    <Text style={[styles.limitMeta, { color: C.textMuted }]}>{limitMeta}</Text>
                  ) : null}
                </View>
              </View>

              {limitNotice.RequiresLogin && !isLoggedIn ? (
                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => router.push('/auth/login')}
                  style={[styles.limitAction, { backgroundColor: C.primary }]}
                >
                  <Text style={styles.limitActionText}>Đăng nhập để dùng thêm</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          <FilePickerCard onSend={handleSend} isSending={isSending} />
        </View>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: Spacing.md,
    gap: Spacing.md,
    flexGrow: 1,
  },
  heroCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBody: {
    flex: 1,
    gap: 4,
  },
  heroTitle: {
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  heroSubtitle: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  heroBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  loginLink: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  sessionCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  sessionCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  sectionHint: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.full,
  },
  newChatBtnText: {
    color: '#fff',
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  sessionStrip: {
    gap: 10,
    paddingRight: 4,
  },
  sessionPill: {
    width: 180,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sessionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  sessionDate: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  activeCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: 4,
    marginBottom: Spacing.sm,
  },
  activeEyebrow: {
    fontSize: FontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  activeTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  activeHint: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  composerWrap: {
    gap: Spacing.sm,
  },
  limitCard: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.xs,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  limitCardHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  limitIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  limitBody: {
    flex: 1,
    gap: 4,
  },
  limitTitle: {
    fontSize: FontSize.sm,
    fontWeight: '800',
    lineHeight: 19,
  },
  limitMeta: {
    fontSize: FontSize.xs,
    lineHeight: 18,
  },
  limitAction: {
    alignSelf: 'flex-start',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  limitActionText: {
    color: '#fff',
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
});
