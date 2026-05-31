import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ChatSession } from '@/models/chat';
import { useChatStore } from '@/store/chat-store';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface ChatSessionItemProps {
  session: ChatSession;
  isActive?: boolean;
}

export function ChatSessionItem({ session, isActive = false }: ChatSessionItemProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [showConfirm, setShowConfirm] = React.useState(false);
  const deleteSession = useChatStore((s) => s.deleteSession);

  const date = session.UpdateAt || session.CreatedAt;
  const timeStr = date
    ? new Date(date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
    : '';

  const handlePress = () => {
    router.push({
      pathname: '/home-chat',
      params: { sessionId: session.Id },
    });
  };

  const handleDelete = async () => {
    setShowConfirm(false);
    await deleteSession(session.Id);
  };

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.8}
        style={[
          styles.container,
          {
            backgroundColor: isActive ? C.primary + '18' : C.card,
            borderColor: isActive ? C.primary + '55' : C.border,
          },
        ]}
      >
        <View style={[styles.iconBox, { backgroundColor: C.primary + '22' }]}>
          <Ionicons name="chatbubbles-outline" size={18} color={C.primary} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.title, { color: C.text }]} numberOfLines={1}>{session.Title}</Text>
          <Text style={[styles.date, { color: C.textMuted }]}>{timeStr}</Text>
        </View>
        <TouchableOpacity
          onPress={(event) => {
            event.stopPropagation();
            setShowConfirm(true);
          }}
          activeOpacity={0.7}
          style={styles.del}
        >
          <Ionicons name="trash-outline" size={16} color={C.textMuted} />
        </TouchableOpacity>
      </TouchableOpacity>

      <ConfirmDialog
        visible={showConfirm}
        title="Xóa cuộc trò chuyện?"
        message={`"${session.Title}" và toàn bộ thông tin sẽ bị xóa vĩnh viễn.`}
        onConfirm={handleDelete}
        onCancel={() => setShowConfirm(false)}
        danger
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: Spacing.sm, borderRadius: Radius.md, borderWidth: 1, marginBottom: 6 },
  iconBox: { width: 36, height: 36, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  title: { fontSize: FontSize.sm, fontWeight: '600' },
  date: { fontSize: FontSize.xs, marginTop: 2 },
  del: { padding: 6 },
});
