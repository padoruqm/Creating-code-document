import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { PortalNewsItem } from '@/features/portal/utils';
import { formatPortalDate } from '@/features/portal/utils';
import { resolveMediaUrl } from '@/utils/media';

interface PortalNewsCardProps {
  item: PortalNewsItem;
  onPress: () => void;
  featured?: boolean;
  compact?: boolean;
}

export function PortalNewsCard({
  item,
  onPress,
  featured = false,
  compact = false,
}: PortalNewsCardProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const thumbnail = resolveMediaUrl(item.thumbnail);

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: 'rgba(255,255,255,0.84)',
          borderColor: featured ? 'rgba(125,211,252,0.62)' : 'rgba(255,255,255,0.88)',
        },
      ]}
    >
      <View style={styles.thumbWrap}>
        {item.IsTypical ? (
          <View style={styles.typicalBadge}>
            <Text style={styles.typicalBadgeText}>Nổi bật</Text>
          </View>
        ) : null}

        {thumbnail ? (
          <Image source={{ uri: thumbnail }} style={styles.thumbImage} resizeMode="cover" />
        ) : (
          <Image
            source={require('@/assets/images/portal/banner/banner1.png')}
            style={styles.thumbImage}
            resizeMode="cover"
          />
        )}
      </View>

      <View style={styles.body}>
        {item.MasterData?.Name ? (
          <Text style={styles.category}>{item.MasterData.Name}</Text>
        ) : null}

        <Text style={styles.title} numberOfLines={compact ? 2 : 3}>
          {item.Title}
        </Text>

        <Text style={styles.excerpt} numberOfLines={compact ? 2 : 4}>
          {item.excerpt || item.Author || ''}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.meta} numberOfLines={1}>
          {item.Author || 'Admin'}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {formatPortalDate(item.ActiveAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 6,
  },
  thumbWrap: {
    position: 'relative',
    height: 180,
    backgroundColor: '#EFF6FF',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  typicalBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    zIndex: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.45)',
    backgroundColor: 'rgba(245,158,11,0.96)',
  },
  typicalBadgeText: {
    color: '#FFF7ED',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 8,
  },
  category: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(26,115,232,0.08)',
    color: '#1A73E8',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: '#1E293B',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  excerpt: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 'auto',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  meta: {
    flex: 1,
    color: '#94A3B8',
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
});
