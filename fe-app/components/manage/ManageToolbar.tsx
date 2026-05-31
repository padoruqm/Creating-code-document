import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, type ViewStyle } from 'react-native';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export interface ManageToolbarAction {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  active?: boolean;
}

export interface ManageFilterChipOption<T> {
  label: string;
  value: T;
}

export function ManageToolbar({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }, style]}>
      {children}
    </View>
  );
}

export function ManageToolbarActions({
  actions,
}: {
  actions: ManageToolbarAction[];
}) {
  return (
    <View style={styles.actionsRow}>
      {actions.map(({ key, ...action }) => (
        <ManageToolbarIconButton key={key} {...action} />
      ))}
    </View>
  );
}

export function ManageToolbarIconButton({
  icon,
  onPress,
  color,
  disabled = false,
  active = false,
}: Omit<ManageToolbarAction, 'key'>) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const tint = color ?? C.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.iconButton,
        {
          backgroundColor: active && !disabled ? tint : C.surface,
          borderColor: active && !disabled ? tint : C.border,
          opacity: disabled ? 0.48 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={16} color={active && !disabled ? '#FFFFFF' : disabled ? C.textMuted : tint} />
    </TouchableOpacity>
  );
}

export function ManageFilterChips<T>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ManageFilterChipOption<T>[];
  onChange: (value: T) => void;
}) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={styles.filterBlock}>
      <Text style={[styles.filterLabel, { color: C.textMuted }]}>{label}</Text>
      <View style={styles.chipsRow}>
        {options.map((option) => {
          const active = Object.is(option.value, value);
          return (
            <TouchableOpacity
              key={`${label}-${String(option.label)}-${String(option.value)}`}
              activeOpacity={0.82}
              onPress={() => onChange(option.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? `${C.primary}16` : C.surface,
                  borderColor: active ? C.primary : C.border,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: active ? C.primary : C.text }]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBlock: {
    gap: 8,
  },
  filterLabel: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  chipText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
});
