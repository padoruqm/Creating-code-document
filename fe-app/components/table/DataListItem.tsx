import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Surface, TouchableRipple } from 'react-native-paper';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface DataListItemProps {
  title: string;
  subtitle?: string;
  meta?: string;
  badges?: { label: string; color?: string }[];
  onPress?: () => void;
  onLongPress?: () => void;
  trailing?: React.ReactNode;
}

export function DataListItem({
  title,
  subtitle,
  meta,
  badges = [],
  onPress,
  onLongPress,
  trailing,
}: DataListItemProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <Surface
      mode="flat"
      style={[
        styles.surface,
        {
          backgroundColor: C.card,
          borderColor: C.border,
          shadowColor: scheme === 'dark' ? '#000000' : C.primary,
        },
      ]}
    >
      <TouchableRipple
        disabled={!onPress}
        onPress={onPress}
        onLongPress={onLongPress}
        rippleColor={`${C.primary}14`}
        borderless={false}
        style={styles.touchable}
      >
        <View style={styles.card}>
          <View style={styles.main}>
            <Text style={[styles.title, { color: C.text }]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: C.textMuted }]} numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
            {meta ? (
              <Text style={[styles.meta, { color: C.textMuted }]} numberOfLines={1}>
                {meta}
              </Text>
            ) : null}
            {badges.length > 0 ? (
              <View style={styles.badges}>
                {badges.map((badge) => {
                  const tint = badge.color ?? C.primary;

                  return (
                    <View
                      key={`${badge.label}-${badge.color ?? 'default'}`}
                      style={[styles.badge, { backgroundColor: `${tint}18`, borderColor: `${tint}30` }]}
                    >
                      <Text style={[styles.badgeText, { color: tint }]}>{badge.label}</Text>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </View>
          {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
        </View>
      </TouchableRipple>
    </Surface>
  );
}

const styles = StyleSheet.create({
  surface: {
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: Radius.lg,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  touchable: {
    borderRadius: Radius.lg,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: Spacing.md,
  },
  main: {
    flex: 1,
    gap: 5,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: '800',
    lineHeight: 20,
  },
  subtitle: {
    fontSize: FontSize.sm,
    lineHeight: 19,
  },
  meta: {
    fontSize: FontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    fontWeight: '700',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  trailing: {
    justifyContent: 'center',
  },
});
