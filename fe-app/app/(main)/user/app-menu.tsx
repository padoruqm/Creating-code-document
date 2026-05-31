import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { PrivateMenuTree } from '@/components/layout/PrivateMenuTree';
import { useScrollTopControl } from '@/components/layout/use-scroll-top-control';
import { ChatSessionItem } from '@/components/chat/ChatSessionItem';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppStore } from '@/store/app-store';
import { useAuthStore } from '@/store/auth-store';
import { useChatStore } from '@/store/chat-store';
import { getMenuAppRoute } from '@/utils/app-routes';
import { getUserDisplayName } from '@/utils/media';

export default function AppMenuScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { scrollRef, handleScroll } = useScrollTopControl<any>();
  const { user, logout } = useAuthStore();
  const { privateMenus, notifications } = useAppStore();
  const { sessions, loadSessions, createSession } = useChatStore();

  useEffect(() => {
    loadSessions(user?.Id);
  }, [loadSessions, user?.Id]);

  const handleNewChat = async () => {
    const session = await createSession(user?.Id);
    if (!session) {
      Alert.alert('Lỗi', 'Không thể tạo cuộc trò chuyện mới ');
      return;
    }

    router.replace({
      pathname: '/home-chat',
      params: { sessionId: session.Id },
    });
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/portal');
        },
      },
    ]);
  };

  return (
    <AppScreen>
      <AppHeader title="Điều hướng ứng dụng" showBack showAppActions={false} />
      <ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={styles.userRow}>
            <UserAvatar
              avatarUrl={user?.AvatarUrl}
              fullName={user?.FullName}
              userName={user?.UserName}
              size={42}
              backgroundColor={C.primary + '22'}
              textColor={C.primary}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.userName, { color: C.text }]}>{getUserDisplayName(user)}</Text>
              <Text style={[styles.userEmail, { color: C.textMuted }]} numberOfLines={1}>{user?.Email}</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/user/notifications')}
              style={[styles.inlineBtn, { borderColor: C.border }]}
            >
              <Ionicons name="notifications-outline" size={18} color={C.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={handleNewChat}
            style={[styles.primaryBtn, { backgroundColor: C.primary }]}
          >
            <Ionicons name="add-circle-outline" size={18} color="#fff" />
            <Text style={styles.primaryBtnText}>Cuộc trò chuyện mới</Text>
          </TouchableOpacity>

          <View style={styles.secondaryActions}>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/settings/change-password')}
              style={[styles.secondaryActionBtn, { borderColor: C.border, backgroundColor: C.surface }]}
            >
              <Ionicons name="key-outline" size={16} color={C.primary} />
              <Text style={[styles.secondaryActionText, { color: C.text }]}>Đổi mật khẩu</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/portal')}
              style={[styles.secondaryActionBtn, { borderColor: C.border, backgroundColor: C.surface }]}
            >
              <Ionicons name="globe-outline" size={16} color={C.primary} />
              <Text style={[styles.secondaryActionText, { color: C.text }]}>Cổng thông tin</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Menu theo quyền</Text>
          {privateMenus.filter((item) => !!getMenuAppRoute(item) || !!item.InverseParent?.length).length === 0 ? (
            <Text style={[styles.helper, { color: C.textMuted }]}>Tài khoản hiện tại chưa có menu hệ thống.</Text>
          ) : (
            <PrivateMenuTree
              menus={privateMenus}
              colors={C}
              onNavigate={(route) => router.push(route as any)}
            />
          )}
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Phiên chat gần đây</Text>
          {sessions.length === 0 ? (
            <Text style={[styles.helper, { color: C.textMuted }]}>Chưa có cuộc trò chuyện nào.</Text>
          ) : (
            sessions.slice(0, 6).map((session) => <ChatSessionItem key={session.Id} session={session} />)
          )}
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Thông báo mới</Text>
          {notifications.length === 0 ? (
            <Text style={[styles.helper, { color: C.textMuted }]}>Không có thông báo gần đây</Text>
          ) : (
            notifications.slice(0, 5).map((item, index, list) => (
              <TouchableOpacity
                key={item.Id}
                activeOpacity={0.82}
                onPress={() => router.push('/user/notifications')}
                style={[
                  styles.notificationItem,
                  index < list.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.border },
                ]}
              >
                <View style={[styles.notificationDot, { backgroundColor: item.IsRead ? C.textMuted : C.primary }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.menuLabel, { color: C.text }]} numberOfLines={1}>
                    {item.Title || 'Thông báo'}
                  </Text>
                  <Text style={[styles.menuDesc, { color: C.textMuted }]} numberOfLines={2}>
                    {item.Content || 'Không có nội dung.'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        <TouchableOpacity
          activeOpacity={0.82}
          onPress={handleLogout}
          style={[styles.logoutBtn, { backgroundColor: C.error + '12', borderColor: C.error + '44' }]}
        >
          <Ionicons name="log-out-outline" size={18} color={C.error} />
          <Text style={[styles.logoutText, { color: C.error }]}>Đăng xuất</Text>
        </TouchableOpacity>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.sm },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  userName: { fontSize: FontSize.md, fontWeight: '700' },
  userEmail: { fontSize: FontSize.xs },
  inlineBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    marginTop: 4,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  primaryBtnText: { color: '#fff', fontSize: FontSize.sm, fontWeight: '700' },
  secondaryActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  secondaryActionBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryActionText: { fontSize: FontSize.xs, fontWeight: '700' },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '800' },
  helper: { fontSize: FontSize.sm, lineHeight: 20 },
  menuLabel: { fontSize: FontSize.sm, fontWeight: '700' },
  menuDesc: { fontSize: FontSize.xs, lineHeight: 18, marginTop: 2 },
  notificationItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 12 },
  notificationDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  logoutBtn: {
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  logoutText: { fontSize: FontSize.sm, fontWeight: '700' },
});
