import React, { useEffect } from 'react';
import { FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { ChatSessionItem } from '@/components/chat/ChatSessionItem';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { LoadingView } from '@/components/ui/LoadingView';
import { EmptyState } from '@/components/ui/EmptyState';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useChatStore } from '@/store/chat-store';
import { useAuthStore } from '@/store/auth-store';

export default function HistoryScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { user } = useAuthStore();
  const { sessions, sessionsLoading, loadSessions, createSession } = useChatStore();

  useEffect(() => { loadSessions(user?.Id); }, [loadSessions, user?.Id]);

  const handleNewChat = async () => {
    const session = await createSession(user?.Id);
    if (session) {
      const path = user ? '/user-chat/[sessionId]' : '/chat/[sessionId]';
      router.push({ pathname: path as any, params: { sessionId: session.Id } });
    } else {
      Alert.alert('Lỗi', 'Không thể tạo cuộc trò chuyện mới.');
    }
  };

  if (sessionsLoading) return <AppScreen><LoadingView message="Đang tải..." /></AppScreen>;

  return (
    <AppScreen>
      <AppHeader
        title="Lịch sử"
        rightNode={
          <TouchableOpacity onPress={handleNewChat} style={{ padding: 4 }}>
            <Ionicons name="add-circle-outline" size={26} color={C.primary} />
          </TouchableOpacity>
        }
      />
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.Id}
        renderItem={({ item }) => <ChatSessionItem session={item} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={sessions.length > 0 ? <SectionHeader title={`${sessions.length} cuộc hội thoại`} /> : null}
        ListEmptyComponent={
          <EmptyState
            icon="chatbubbles-outline"
            title="Chưa có cuộc trò chuyện nào"
            subtitle="Bấm + để bắt đầu tạo tài liệu từ file Python"
            actionLabel="Bắt đầu ngay"
            onAction={handleNewChat}
          />
        }
        onRefresh={() => loadSessions(user?.Id)}
        refreshing={sessionsLoading}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md, flexGrow: 1 },
});
