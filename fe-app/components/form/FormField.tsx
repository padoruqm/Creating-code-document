import React from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';
import { Colors, FontSize, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface FormFieldProps extends Omit<React.ComponentProps<typeof TextInput>, 'error'> {
  label: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightNode?: React.ReactNode;
}

export function FormField({
  label,
  error,
  leftIcon,
  rightNode,
  style,
  ...inputProps
}: FormFieldProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const multiline = !!inputProps.multiline;

  return (
    <View style={styles.wrapper}>
      <TextInput
        {...inputProps}
        mode="outlined"
        label={label}
        error={!!error}
        style={[styles.input, multiline ? styles.multilineInput : undefined, style]}
        contentStyle={[
          { color: C.text, backgroundColor: C.surface },
          multiline ? styles.multilineContent : undefined,
        ]}
        outlineStyle={{ borderRadius: Radius.md, borderColor: error ? C.error : C.border }}
        activeOutlineColor={error ? C.error : C.primary}
        placeholderTextColor={C.textMuted}
        left={leftIcon ? <TextInput.Icon icon={() => leftIcon} forceTextInputFocus={false} /> : undefined}
        right={rightNode ? <TextInput.Icon icon={() => rightNode} forceTextInputFocus={false} /> : undefined}
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  input: {
    fontSize: FontSize.md,
  },
  multilineInput: {
    minHeight: 96,
  },
  multilineContent: {
    minHeight: 96,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
});
