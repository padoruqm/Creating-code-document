import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { FormField } from '@/components/form/FormField';
import { AppCheckboxField, AppSelectField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysMasterData } from '@/models/master-data';
import { masterDataService } from '@/services/master-data.service';
import { getManageDetailRoute } from '@/utils/app-routes';

export default function AdminMasterDataDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [options, setOptions] = useState<SysMasterData[]>([]);
  const [form, setForm] = useState<Partial<SysMasterData>>({
    Code: '',
    Name: '',
    Type: '',
    Value: '',
    Description: '',
    IsActive: true,
    IsParent: false,
    IsMain: false,
    Index: 0,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const [optionRes, detailRes] = await Promise.all([
        masterDataService.getMasterData({ Skip: 0, Take: 200 }),
        isNew ? Promise.resolve(null) : masterDataService.getMasterDataById(id),
      ]);

      if (!optionRes.IsError && optionRes.Data) {
        setOptions(optionRes.Data);
      }

      if (detailRes && !detailRes.IsError && detailRes.Data) {
        setForm(detailRes.Data);
      } else if (detailRes?.IsError) {
        Alert.alert('Lỗi', detailRes.Message || 'Không thể tải master data.');
      }

      setLoading(false);
    };

    load();
  }, [id, isNew]);

  const selectableOptions = useMemo(
    () => options.filter((item) => item.Id !== id),
    [id, options]
  );

  const selectOptions = useMemo(
    () => selectableOptions.map((item) => ({
      label: item.Name || item.Code || 'Dữ liệu',
      value: item.Id,
      description: item.Type || item.Value || undefined,
    })),
    [selectableOptions]
  );

  const updateField = (key: keyof SysMasterData) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: key === 'Index' ? Number(value) || 0 : value }));
  };

  const updateBoolean = (key: keyof SysMasterData) => (value: boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveMasterData = async () => {
    if (!form.Code?.trim() || !form.Name?.trim()) {
      Alert.alert('Lỗi', 'Code và tên dữ liệu là bắt buộc.');
      return;
    }

    setSaving(true);
    const response = isNew
      ? await masterDataService.createMasterData(form)
      : await masterDataService.updateMasterData({ ...form, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu master data.');
      return;
    }

    if (isNew) {
      router.replace(getManageDetailRoute('master-datum', response.Data.Id));
      return;
    }

    setForm(response.Data);
    Alert.alert('Thành công', response.Message || 'Lưu master data thành công.');
  };

  const handleDelete = async () => {
    if (isNew || !id) return;

    const response = await masterDataService.deleteMasterData(id);
    setShowDelete(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa master data.');
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã xóa master data.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải master data..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo master data' : 'Chi tiết master data'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField label="Code" value={form.Code ?? ''} onChangeText={updateField('Code')} />
          <FormField label="Tên dữ liệu" value={form.Name ?? ''} onChangeText={updateField('Name')} />
          <FormField label="Type" value={form.Type ?? ''} onChangeText={updateField('Type')} />
          <FormField label="Value" value={form.Value ?? ''} onChangeText={updateField('Value')} />
          <FormField label="Index" value={String(form.Index ?? 0)} onChangeText={updateField('Index')} keyboardType="numeric" />
          <FormField
            label="Mô tả"
            value={form.Description ?? ''}
            onChangeText={updateField('Description')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
          <AppSelectField
            label="Parent"
            value={form.ParentId ?? null}
            onChange={(value) => setForm((prev) => ({ ...prev, ParentId: value ?? undefined }))}
            options={selectOptions}
            placeholder="Chon parent"
            searchable
            clearable
            emptyLabel="Không có"
          />
          <AppSelectField
            label="Main"
            value={form.MainId ?? null}
            onChange={(value) => setForm((prev) => ({ ...prev, MainId: value ?? undefined }))}
            options={selectOptions}
            placeholder="Chon main"
            searchable
            clearable
            emptyLabel="Không có"
          />
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <AppCheckboxField label="La nhom cha" checked={!!form.IsParent} onChange={updateBoolean('IsParent')} />
          <AppCheckboxField label="La dữ liệu chinh" checked={!!form.IsMain} onChange={updateBoolean('IsMain')} />
          <AppCheckboxField label="Kich hoat" checked={!!form.IsActive} onChange={updateBoolean('IsActive')} />
        </View>

        <View style={styles.actions}>
          <Button label="Lưu dữ liệu" onPress={saveMasterData} loading={saving} fullWidth />
          {!isNew ? <Button label="Xóa dữ liệu" onPress={() => setShowDelete(true)} variant="danger" fullWidth /> : null}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa master data?"
        message="Hành động này không thể hoàn tác."
        onConfirm={handleDelete}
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
