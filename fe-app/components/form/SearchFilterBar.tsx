import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Searchbar } from 'react-native-paper';
import { Colors, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface SearchFilterBarProps {
  value: string;
  onChangeText: (value: string) => void;
  onSubmitEditing?: () => void;
  placeholder?: string;
  rightNode?: React.ReactNode;
  style?: ViewStyle;
}

export function SearchFilterBar({
  value,
  onChangeText,
  onSubmitEditing,
  placeholder = 'Tìm kiếm...',
  rightNode,
  style,
}: SearchFilterBarProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={[styles.wrap, style]}>
      <Searchbar
        mode="bar"
        style={[styles.input, { backgroundColor: C.surface, borderColor: C.border }]}
        inputStyle={{ color: C.text }}
        elevation={0}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
      />
      {rightNode}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    borderRadius: Radius.md,
    borderWidth: 1,
    minHeight: 48,
  },
});
