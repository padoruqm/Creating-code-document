import React from 'react';
import { StyleSheet } from 'react-native';
import { Button, Dialog, Paragraph, Portal, Text } from 'react-native-paper';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export function ConfirmDialog({
  visible, title, message, confirmLabel = 'Xác nhận', cancelLabel = 'Hủy',
  onConfirm, onCancel, danger = false,
}: ConfirmDialogProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onCancel} style={[styles.card, { backgroundColor: C.card }]}>
        <Dialog.Title><Text style={{ color: C.text }}>{title}</Text></Dialog.Title>
        {message ? (
          <Dialog.Content>
            <Paragraph style={{ color: C.textMuted }}>{message}</Paragraph>
          </Dialog.Content>
        ) : null}
        <Dialog.Actions>
          <Button onPress={onCancel} textColor={C.textMuted}>{cancelLabel}</Button>
          <Button onPress={onConfirm} textColor={danger ? C.error : C.primary}>{confirmLabel}</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.md,
  },
});
