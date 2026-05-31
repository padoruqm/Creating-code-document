import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppStore } from '@/store/app-store';
import { useAuthStore } from '@/store/auth-store';
import { useChatStore } from '@/store/chat-store';
import { getMenuAppRoute } from '@/utils/app-routes';
import { getUserDisplayName } from '@/utils/media';
import { PrivateMenuTree } from './PrivateMenuTree';
import { MainShellProvider } from './MainShellContext';
import { UserAvatar } from '@/components/ui/UserAvatar';

function getSectionLabel(pathname: string) {
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/manage')) return 'Manage';
  if (pathname.startsWith('/settings')) return 'Settings';
  if (pathname.startsWith('/user')) return 'User';
  if (pathname.startsWith('/document')) return 'Document';
  return 'Home Chat';
}

function AppMarquee({ text, textColor }: { text: string; textColor: string }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [segmentWidth, setSegmentWidth] = useState(0);
  const marqueeContent = `${text}     |     `;

  useEffect(() => {
    if (!segmentWidth) return;

    translateX.setValue(0);
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: -segmentWidth,
        duration: 28000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );

    animation.start();
    return () => animation.stop();
  }, [segmentWidth, translateX, text]);

  return (
    <View style={styles.marqueeTrack}>
      <Animated.View style={[styles.marqueeAnimated, { transform: [{ translateX }] }]}> 
        <View style={styles.marqueeSegment} onLayout={(event) => setSegmentWidth(event.nativeEvent.layout.width)}>
          <Text
            allowFontScaling={false}
            ellipsizeMode="clip"
            numberOfLines={1}
            style={[styles.marqueeText, { color: textColor }]}
          >
            {marqueeContent}
          </Text>
        </View>
        <View style={styles.marqueeSegment} accessible={false}>
          <Text
            allowFontScaling={false}
            ellipsizeMode="clip"
            numberOfLines={1}
            style={[styles.marqueeText, { color: textColor }]}
          >
            {marqueeContent}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

export function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [scrollTopVisible, setScrollTopVisible] = useState(false);
  const [scrollTopAction, setScrollTopAction] = useState<(() => void) | null>(null);
  const { user, isLoggedIn, logout } = useAuthStore();
  const { unreadCount, marqueeText, privateMenus } = useAppStore();
  const { sessions, loadSessions, createSession } = useChatStore();

  const sectionLabel = getSectionLabel(pathname);
  const visibleMenus = useMemo(
    () =>
      privateMenus
        .filter((item) => !!getMenuAppRoute(item) || !!item.InverseParent?.length),
    [privateMenus]
  );

  useEffect(() => {
    if (!drawerOpen) return;
    loadSessions(user?.Id);
  }, [drawerOpen, loadSessions, user?.Id]);

  const handleNewChat = async () => {
    const session = await createSession(user?.Id);
    if (!session) return;

    setDrawerOpen(false);
    router.replace({
      pathname: '/home-chat',
      params: { sessionId: session.Id },
    });
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setDrawerOpen(false);
    await logout();
    router.replace('/portal');
  };

  return (
    <MainShellProvider
      value={{
        inMainShell: true,
        setScrollTopAction,
        setScrollTopVisible,
      }}
    >
      <View style={[styles.root, { backgroundColor: C.background }]}>
        <View style={[styles.orbOne, { backgroundColor: C.primary + '10' }]} />
        <View style={[styles.orbTwo, { backgroundColor: C.accent + '10' }]} />

        <SafeAreaView style={[styles.headerSafe, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
          <View style={[styles.headerCard, { backgroundColor: C.surface }]}>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/home-chat')}
              style={styles.brandWrap}
            >
              <View style={[styles.brandIcon, { backgroundColor: C.primary + '14', borderColor: C.primary + '28' }]}>
                <Image
                  source={require('@/assets/images/media/logos/logo_custom_trimmed.png')}
                  style={styles.brandLogo}
                  resizeMode="contain"
                />
              </View>
              <View>
                <Text style={[styles.brandLabel, { color: C.textMuted }]}>AI DocGen</Text>
                <Text style={[styles.brandTitle, { color: C.text }]}>{sectionLabel}</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.headerActions}>
              {isLoggedIn ? (
                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => setAccountMenuOpen(true)}
                  style={[styles.accountBtn, { backgroundColor: C.card, borderColor: C.border }]}
                >
                  <UserAvatar
                    avatarUrl={user?.AvatarUrl}
                    fullName={user?.FullName}
                    userName={user?.UserName}
                    size={30}
                    backgroundColor={C.primary + '20'}
                    textColor={C.primary}
                  />
                  <View style={styles.accountTextWrap}>
                    <Text style={[styles.accountHello, { color: C.textMuted }]}>Xin chào</Text>
                    <Text style={[styles.accountName, { color: C.text }]} numberOfLines={1}>
                      {getUserDisplayName(user)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ) : null}

              {isLoggedIn ? (
                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => router.push('/user/notifications')}
                  style={[styles.actionBtn, { backgroundColor: C.card, borderColor: C.border }]}
                >
                  <Ionicons name="notifications-outline" size={18} color={C.text} />
                  {unreadCount > 0 ? (
                    <View style={[styles.badge, { backgroundColor: C.error }]}>
                      <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => setDrawerOpen(true)}
                style={[styles.actionBtn, { backgroundColor: C.card, borderColor: C.border }]}
              >
                <Ionicons name="menu-outline" size={18} color={C.text} />
              </TouchableOpacity>
            </View>
          </View>

          {marqueeText ? (
            <View style={[styles.marquee, { backgroundColor: C.primary }]}>
              <Ionicons name="megaphone-outline" size={14} color="#FFFFFF" />
              <AppMarquee text={marqueeText} textColor="#FFFFFF" />
            </View>
          ) : null}
        </SafeAreaView>

        <View style={styles.content}>{children}</View>

        {scrollTopVisible && scrollTopAction ? (
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={scrollTopAction}
            style={[styles.scrollTopBtn, { backgroundColor: C.primary }]}
          >
            <Ionicons name="arrow-up" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}

        <Modal visible={accountMenuOpen} transparent animationType="fade" onRequestClose={() => setAccountMenuOpen(false)}>
          <View style={styles.menuModalRoot}>
            <Pressable style={styles.menuBackdrop} onPress={() => setAccountMenuOpen(false)} />
            <SafeAreaView style={styles.menuSafeArea}>
              <View style={[styles.accountMenuCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                <View style={[styles.accountMenuHeader, { borderBottomColor: C.border }]}>
                  <UserAvatar
                    avatarUrl={user?.AvatarUrl}
                    fullName={user?.FullName}
                    userName={user?.UserName}
                    size={48}
                    backgroundColor={C.primary + '20'}
                    textColor={C.primary}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.accountMenuName, { color: C.text }]} numberOfLines={1}>
                      {getUserDisplayName(user)}
                    </Text>
                    <Text style={[styles.accountMenuEmail, { color: C.textMuted }]} numberOfLines={1}>
                      {user?.Email || 'Khách đang sử dụng hệ thống'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => {
                    setAccountMenuOpen(false);
                    router.push('/settings/profile');
                  }}
                  style={[styles.accountMenuItem, { borderBottomColor: C.border }]}
                >
                  <Ionicons name="person-circle-outline" size={18} color={C.primary} />
                  <Text style={[styles.accountMenuItemText, { color: C.text }]}>Thông tin hồ sơ</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => {
                    setAccountMenuOpen(false);
                    router.push('/settings/change-password');
                  }}
                  style={[styles.accountMenuItem, { borderBottomColor: C.border }]}
                >
                  <Ionicons name="key-outline" size={18} color={C.primary} />
                  <Text style={[styles.accountMenuItemText, { color: C.text }]}>Đổi mật khẩu</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => {
                    setAccountMenuOpen(false);
                    router.push('/user/notifications');
                  }}
                  style={[styles.accountMenuItem, { borderBottomColor: C.border }]}
                >
                  <Ionicons name="notifications-outline" size={18} color={C.primary} />
                  <Text style={[styles.accountMenuItemText, { color: C.text }]}>Thông báo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => {
                    setAccountMenuOpen(false);
                    router.push('/portal');
                  }}
                  style={[styles.accountMenuItem, { borderBottomColor: C.border }]}
                >
                  <Ionicons name="globe-outline" size={18} color={C.primary} />
                  <Text style={[styles.accountMenuItemText, { color: C.text }]}>Cổng thông tin</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={handleLogout}
                  style={styles.accountLogout}
                >
                  <Ionicons name="log-out-outline" size={18} color={C.error} />
                  <Text style={[styles.accountLogoutText, { color: C.error }]}>Đăng xuất</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </View>
        </Modal>

        <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
          <View style={styles.modalRoot}>
            <Pressable style={styles.backdrop} onPress={() => setDrawerOpen(false)} />
            <View style={[styles.drawer, { backgroundColor: C.surface, borderColor: C.border }]}>
              <SafeAreaView style={{ flex: 1 }}>
                <View style={[styles.drawerHeader, { borderBottomColor: C.border }]}>
                  <View style={styles.drawerUser}>
                    <UserAvatar
                      avatarUrl={user?.AvatarUrl}
                      fullName={user?.FullName}
                      userName={user?.UserName}
                      size={40}
                      backgroundColor={C.primary + '20'}
                      textColor={C.primary}
                      style={styles.drawerAvatar}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.drawerName, { color: C.text }]} numberOfLines={1}>
                        {getUserDisplayName(user)}
                      </Text>
                      <Text style={[styles.drawerEmail, { color: C.textMuted }]} numberOfLines={1}>
                        {user?.Email || 'Khách đang sử dụng hệ thống'}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.82}
                    onPress={() => setDrawerOpen(false)}
                    style={[styles.closeBtn, { borderColor: C.border }]}
                  >
                    <Ionicons name="close" size={18} color={C.text} />
                  </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.drawerScroll}>
                  <View style={[styles.drawerCard, { backgroundColor: C.card, borderColor: C.border }]}>
                    <Text style={[styles.drawerSectionTitle, { color: C.text }]}>Điều hướng chính</Text>

                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => {
                        setDrawerOpen(false);
                        router.push('/portal');
                      }}
                      style={[styles.portalEntry, { backgroundColor: C.surface, borderColor: C.border }]}
                    >
                      <View style={[styles.portalEntryIcon, { backgroundColor: C.primary + '16' }]}>
                        <Ionicons name="globe-outline" size={18} color={C.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.portalEntryTitle, { color: C.text }]}>Cổng thông tin</Text>
                        <Text style={[styles.portalEntryDesc, { color: C.textMuted }]}>Mo giao dien portal</Text>
                      </View>
                      <Ionicons name="open-outline" size={16} color={C.textMuted} />
                    </TouchableOpacity>

                    <View style={styles.quickActions}>
                      <TouchableOpacity
                        activeOpacity={0.82}
                        onPress={handleNewChat}
                        style={[styles.quickAction, { backgroundColor: C.primary }]}
                      >
                        <Ionicons name="add-circle-outline" size={16} color="#fff" />
                        <Text style={styles.quickActionText}>New Chat</Text>
                      </TouchableOpacity>

                      {isLoggedIn ? (
                        <TouchableOpacity
                          activeOpacity={0.82}
                          onPress={() => {
                            setDrawerOpen(false);
                            router.push('/settings/profile');
                          }}
                          style={[styles.quickAction, { backgroundColor: C.card, borderColor: C.border, borderWidth: 1 }]}
                        >
                          <Ionicons name="person-circle-outline" size={16} color={C.text} />
                          <Text style={[styles.quickActionTextAlt, { color: C.text }]}>Profile</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>

                    <PrivateMenuTree
                      menus={visibleMenus}
                      colors={C}
                      onNavigate={(route) => {
                        setDrawerOpen(false);
                        router.push(route as any);
                      }}
                    />
                  </View>

                  <View style={[styles.drawerCard, { backgroundColor: C.card, borderColor: C.border }]}>
                    <Text style={[styles.drawerSectionTitle, { color: C.text }]}>Phiên chat gần đây</Text>
                    {sessions.length > 0 ? (
                      sessions.slice(0, 5).map((item) => (
                        <TouchableOpacity
                          key={item.Id}
                          activeOpacity={0.82}
                          onPress={() => {
                            setDrawerOpen(false);
                            router.push({ pathname: '/home-chat', params: { sessionId: item.Id } });
                          }}
                          style={[styles.sessionItem, { borderBottomColor: C.border }]}
                        >
                          <Ionicons name="chatbubble-ellipses-outline" size={16} color={C.primary} />
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.sessionTitle, { color: C.text }]} numberOfLines={1}>{item.Title}</Text>
                            <Text style={[styles.sessionDate, { color: C.textMuted }]}>
                              {new Date(item.UpdateAt || item.CreatedAt).toLocaleDateString('vi-VN')}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))
                    ) : (
                      <Text style={[styles.emptyHint, { color: C.textMuted }]}>Chưa có session nào.</Text>
                    )}
                  </View>
                </ScrollView>

                <View style={[styles.drawerFooter, { borderTopColor: C.border }]}>
                  {isLoggedIn ? (
                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={handleLogout}
                      style={[styles.logoutBtn, { backgroundColor: C.error + '12', borderColor: C.error + '44' }]}
                    >
                      <Ionicons name="log-out-outline" size={16} color={C.error} />
                      <Text style={[styles.logoutText, { color: C.error }]}>Đăng xuất</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </SafeAreaView>
            </View>
          </View>
        </Modal>
      </View>
    </MainShellProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  orbOne: {
    position: 'absolute',
    top: -80,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  orbTwo: {
    position: 'absolute',
    left: -60,
    top: 120,
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  headerSafe: {
    borderBottomWidth: 1,
  },
  headerCard: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLogo: {
    width: 28,
    height: 28,
  },
  brandLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  brandTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accountBtn: {
    maxWidth: 170,
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingVertical: 4,
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accountTextWrap: {
    flex: 1,
  },
  accountHello: {
    fontSize: 10,
    fontWeight: '700',
  },
  accountName: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
  },
  marquee: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  marqueeTrack: {
    flex: 1,
    overflow: 'hidden',
  },
  marqueeAnimated: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  marqueeSegment: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 80,
    flexShrink: 0,
  },
  marqueeText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: '#6B7280',
    flexShrink: 0,
  },
  content: {
    flex: 1,
  },
  scrollTopBtn: {
    position: 'absolute',
    right: 16,
    bottom: 20,
    zIndex: 20,
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1A73E8',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.28,
    shadowRadius: 32,
    elevation: 8,
  },
  menuModalRoot: {
    flex: 1,
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000024',
  },
  menuSafeArea: {
    flex: 1,
    alignItems: 'flex-end',
    paddingTop: 70,
    paddingHorizontal: Spacing.md,
  },
  accountMenuCard: {
    width: 280,
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  accountMenuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: Spacing.md,
    borderBottomWidth: 1,
  },
  accountMenuName: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  accountMenuEmail: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  accountMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  accountMenuItemText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  accountLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
  },
  accountLogoutText: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  modalRoot: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000077',
  },
  drawer: {
    width: '84%',
    maxWidth: 380,
    height: '100%',
    borderLeftWidth: 1,
  },
  drawerHeader: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  drawerUser: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  drawerAvatar: {
    flexShrink: 0,
  },
  drawerName: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  drawerEmail: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerScroll: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  drawerCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  drawerSectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
    marginBottom: 4,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Spacing.sm,
  },
  portalEntry: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: Spacing.sm,
  },
  portalEntryIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalEntryTitle: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  portalEntryDesc: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  quickAction: {
    flex: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  quickActionText: {
    color: '#fff',
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  quickActionTextAlt: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  sessionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  sessionDate: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  emptyHint: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  drawerFooter: {
    padding: Spacing.md,
    borderTopWidth: 1,
  },
  logoutBtn: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
});
