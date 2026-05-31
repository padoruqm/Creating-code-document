import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Checkbox, HelperText, Text } from 'react-native-paper';

interface AppCheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  description?: string;
  helperText?: string;
  errorText?: string;
}

export function AppCheckboxField({
  label,
  checked,
  onChange,
  disabled = false,
  description,
  helperText,
  errorText,
}: AppCheckboxFieldProps) {
  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        activeOpacity={0.82}
        disabled={disabled}
        onPress={() => onChange(!checked)}
        style={styles.row}
      >
        <Checkbox status={checked ? 'checked' : 'unchecked'} disabled={disabled} />
        <View style={styles.textBlock}>
          <Text variant="bodyMedium">{label}</Text>
          {description ? <Text variant="bodySmall">{description}</Text> : null}
        </View>
      </TouchableOpacity>
      {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
      {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
});
