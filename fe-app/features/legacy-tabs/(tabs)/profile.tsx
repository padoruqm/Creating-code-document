import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/store/auth-store';
import { usePermissionStore } from '@/store/permission-store';

export default function ProfileScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { user, isLoggedIn, logout } = useAuthStore();
  const permissionCodes = usePermissionStore((state) => state.permissionCodes);
  const canAccessAdmin = !!user?.IsAdmin || permissionCodes.length > 0;

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: async () => { await logout(); router.replace('/auth/login'); } },
    ]);
  };

  if (!isLoggedIn) {
    return (
      <AppScreen>
        <AppHeader title="Cá nhân" />
        <View style={styles.center}>
          <Ionicons name="person-circle-outline" size={80} color={C.textMuted} style={{ opacity: 0.4 }} />
          <Text style={[styles.guestText, { color: C.textMuted }]}>Bạn đang dùng với tư cách Khách</Text>
          <TouchableOpacity onPress={() => router.push('/auth/login')} style={[styles.loginBtn, { backgroundColor: C.primary }]}>
            <Text style={styles.loginBtnText}>Đăng nhập</Text>
          </TouchableOpacity>
          <View style={styles.guestActions}>
            <TouchableOpacity onPress={() => router.push('/portal/news')} style={[styles.guestAction, { backgroundColor: C.card, borderColor: C.border }]}>
              <Ionicons name="newspaper-outline" size={18} color={C.primary} />
              <Text style={[styles.guestActionText, { color: C.text }]}>Tin tức</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/settings/help')} style={[styles.guestAction, { backgroundColor: C.card, borderColor: C.border }]}>
              <Ionicons name="help-circle-outline" size={18} color={C.primary} />
              <Text style={[styles.guestActionText, { color: C.text }]}>Trợ giúp</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/portal/contact')} style={[styles.guestAction, { backgroundColor: C.card, borderColor: C.border }]}>
              <Ionicons name="mail-open-outline" size={18} color={C.primary} />
              <Text style={[styles.guestActionText, { color: C.text }]}>Liên hệ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </AppScreen>
    );
  }

  const initials = user?.FullName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    ?? user?.UserName?.slice(0, 2).toUpperCase() ?? 'U';

  const menuItems = [
    { icon: 'person-outline' as const,   label: 'Thông tin cá nhân', onPress: () => router.push('/settings/profile') },
    { icon: 'notifications-outline' as const, label: 'Thông báo', onPress: () => router.push('/settings/notifications') },
    { icon: 'newspaper-outline' as const, label: 'Tin tức', onPress: () => router.push('/portal/news') },
    { icon: 'mail-open-outline' as const, label: 'Liên hệ & Góp ý', onPress: () => router.push('/settings/contact') },
    { icon: 'help-circle-outline' as const, label: 'Trợ giúp', onPress: () => router.push('/settings/help') },
    canAccessAdmin ? { icon: 'shield-outline' as const, label: 'Quản trị hệ thống', onPress: () => router.push('/dashboard') } : null,
  ].filter(Boolean) as { icon: any; label: string; onPress: () => void }[];

  return (
    <AppScreen>
      <AppHeader title="Cá nhân" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <View style={[styles.avatarCard, { backgroundColor: C.card, borderColor: C.border }]}>
          {user?.AvatarUrl ? (
            <Image source={{ uri: user.AvatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.initials, { backgroundColor: C.primary + '33', borderColor: C.primary }]}>
              <Text style={[styles.initialsText, { color: C.primary }]}>{initials}</Text>
            </View>
          )}
          <View style={styles.userInfo}>
            <Text style={[styles.name, { color: C.text }]}>{user?.FullName || user?.UserName}</Text>
            <Text style={[styles.email, { color: C.textMuted }]}>{user?.Email}</Text>
            {canAccessAdmin && (
              <View style={[styles.badge, { backgroundColor: C.primary + '22' }]}>
                <Text style={[styles.badgeText, { color: C.primary }]}>Quản trị</Text>
              </View>
            )}
          </View>
        </View>

        {/* Menu items */}
        <View style={[styles.section, { backgroundColor: C.card, borderColor: C.border }]}>
          {menuItems.map((item, i) => (
            <TouchableOpacity
              key={i}
              onPress={item.onPress}
              activeOpacity={0.7}
              style={[styles.menuItem, i < menuItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.border }]}
            >
              <Ionicons name={item.icon} size={20} color={C.primary} />
              <Text style={[styles.menuLabel, { color: C.text }]}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity onPress={handleLogout} style={[styles.logoutBtn, { backgroundColor: C.error + '18', borderColor: C.error + '44' }]}>
          <Ionicons name="log-out-outline" size={20} color={C.error} />
          <Text style={[styles.logoutText, { color: C.error }]}>Đăng xuất</Text>
        </TouchableOpacity>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll:       { padding: Spacing.md, gap: Spacing.md },
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  guestText:    { fontSize: FontSize.md, textAlign: 'center' },
  loginBtn:     { paddingHorizontal: 32, paddingVertical: 12, borderRadius: Radius.md },
  loginBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSize.md },
  guestActions: { width: '100%', gap: Spacing.sm, paddingHorizontal: Spacing.md },
  guestAction:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1 },
  guestActionText: { fontSize: FontSize.sm, fontWeight: '600' },
  avatarCard:   { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1 },
  avatar:       { width: 64, height: 64, borderRadius: 32 },
  initials:     { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  initialsText: { fontSize: 24, fontWeight: '800' },
  userInfo:     { flex: 1, gap: 4 },
  name:         { fontSize: FontSize.lg, fontWeight: '700' },
  email:        { fontSize: FontSize.sm },
  badge:        { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: Radius.full },
  badgeText:    { fontSize: FontSize.xs, fontWeight: '700' },
  section:      { borderRadius: Radius.lg, borderWidth: 1, overflow: 'hidden' },
  menuItem:     { flexDirection: 'row', alignItems: 'center', gap: 12, padding: Spacing.md },
  menuLabel:    { flex: 1, fontSize: FontSize.md },
  logoutBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1 },
  logoutText:   { fontSize: FontSize.md, fontWeight: '600' },
});
