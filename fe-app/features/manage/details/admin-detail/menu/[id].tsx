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
import type { SysMenu } from '@/models/system';
import { menuService } from '@/services/menu.service';
import { getManageDetailRoute } from '@/utils/app-routes';

export default function AdminMenuDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [allMenus, setAllMenus] = useState<SysMenu[]>([]);
  const [form, setForm] = useState<Partial<SysMenu>>({
    Code: '',
    Name: '',
    Description: '',
    Route: '',
    Icon: '',
    Api: '',
    Module: 0,
    Order: 0,
    IsParent: false,
    IsShow: true,
    IsCheck: false,
    IsPermit: false,
    IsExternal: false,
    IsActive: true,
    ParentId: undefined,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const menusRes = await menuService.getMenus();
      if (!menusRes.IsError && menusRes.Data) {
        setAllMenus(menusRes.Data.filter((item) => item.Id !== id));
      }

      if (!isNew) {
        const response = await menuService.getMenuById(id);
        if (!response.IsError && response.Data) {
          setForm(response.Data);
        } else {
          Alert.alert('Lỗi', response.Message || 'Không thể tải menu.');
        }
      }

      setLoading(false);
    };

    load();
  }, [id, isNew]);

  const parentOptions = useMemo(
    () => allMenus.map((item) => ({
      label: item.Name || item.Code || 'Menu',
      value: item.Id,
      description: item.Route || item.Code || undefined,
    })),
    [allMenus]
  );

  const updateField = (key: keyof SysMenu) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateBoolean = (key: keyof SysMenu) => (value: boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveMenu = async () => {
    if (!form.Name?.trim()) {
      Alert.alert('Lỗi', 'Tên menu là bắt buộc.');
      return;
    }

    const payload = {
      ...form,
      Module: Number(form.Module ?? 0),
      Order: Number(form.Order ?? 0),
    };

    setSaving(true);
    const response = isNew
      ? await menuService.createMenu(payload)
      : await menuService.updateMenu({ ...payload, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu menu.');
      return;
    }

    if (isNew) {
      router.replace(getManageDetailRoute('menu', response.Data.Id));
      return;
    }

    setForm(response.Data);
    Alert.alert('Thành công', response.Message || 'Lưu menu thành công.');
  };

  const deleteMenu = async () => {
    if (isNew || !id) return;

    const response = await menuService.deleteMenu(id);
    setShowDelete(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa menu.');
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã xóa menu.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải menu..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo menu' : 'Chi tiết menu'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField label="Code" value={form.Code ?? ''} onChangeText={updateField('Code')} />
          <FormField label="Tên menu" value={form.Name ?? ''} onChangeText={updateField('Name')} />
          <FormField label="Mô tả" value={form.Description ?? ''} onChangeText={updateField('Description')} multiline />
          <FormField label="Route" value={form.Route ?? ''} onChangeText={updateField('Route')} autoCapitalize="none" />
          <FormField label="Icon" value={form.Icon ?? ''} onChangeText={updateField('Icon')} autoCapitalize="none" />
          <FormField label="API" value={form.Api ?? ''} onChangeText={updateField('Api')} autoCapitalize="none" />
          <FormField
            label="Module"
            keyboardType="number-pad"
            value={String(form.Module ?? 0)}
            onChangeText={updateField('Module')}
          />
          <FormField
            label="Order"
            keyboardType="number-pad"
            value={String(form.Order ?? 0)}
            onChangeText={updateField('Order')}
          />
          <AppSelectField
            label="Parent menu"
            value={form.ParentId ?? null}
            onChange={(value) => setForm((prev) => ({ ...prev, ParentId: value ?? undefined }))}
            options={parentOptions}
            placeholder="Chọn menu cha"
            searchable
            clearable
            emptyLabel="Không có"
          />
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <AppCheckboxField label="Kích hoạt" checked={!!form.IsActive} onChange={updateBoolean('IsActive')} />
          <AppCheckboxField label="Là menu cha" checked={!!form.IsParent} onChange={updateBoolean('IsParent')} />
          <AppCheckboxField label="Hiển thị" checked={!!form.IsShow} onChange={updateBoolean('IsShow')} />
          <AppCheckboxField label="Cho phép check" checked={!!form.IsCheck} onChange={updateBoolean('IsCheck')} />
          <AppCheckboxField label="Bắt buộc quyền" checked={!!form.IsPermit} onChange={updateBoolean('IsPermit')} />
          <AppCheckboxField label="Mở ngoài app" checked={!!form.IsExternal} onChange={updateBoolean('IsExternal')} />
        </View>

        <View style={styles.actions}>
          <Button label="Lưu menu" onPress={saveMenu} loading={saving} fullWidth />
          {!isNew ? <Button label="Xóa menu" onPress={() => setShowDelete(true)} variant="danger" fullWidth /> : null}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa menu?"
        message="Hành động này không thể hoàn tác."
        onConfirm={deleteMenu}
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
