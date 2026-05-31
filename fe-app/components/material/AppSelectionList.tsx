import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Checkbox, Divider, HelperText, RadioButton, Text, TouchableRipple } from 'react-native-paper';

export interface SelectionOption {
  key: string;
  title: string;
  subtitle?: string;
  selected: boolean;
  level?: number;
}

interface AppSelectionListProps {
  title?: string;
  options: SelectionOption[];
  onToggle: (key: string) => void;
  mode?: 'single' | 'multiple';
  emptyText?: string;
  helperText?: string;
}

export function AppSelectionList({
  title,
  options,
  onToggle,
  mode = 'multiple',
  emptyText = 'Không có dữ liệu',
  helperText,
}: AppSelectionListProps) {
  return (
    <View style={styles.wrapper}>
      {title ? <Text variant="titleMedium">{title}</Text> : null}
      <View style={styles.list}>
        {options.length === 0 ? (
          <Text variant="bodyMedium">{emptyText}</Text>
        ) : (
          options.map((option, index) => (
            <View key={option.key}>
              <TouchableRipple onPress={() => onToggle(option.key)}>
                <View style={[styles.row, { paddingLeft: 12 + (option.level ?? 0) * 18 }]}>
                  {mode === 'multiple' ? (
                    <Checkbox status={option.selected ? 'checked' : 'unchecked'} />
                  ) : (
                    <RadioButton value={option.key} status={option.selected ? 'checked' : 'unchecked'} />
                  )}
                  <View style={styles.textBlock}>
                    <Text variant="bodyMedium">{option.title}</Text>
                    {option.subtitle ? <Text variant="bodySmall">{option.subtitle}</Text> : null}
                  </View>
                </View>
              </TouchableRipple>
              {index < options.length - 1 ? <Divider /> : null}
            </View>
          ))
        )}
      </View>
      {helperText ? <HelperText type="info">{helperText}</HelperText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  list: {
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
});
