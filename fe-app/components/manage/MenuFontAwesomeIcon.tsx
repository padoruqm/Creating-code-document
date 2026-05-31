import { FontAwesome6 } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontSize } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type FontAwesome6WithLookup = typeof FontAwesome6 & {
  hasIcon?: (name: string, style?: 'solid') => boolean;
};

const fontAwesome6 = FontAwesome6 as FontAwesome6WithLookup;

export function MenuFontAwesomeIcon({
  name,
  size = 16,
}: {
  name?: string | null;
  size?: number;
}) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const iconName = name?.trim().replace(/^fa-/, '');

  if (!iconName) {
    return <Text style={[styles.placeholder, { color: C.textMuted }]}>-</Text>;
  }

  if (fontAwesome6.hasIcon?.(iconName, 'solid')) {
    return (
      <View style={styles.iconWrap}>
        <FontAwesome6
          name={iconName as any}
          size={size}
          color={C.primary}
          solid
        />
      </View>
    );
  }

  return (
    <View style={styles.iconWrap}>
      <FontAwesome6 name="circle-question" size={size} color={C.textMuted} solid />
    </View>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    minHeight: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});
