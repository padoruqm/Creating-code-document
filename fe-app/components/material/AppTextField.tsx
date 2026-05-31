import React from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';

interface AppTextFieldProps extends React.ComponentProps<typeof TextInput> {
  helperText?: string;
  errorText?: string;
}

export function AppTextField({
  helperText,
  errorText,
  mode = 'outlined',
  dense = true,
  ...props
}: AppTextFieldProps) {
  return (
    <View style={styles.wrapper}>
      <TextInput mode={mode} dense={dense} error={!!errorText || props.error} {...props} />
      {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
      {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 2,
  },
});
