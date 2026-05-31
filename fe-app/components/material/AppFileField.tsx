import * as DocumentPicker from 'expo-document-picker';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, HelperText, Text } from 'react-native-paper';

export interface SelectedFileItem {
  name: string;
  uri: string;
  mimeType?: string | null;
  size?: number;
}

interface AppFileFieldProps {
  label: string;
  value: SelectedFileItem[];
  onChange: (files: SelectedFileItem[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  accept?: string | string[];
}

export function AppFileField({
  label,
  value,
  onChange,
  multiple = false,
  disabled = false,
  helperText,
  errorText,
  accept = '*/*',
}: AppFileFieldProps) {
  const handlePick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: accept,
      multiple,
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    const files = result.assets.map((item) => ({
      name: item.name,
      uri: item.uri,
      mimeType: item.mimeType,
      size: item.size,
    }));

    onChange(multiple ? [...value, ...files] : files);
  };

  return (
    <View style={styles.wrapper}>
      <Text variant="labelMedium">{label}</Text>
      <Button mode="outlined" icon="paperclip" onPress={handlePick} disabled={disabled}>
        Chon tep
      </Button>
      {value.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chips}>
            {value.map((file) => (
              <Chip key={`${file.name}-${file.uri}`} onClose={() => onChange(value.filter((item) => item.uri !== file.uri))}>
                {file.name}
              </Chip>
            ))}
          </View>
        </ScrollView>
      ) : null}
      {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
      {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
  },
});
