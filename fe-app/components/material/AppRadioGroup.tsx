import React from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, RadioButton, Text } from 'react-native-paper';

export interface RadioOption<T extends string | number> {
  label: string;
  value: T;
}

interface AppRadioGroupProps<T extends string | number> {
  label?: string;
  value: T;
  options: RadioOption<T>[];
  onChange: (value: T) => void;
  helperText?: string;
  errorText?: string;
}

export function AppRadioGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
  helperText,
  errorText,
}: AppRadioGroupProps<T>) {
  return (
    <View style={styles.wrapper}>
      {label ? <Text variant="labelMedium">{label}</Text> : null}
      <RadioButton.Group onValueChange={(next) => onChange(next as T)} value={String(value)}>
        {options.map((option) => (
          <RadioButton.Item
            key={String(option.value)}
            label={option.label}
            value={String(option.value)}
            mode="android"
            position="leading"
            style={styles.item}
          />
        ))}
      </RadioButton.Group>
      {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
      {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 2,
  },
  item: {
    paddingHorizontal: 0,
  },
});
