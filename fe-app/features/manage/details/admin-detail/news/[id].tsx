import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { FormField } from '@/components/form/FormField';
import { AppCheckboxField, AppDateField, AppRichHtmlEditor, AppSelectField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysMasterData } from '@/models/master-data';
import type { SysNews } from '@/models/news';
import { masterDataService } from '@/services/master-data.service';
import { newsService } from '@/services/news.service';
import { getManageDetailRoute } from '@/utils/app-routes';

function normalizeDate(value?: string | null) {
  if (!value) return new Date().toISOString().slice(0, 10);
  return value.slice(0, 10);
}

export default function AdminNewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [categories, setCategories] = useState<SysMasterData[]>([]);
  const [form, setForm] = useState<Partial<SysNews>>({
    MasterDataId: undefined,
    Title: '',
    Description: '',
    Content: '',
    Author: '',
    ActiveAt: normalizeDate(),
    View: 0,
    IsTypical: false,
    IsShow: true,
    IsCheck: false,
    IsCensor: false,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const [categoryRes, detailRes] = await Promise.all([
        masterDataService.getMasterData({ Type: 'NEWS_TYPE', Skip: 0, Take: 100 }),
        isNew ? Promise.resolve(null) : newsService.getNewsById(id),
      ]);

      if (!categoryRes.IsError && categoryRes.Data) {
        setCategories(categoryRes.Data);
      }

      if (detailRes && !detailRes.IsError && detailRes.Data) {
        setForm({
          ...detailRes.Data,
          ActiveAt: normalizeDate(detailRes.Data.ActiveAt),
        });
      } else if (detailRes?.IsError) {
        Alert.alert('Lỗi', detailRes.Message || 'Không thể tải tin tức.');
      }

      setLoading(false);
    };

    load();
  }, [id, isNew]);

  const categoryOptions = useMemo(
    () => categories.map((item) => ({
      label: item.Name || item.Code || 'Loai tin',
      value: item.Id,
      description: item.Description || item.Value || undefined,
    })),
    [categories]
  );

  const updateField = (key: keyof SysNews) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: key === 'View' ? Number(value) || 0 : value }));
  };

  const updateBoolean = (key: keyof SysNews) => (value: boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveNews = async () => {
    if (!form.MasterDataId || !form.Title?.trim() || !form.Author?.trim()) {
      Alert.alert('Lỗi', 'Loại tin, tiêu đề và tác giả là bắt buộc.');
      return;
    }

    setSaving(true);
    const response = isNew
      ? await newsService.createNews(form)
      : await newsService.updateNews({ ...form, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu tin tức.');
      return;
    }

    if (isNew) {
      router.replace(getManageDetailRoute('sys-new', response.Data.Id));
      return;
    }

    setForm({
      ...response.Data,
      ActiveAt: normalizeDate(response.Data.ActiveAt),
    });
    Alert.alert('Thành công', response.Message || 'Lưu tin tức thành công.');
  };

  const handleDelete = async () => {
    if (isNew || !id) return;

    const response = await newsService.deleteNews(id);
    setShowDelete(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa tin tức.');
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã xóa tin tức.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải tin tức..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo tin tức' : 'Chi tiết tin tức'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <AppSelectField
            label="Loại tin tức"
            value={form.MasterDataId ?? null}
            onChange={(value) => setForm((prev) => ({ ...prev, MasterDataId: value ?? undefined }))}
            options={categoryOptions}
            placeholder="Chọn loại tin tức"
            searchable
          />
          <FormField label="Tiêu đề " value={form.Title ?? ''} onChangeText={updateField('Title')} />
          <FormField label="Tác giả" value={form.Author ?? ''} onChangeText={updateField('Author')} />
          <AppDateField
            label="Ngày đăng"
            value={form.ActiveAt ? String(form.ActiveAt) : null}
            onChange={(value) => setForm((prev) => ({ ...prev, ActiveAt: value ?? normalizeDate() }))}
          />
          <FormField label="Lượt xem" value={String(form.View ?? 0)} onChangeText={updateField('View')} keyboardType="numeric" />
          <FormField
            label="Mô tả"
            value={form.Description ?? ''}
            onChangeText={updateField('Description')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
          <AppRichHtmlEditor
            label="Nội dung"
            value={form.Content ?? ''}
            onChange={(nextValue) => setForm((prev) => ({ ...prev, Content: nextValue }))}
            placeholder="Soạn nội dung tin tức..."
            helperText="Nội dung được lưu dưới dạng HTML và hiển thị lại ở portal news detail."
            minHeight={300}
          />
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <AppCheckboxField label="Tin nổi bật" checked={!!form.IsTypical} onChange={updateBoolean('IsTypical')} />
          <AppCheckboxField label="Hiển thị" checked={!!form.IsShow} onChange={updateBoolean('IsShow')} />
          <AppCheckboxField label="Đã kiểm tra" checked={!!form.IsCheck} onChange={updateBoolean('IsCheck')} />
          <AppCheckboxField label="Đã kiểm duyệt" checked={!!form.IsCensor} onChange={updateBoolean('IsCensor')} />
        </View>

        <View style={styles.actions}>
          <Button label="Lưu tin tức" onPress={saveNews} loading={saving} fullWidth />
          {!isNew ? <Button label="Xóa tin tức" onPress={() => setShowDelete(true)} variant="danger" fullWidth /> : null}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa tin tức?"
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
