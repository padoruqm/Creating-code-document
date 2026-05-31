import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/store/auth-store';
import { useAppStore } from '@/store/app-store';
import { useMainShell } from './MainShellContext';

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  rightNode?: React.ReactNode;
  onBack?: () => void;
  showAppActions?: boolean;
  showMarquee?: boolean;
}

export function AppHeader({
  title,
  showBack = false,
  rightNode,
  onBack,
  showAppActions = true,
  showMarquee,
}: AppHeaderProps) {
  const pathname = usePathname();
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { isLoggedIn } = useAuthStore();
  const { inMainShell } = useMainShell();
  const unreadCount = useAppStore((state) => state.unreadCount);
  const marqueeText = useAppStore((state) => state.marqueeText);

  const isPublicShell = pathname.startsWith('/auth') || pathname.startsWith('/portal');
  const shouldShowAppActions = showAppActions && isLoggedIn && !isPublicShell && !inMainShell;
  const shouldShowMarquee = (showMarquee ?? !showBack) && !!marqueeText && !isPublicShell && !inMainShell;

  const handleBack = () => {
    if (onBack) onBack();
    else router.back();
  };

  return (
    <View style={[styles.wrap, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
      <View style={styles.container}>
        <View style={styles.side}>
          {showBack && (
            <TouchableOpacity onPress={handleBack} activeOpacity={0.7} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={22} color={C.text} />
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.title, { color: C.text }]} numberOfLines={1}>
          {title}
        </Text>

        <View style={[styles.side, styles.rightSide]}>
          {shouldShowAppActions ? (
            <>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/user/notifications')}
                style={[styles.actionBtn, { borderColor: C.border, backgroundColor: C.card }]}
              >
                <Ionicons name="notifications-outline" size={18} color={C.text} />
                {unreadCount > 0 ? (
                  <View style={[styles.badge, { backgroundColor: C.error }]}>
                    <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/user/app-menu')}
                style={[styles.actionBtn, { borderColor: C.border, backgroundColor: C.card }]}
              >
                <Ionicons name="grid-outline" size={18} color={C.text} />
              </TouchableOpacity>
            </>
          ) : null}
          {rightNode}
        </View>
      </View>

      {shouldShowMarquee ? (
        <View style={[styles.marquee, { backgroundColor: C.card, borderColor: C.border }]}>
          <Ionicons name="megaphone-outline" size={14} color={C.primary} />
          <Text
            allowFontScaling={false}
            ellipsizeMode="tail"
            numberOfLines={1}
            style={[styles.marqueeText, { color: C.textMuted }]}
          >
            {marqueeText}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: 1,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
  },
  side: {
    flex: 1,
  },
  rightSide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  title: {
    flex: 2,
    fontSize: FontSize.lg,
    fontWeight: '700',
    textAlign: 'center',
  },
  backBtn: {
    padding: 4,
    marginLeft: -4,
  },
  actionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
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
    marginHorizontal: 0,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderRadius: 0,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  marqueeText: {
    flex: 1,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
});
