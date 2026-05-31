import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { HelperText, Text, TextInput } from 'react-native-paper';
import { DatePickerModal } from 'react-native-paper-dates';

interface AppDateFieldProps {
  label: string;
  value?: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  locale?: string;
  minDate?: Date;
  maxDate?: Date;
  clearable?: boolean;
}

function parseDate(value?: string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function formatDate(value?: string | null, locale: string = 'vi-VN') {
  const date = parseDate(value);
  return date ? new Intl.DateTimeFormat(locale).format(date) : '';
}

function toIsoDate(date?: Date) {
  if (!date) return null;
  return date.toISOString().slice(0, 10);
}

export function AppDateField({
  label,
  value,
  onChange,
  placeholder = 'Chọn ngày',
  disabled = false,
  helperText,
  errorText,
  locale = 'vi',
  minDate,
  maxDate,
  clearable = true,
}: AppDateFieldProps) {
  const [visible, setVisible] = useState(false);
  const selectedDate = useMemo(() => parseDate(value), [value]);
  const hasValue = !!value;

  const openModal = () => {
    if (disabled) return;
    setVisible(true);
  };

  return (
    <View style={styles.wrapper}>
      <Pressable onPress={openModal} disabled={disabled} accessibilityRole="button">
        <View pointerEvents="none">
          <TextInput
            mode="outlined"
            dense
            label={label}
            value={formatDate(value)}
            placeholder={placeholder}
            editable={false}
            disabled={disabled}
            error={!!errorText}
            right={<TextInput.Icon icon="calendar-month-outline" />}
          />
        </View>
      </Pressable>

      {clearable && hasValue ? (
        <Text variant="bodySmall" onPress={() => onChange(null)} style={styles.clearText}>
          Bỏ chọn ngày
        </Text>
      ) : null}

      {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
      {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}

      <DatePickerModal
        locale={locale}
        mode="single"
        visible={visible}
        date={selectedDate}
        validRange={{ startDate: minDate, endDate: maxDate }}
        onDismiss={() => setVisible(false)}
        onConfirm={({ date }) => {
          setVisible(false);
          onChange(toIsoDate(date));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 2,
  },
  clearText: {
    marginTop: 4,
    opacity: 0.75,
  },
});
