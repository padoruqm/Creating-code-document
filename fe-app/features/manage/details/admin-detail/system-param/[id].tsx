import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { FormField } from '@/components/form/FormField';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysParam } from '@/models/system';
import { systemParamService } from '@/services/system-param.service';
import { getManageDetailRoute } from '@/utils/app-routes';

export default function AdminSystemParamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [form, setForm] = useState<Partial<SysParam>>({
    Code: '',
    Name: '',
    Value: '',
    Description: '',
  });

  useEffect(() => {
    const load = async () => {
      if (isNew) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const response = await systemParamService.getParamById(id);
      if (!response.IsError && response.Data) {
        setForm(response.Data);
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể tải tham số.');
      }
      setLoading(false);
    };

    load();
  }, [id, isNew]);

  const updateField = (key: keyof SysParam) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveParam = async () => {
    if (!form.Code?.trim() || !form.Name?.trim()) {
      Alert.alert('Lỗi', 'Code và tên tham số là bắt buộc.');
      return;
    }

    setSaving(true);
    const response = isNew
      ? await systemParamService.createParam(form)
      : await systemParamService.updateParam({ ...form, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu tham số.');
      return;
    }

    if (isNew) {
      router.replace(getManageDetailRoute('configuration', response.Data.Id));
      return;
    }

    setForm(response.Data);
    Alert.alert('Thành công', response.Message || 'Lưu tham số thành công.');
  };

  const deleteParam = async () => {
    if (isNew || !id) return;

    const response = await systemParamService.deleteParam(id);
    setShowDelete(false);
    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa tham số.');
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã xóa tham số.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải tham số..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo tham số' : 'Chi tiết tham số'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField label="Code" value={form.Code ?? ''} onChangeText={updateField('Code')} />
          <FormField label="Ten tham số" value={form.Name ?? ''} onChangeText={updateField('Name')} />
          <FormField
            label="Giá trị"
            value={form.Value ?? ''}
            onChangeText={updateField('Value')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
          <FormField
            label="Mô tả"
            value={form.Description ?? ''}
            onChangeText={updateField('Description')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
        </View>

        <View style={styles.actions}>
          <Button label="Lưu tham số" onPress={saveParam} loading={saving} fullWidth />
          {!isNew ? <Button label="Xóa tham số" onPress={() => setShowDelete(true)} variant="danger" fullWidth /> : null}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa tham số?"
        message="Hành động này không thể hoàn tác"
        onConfirm={deleteParam}
        onCancel={() => setShowDelete(false)}
        danger
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  actions: {
    gap: Spacing.sm,
  },
});
