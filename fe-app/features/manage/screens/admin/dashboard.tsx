import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { ManageActionCard } from '@/components/manage/ManageActionCard';
import { ManageStatCard } from '@/components/manage/ManageStatCard';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { DashboardStats } from '@/models/dashboard';
import { dashboardService } from '@/services/dashboard.service';
import { useAppStore } from '@/store/app-store';
import { getManageListPath, getMenuAppRoute, getMenuIconName } from '@/utils/app-routes';

const MANAGE_MENU = [
  { icon: 'people-outline' as const, label: 'Người dùng', route: getManageListPath('user') },
  { icon: 'git-network-outline' as const, label: 'Chức năng', route: getManageListPath('function') },
  { icon: 'flash-outline' as const, label: 'Thao tác API', route: getManageListPath('operation') },
  { icon: 'shield-outline' as const, label: 'Phân quyền', route: getManageListPath('permission') },
  { icon: 'ribbon-outline' as const, label: 'Vai trò', route: getManageListPath('role') },
  { icon: 'menu-outline' as const, label: 'Menus', route: getManageListPath('menu') },
  { icon: 'stats-chart-outline' as const, label: 'Báo cáo', route: '/manage/report/summary' },
];

interface AnimatedMetrics {
  TotalUsers: number;
  TotalSessions: number;
  TotalFiles: number;
  TodaySessions: number;
}

function SessionsBarChart({
  items,
  maxValue,
  primary,
  muted,
}: {
  items: DashboardStats['SessionsPerDay'];
  maxValue: number;
  primary: string;
  muted: string;
}) {
  if (items.length === 0) {
    return <Text style={[styles.emptyText, { color: muted }]}>Chưa có dữ liệu.</Text>;
  }

  return (
    <View style={styles.barChart}>
      {items.map((item) => (
        <View key={item.Date} style={styles.barColumn}>
          <Text style={[styles.barValue, { color: primary }]}>{item.Count}</Text>
          <View style={[styles.barTrack, { backgroundColor: `${primary}18` }]}>
            <View
              style={[
                styles.barFill,
                { backgroundColor: primary, height: `${Math.max((item.Count / maxValue) * 100, 8)}%` },
              ]}
            />
          </View>
          <Text style={[styles.barLabel, { color: muted }]}>{item.Date}</Text>
        </View>
      ))}
    </View>
  );
}

function AudienceDistribution({
  guest,
  loggedIn,
  total,
  guestColor,
  loggedColor,
  muted,
  text,
  card,
}: {
  guest: number;
  loggedIn: number;
  total: number;
  guestColor: string;
  loggedColor: string;
  muted: string;
  text: string;
  card: string;
}) {
  const guestRatio = total > 0 ? guest / total : 0;
  const loggedRatio = total > 0 ? loggedIn / total : 0;

  return (
    <View style={styles.audienceShell}>
      <View style={[styles.audienceHero, { backgroundColor: `${loggedColor}10`, borderColor: `${loggedColor}24` }]}>
        <View style={[styles.audienceOrb, { backgroundColor: card, borderColor: `${loggedColor}2E` }]}>
          <Text style={[styles.audienceOrbValue, { color: text }]}>{total}</Text>
          <Text style={[styles.audienceOrbLabel, { color: muted }]}>Sessions</Text>
        </View>
        <View style={styles.audienceLegend}>
          <View style={styles.audienceLegendRow}>
            <View style={[styles.legendDot, { backgroundColor: guestColor }]} />
            <Text style={[styles.audienceLegendText, { color: muted }]}>Khách</Text>
            <Text style={[styles.audienceLegendValue, { color: guestColor }]}>{Math.round(guestRatio * 100)}%</Text>
          </View>
          <View style={styles.audienceLegendRow}>
            <View style={[styles.legendDot, { backgroundColor: loggedColor }]} />
            <Text style={[styles.audienceLegendText, { color: muted }]}>Đăng nhập</Text>
            <Text style={[styles.audienceLegendValue, { color: loggedColor }]}>{Math.round(loggedRatio * 100)}%</Text>
          </View>
        </View>
      </View>

      <View style={styles.splitMeter}>
        <View style={[styles.splitSegment, { flex: Math.max(guest, total > 0 ? 0 : 1), backgroundColor: guestColor }]} />
        <View style={[styles.splitSegment, { flex: Math.max(loggedIn, total > 0 ? 0 : 1), backgroundColor: loggedColor }]} />
      </View>

      <View style={styles.audienceStatsRow}>
        <View style={[styles.audienceMiniCard, { backgroundColor: `${guestColor}12`, borderColor: `${guestColor}22` }]}>
          <Text style={[styles.audienceMiniLabel, { color: muted }]}>Guest</Text>
          <Text style={[styles.audienceMiniValue, { color: guestColor }]}>{guest}</Text>
        </View>
        <View style={[styles.audienceMiniCard, { backgroundColor: `${loggedColor}12`, borderColor: `${loggedColor}22` }]}>
          <Text style={[styles.audienceMiniLabel, { color: muted }]}>Signed-in</Text>
          <Text style={[styles.audienceMiniValue, { color: loggedColor }]}>{loggedIn}</Text>
        </View>
      </View>
    </View>
  );
}

function FilesHeatGrid({
  items,
  palette,
  text,
  muted,
}: {
  items: DashboardStats['FilesPerDayOfWeek'];
  palette: string[];
  text: string;
  muted: string;
}) {
  if (items.length === 0) {
    return <Text style={[styles.emptyText, { color: muted }]}>Chưa có dữ liệu</Text>;
  }

  const maxValue = Math.max(...items.map((item) => item.Count), 1);

  return (
    <View style={styles.heatGrid}>
      {items.map((item, index) => {
        const color = palette[index % palette.length];
        const alpha = 0.18 + (item.Count / maxValue) * 0.42;
        const fill = `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;

        return (
          <View key={item.Day} style={[styles.heatTile, { backgroundColor: fill, borderColor: `${color}28` }]}>
            <Text style={[styles.heatDay, { color: muted }]}>{item.Day}</Text>
            <Text style={[styles.heatCount, { color: text }]}>{item.Count}</Text>
          </View>
        );
      })}
    </View>
  );
}

function TopUsersPodium({
  items,
  primary,
  success,
  warning,
  muted,
  text,
  border,
}: {
  items: DashboardStats['TopUsers'];
  primary: string;
  success: string;
  warning: string;
  muted: string;
  text: string;
  border: string;
}) {
  if (items.length === 0) {
    return <Text style={[styles.emptyText, { color: muted }]}>Chưa có dữ liệu</Text>;
  }

  const [first, second, third, ...rest] = items;

  return (
    <View style={styles.podiumShell}>
      {first ? (
        <View style={[styles.podiumWinner, { backgroundColor: `${primary}12`, borderColor: `${primary}28` }]}>
          <View style={[styles.rankBadge, { backgroundColor: primary }]}>
            <Text style={styles.rankBadgeText}>#1</Text>
          </View>
          <Text style={[styles.podiumName, { color: text }]} numberOfLines={1}>{first.Name}</Text>
          <Text style={[styles.podiumValue, { color: primary }]}>{first.Count}</Text>
        </View>
      ) : null}

      <View style={styles.podiumRow}>
        {second ? (
          <View style={[styles.podiumMini, { backgroundColor: `${success}10`, borderColor: `${success}24` }]}>
            <Text style={[styles.podiumMiniRank, { color: success }]}>#2</Text>
            <Text style={[styles.podiumMiniName, { color: text }]} numberOfLines={1}>{second.Name}</Text>
            <Text style={[styles.podiumMiniValue, { color: success }]}>{second.Count}</Text>
          </View>
        ) : null}
        {third ? (
          <View style={[styles.podiumMini, { backgroundColor: `${warning}10`, borderColor: `${warning}24` }]}>
            <Text style={[styles.podiumMiniRank, { color: warning }]}>#3</Text>
            <Text style={[styles.podiumMiniName, { color: text }]} numberOfLines={1}>{third.Name}</Text>
            <Text style={[styles.podiumMiniValue, { color: warning }]}>{third.Count}</Text>
          </View>
        ) : null}
      </View>

      {rest.length > 0 ? (
        <View style={styles.rankList}>
          {rest.map((item, index) => (
            <View key={item.Name} style={[styles.rankRow, { borderColor: border }]}>
              <Text style={[styles.rankIndex, { color: muted }]}>{index + 4}</Text>
              <Text style={[styles.rankName, { color: text }]} numberOfLines={1}>{item.Name}</Text>
              <Text style={[styles.rankValue, { color: primary }]}>{item.Count}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function AdminDashboard() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const privateMenus = useAppStore((state) => state.privateMenus);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [animated, setAnimated] = useState<AnimatedMetrics>({
    TotalUsers: 0,
    TotalSessions: 0,
    TotalFiles: 0,
    TodaySessions: 0,
  });

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      const res = await dashboardService.getDashboard();
      if (mounted && !res.IsError && res.Data) {
        setStats(res.Data);
      }
      if (mounted) {
        setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!stats) return;

    let frame = 0;
    const start = Date.now();
    const duration = 1200;

    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setAnimated({
        TotalUsers: Math.round((stats.TotalUsers || 0) * eased),
        TotalSessions: Math.round((stats.TotalSessions || 0) * eased),
        TotalFiles: Math.round((stats.TotalFiles || 0) * eased),
        TodaySessions: Math.round((stats.TodaySessions || 0) * eased),
      });

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stats]);

  const visibleManageMenus = useMemo(
    () =>
      privateMenus
        .map((item) => ({
          id: item.Id,
          label: item.Name || item.Route || 'Menu',
          route: getMenuAppRoute(item),
          icon: getMenuIconName(item) as any,
        }))
        .filter(
          (item): item is { id: string; label: string; route: string; icon: any } =>
            !!item.route && (item.route.startsWith('/manage/system') || item.route.startsWith('/manage/report') || item.route === '/dashboard')
        ),
    [privateMenus]
  );

  const dashboardMenu = visibleManageMenus.length > 0 ? visibleManageMenus : MANAGE_MENU;
  const sessionsPerDay = (stats?.SessionsPerDay ?? []).slice(-7);
  const filesPerWeekday = stats?.FilesPerDayOfWeek ?? [];
  const topUsers = stats?.TopUsers ?? [];
  const guestSessions = stats?.GuestSessions ?? 0;
  const loggedInSessions = stats?.LoggedInSessions ?? 0;
  const audienceTotal = Math.max(guestSessions + loggedInSessions, 1);
  const sessionsMax = Math.max(...sessionsPerDay.map((item) => item.Count), 1);
  const weekdayPalette = [C.primary, C.accent, C.success, C.warning, C.pdf, C.docx, C.md];

  if (loading && !stats) {
    return (
      <AppScreen>
        <LoadingView message="Đang tải dashboard..." />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <AppHeader title="Dashboard" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.heroCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={styles.heroTop}>
            <View>
              <Text style={[styles.heroEyebrow, { color: C.textMuted }]}>Tổng quan hệ thống</Text>
              <Text style={[styles.heroTitle, { color: C.text }]}>
                Theo dõi session, file và người dùng
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/manage')}
              style={[styles.heroAction, { backgroundColor: `${C.primary}18`, borderColor: `${C.primary}33` }]}
            >
              <Ionicons name="grid-outline" size={16} color={C.primary} />
              <Text style={[styles.heroActionText, { color: C.primary }]}>Manage</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <ManageStatCard icon="chatbubbles" label="Tổng Sessions" value={animated.TotalSessions} color={C.primary} />
          <ManageStatCard icon="document" label="File đã xử lý" value={animated.TotalFiles} color={C.accent} />
          <ManageStatCard icon="people" label="Người dùng" value={animated.TotalUsers} color={C.success} />
          <ManageStatCard icon="today" label="Sessions hôm nay" value={animated.TodaySessions} color={C.warning} />
        </View>

        <View style={styles.chartGrid}>
          <View style={[styles.chartCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>Sessions theo ngày</Text>
            <SessionsBarChart items={sessionsPerDay} maxValue={sessionsMax} primary={C.primary} muted={C.textMuted} />
          </View>

          <View style={[styles.chartCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>Loại người dùng</Text>
            <AudienceDistribution
              guest={guestSessions}
              loggedIn={loggedInSessions}
              total={audienceTotal}
              guestColor={C.warning}
              loggedColor={C.primary}
              muted={C.textMuted}
              text={C.text}
              card={C.card}
            />
          </View>
        </View>

        <View style={styles.chartGrid}>
          <View style={[styles.chartCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>File xử lý theo thứ</Text>
            <FilesHeatGrid items={filesPerWeekday} palette={weekdayPalette} text={C.text} muted={C.textMuted} />
          </View>

          <View style={[styles.chartCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>Top users</Text>
            <TopUsersPodium
              items={topUsers}
              primary={C.primary}
              success={C.success}
              warning={C.warning}
              muted={C.textMuted}
              text={C.text}
              border={C.border}
            />
          </View>
        </View>

        <View style={[styles.chartCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.cardTitle, { color: C.text }]}>Truy cập nhanh</Text>
          <Text style={[styles.cardHint, { color: C.textMuted }]}>Lối vào các module manage chính</Text>
          <View style={styles.menuGrid}>
            {dashboardMenu.map((item) => (
              <ManageActionCard key={item.route} icon={item.icon} label={item.label} onPress={() => router.push(item.route as any)} />
            ))}
          </View>
        </View>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  heroCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroEyebrow: {
    fontSize: FontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  heroTitle: {
    marginTop: 4,
    fontSize: FontSize.lg,
    fontWeight: '800',
    lineHeight: 24,
    maxWidth: 280,
  },
  heroAction: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroActionText: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chartGrid: {
    gap: Spacing.md,
  },
  chartCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  cardHint: {
    fontSize: FontSize.xs,
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 170,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  barValue: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  barTrack: {
    width: '100%',
    height: 100,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: Radius.sm,
  },
  barLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
  audienceShell: {
    gap: Spacing.sm,
  },
  audienceHero: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  audienceOrb: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audienceOrbValue: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  audienceOrbLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  audienceLegend: {
    flex: 1,
    gap: 12,
  },
  audienceLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  audienceLegendText: {
    flex: 1,
    fontSize: FontSize.sm,
  },
  audienceLegendValue: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  splitMeter: {
    height: 18,
    borderRadius: Radius.full,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  splitSegment: {
    height: '100%',
  },
  audienceStatsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  audienceMiniCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    gap: 4,
  },
  audienceMiniLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  audienceMiniValue: {
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  heatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  heatTile: {
    width: '31%',
    minHeight: 92,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    justifyContent: 'space-between',
  },
  heatDay: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  heatCount: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  podiumShell: {
    gap: Spacing.sm,
  },
  podiumWinner: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 6,
  },
  rankBadge: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  rankBadgeText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  podiumName: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  podiumValue: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
  },
  podiumRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  podiumMini: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    gap: 4,
  },
  podiumMiniRank: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  podiumMiniName: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  podiumMiniValue: {
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  rankList: {
    gap: 8,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  rankIndex: {
    width: 22,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  rankName: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  rankValue: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
});
