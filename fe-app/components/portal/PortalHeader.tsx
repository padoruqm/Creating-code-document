import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/store/auth-store';
import { getUserDisplayName } from '@/utils/media';
import { UserAvatar } from '@/components/ui/UserAvatar';

const NAV_ITEMS = [
  { label: 'Trang chu', path: '/portal' },
  { label: 'Giới thiệu', path: '/portal/about' },
  { label: 'Phan hoi', path: '/portal/feedback' },
  { label: 'Tin tức', path: '/portal/news' },
  { label: 'Liên hệ', path: '/portal/contact' },
  { label: 'Bao mat', path: '/portal/privacy-policy' },
  { label: 'Điều khoản', path: '/portal/terms-of-use' },
];

export function PortalHeader() {
  const pathname = usePathname();
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { user, isLoggedIn } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = useMemo(
    () => getUserDisplayName(user),
    [user?.FullName, user?.UserName]
  );

  const navigate = (path: string) => {
    setMenuOpen(false);
    router.push(path as any);
  };

  return (
    <View style={[styles.wrap, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
      <View style={styles.topRow}>
        <TouchableOpacity activeOpacity={0.85} onPress={() => navigate('/portal')} style={styles.brand}>
          <Image
            source={require('@/assets/images/media/logos/logo_custom_trimmed.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <View style={styles.brandCopy}>
            <Text style={[styles.brandTitle, { color: C.text }]}>AI DocGen</Text>
            <Text style={[styles.brandSubtitle, { color: C.textMuted }]}>
              Smart technical documentation
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setMenuOpen((prev) => !prev)}
          style={[styles.toggleBtn, { backgroundColor: C.card, borderColor: C.border }]}
        >
          <Ionicons name={menuOpen ? 'close' : 'menu'} size={18} color={C.text} />
        </TouchableOpacity>
      </View>

      {menuOpen ? (
        <View style={[styles.menuCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={styles.menuLinks}>
            {NAV_ITEMS.map((item) => {
              const active =
                item.path === '/portal'
                  ? pathname === '/portal'
                  : pathname === item.path || pathname.startsWith(`${item.path}/`);

              return (
                <TouchableOpacity
                  key={item.path}
                  activeOpacity={0.84}
                  onPress={() => navigate(item.path)}
                  style={[
                    styles.menuLink,
                    { backgroundColor: active ? C.primary + '18' : 'transparent' },
                  ]}
                >
                  <Text
                    style={[
                      styles.menuLinkText,
                      { color: active ? C.primary : C.text },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {isLoggedIn ? (
            <TouchableOpacity
              activeOpacity={0.84}
            onPress={() => navigate('/home-chat')}
            style={[styles.greetingBtn, { backgroundColor: C.surface, borderColor: C.border }]}
          >
            <UserAvatar
              avatarUrl={user?.AvatarUrl}
              fullName={user?.FullName}
              userName={user?.UserName}
              size={34}
              backgroundColor={C.primary + '1A'}
              textColor={C.primary}
            />
            <Text style={[styles.greetingText, { color: C.text }]}>Xin chào, {displayName}</Text>
          </TouchableOpacity>
          ) : (
            <View style={styles.actionStack}>
              <TouchableOpacity
                activeOpacity={0.84}
                onPress={() => navigate('/auth/login')}
                style={[styles.secondaryBtn, { backgroundColor: C.surface, borderColor: C.border }]}
              >
                <Text style={[styles.secondaryBtnText, { color: C.text }]}>Đăng nhập</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.84}
                onPress={() => navigate('/auth/register')}
                style={[styles.primaryBtn, { backgroundColor: C.primary }]}
              >
                <Text style={styles.primaryBtnText}>Đăng ký</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  logoImage: {
    width: 46,
    height: 46,
  },
  brandCopy: {
    flex: 1,
  },
  brandTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  brandSubtitle: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  toggleBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCard: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  menuLinks: {
    gap: 8,
  },
  menuLink: {
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  menuLinkText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  actionStack: {
    gap: 10,
  },
  primaryBtn: {
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  greetingBtn: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  greetingText: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
});
