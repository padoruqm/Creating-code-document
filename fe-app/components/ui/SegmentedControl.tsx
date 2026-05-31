import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Radius, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export interface SegmentOption<T = number> {
  label: string;
  value: T;
  color?: string;
}

interface SegmentedControlProps<T = number> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
}

export function SegmentedControl<T = number>({ options, value, onChange }: SegmentedControlProps<T>) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={[styles.row, { backgroundColor: C.card, borderColor: C.border }]}>
      {options.map((opt) => {
        const active = opt.value === value;
        const accent = opt.color ?? C.primary;
        return (
          <TouchableOpacity
            key={String(opt.value)}
            onPress={() => onChange(opt.value)}
            activeOpacity={0.8}
            style={[
              styles.item,
              active && { backgroundColor: accent + '22', borderColor: accent, borderWidth: 1 },
            ]}
          >
            <Text style={[styles.label, { color: active ? accent : C.textMuted }]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row:   { flexDirection: 'row', borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden', padding: 4, gap: 4 },
  item:  { flex: 1, paddingVertical: 8, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: FontSize.sm, fontWeight: '600' },
});
