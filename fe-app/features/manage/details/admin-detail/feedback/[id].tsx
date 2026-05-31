import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppCheckboxField, AppSelectField, AppTextField } from '@/components/material';
import { LoadingView } from '@/components/ui/LoadingView';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysMasterData } from '@/models/master-data';
import type { SysFeedback } from '@/models/feedback';
import { feedbackService } from '@/services/feedback.service';
import { masterDataService } from '@/services/master-data.service';

const defaultForm: SysFeedback = {
  Id: '',
  FullName: '',
  Email: '',
  Content: '',
  Star: 5,
  DisplayOrder: 0,
  IsRecommend: true,
  IsShowPortal: false,
  IsAnonymous: false,
  CreatedAt: new Date().toISOString(),
};

export default function AdminFeedbackDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [types, setTypes] = useState<SysMasterData[]>([]);
  const [statuses, setStatuses] = useState<SysMasterData[]>([]);
  const [targets, setTargets] = useState<SysMasterData[]>([]);
  const [form, setForm] = useState<SysFeedback>(defaultForm);

  useEffect(() => {
    let mounted = true;

    const loadLookups = async () => {
      const [typesRes, statusesRes, targetsRes] = await Promise.all([
        masterDataService.getMasterData({ Type: 'FEEDBACK_TYPE', Skip: 0, Take: 200 }),
        masterDataService.getMasterData({ Type: 'FEEDBACK_STATUS', Skip: 0, Take: 200 }),
        masterDataService.getMasterData({ Type: 'FEEDBACK_TARGET', Skip: 0, Take: 200 }),
      ]);

      if (!mounted) return;
      if (!typesRes.IsError && typesRes.Data) setTypes(typesRes.Data);
      if (!statusesRes.IsError && statusesRes.Data) setStatuses(statusesRes.Data);
      if (!targetsRes.IsError && targetsRes.Data) setTargets(targetsRes.Data);
    };

    loadLookups();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (isNew) return;

    let mounted = true;

    const load = async () => {
      setLoading(true);
      const response = await feedbackService.getFeedbackById(id);

      if (!mounted) return;

      if (!response.IsError && response.Data) {
        setForm(response.Data);
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể tải chi tiết feedback.');
      }

      setLoading(false);
    };

    load();
    return () => {
      mounted = false;
    };
  }, [id, isNew]);

  const typeOptions = useMemo(
    () => types.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id })),
    [types]
  );
  const statusOptions = useMemo(
    () => statuses.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id })),
    [statuses]
  );
  const targetOptions = useMemo(
    () => targets.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id })),
    [targets]
  );

  const updateField = <K extends keyof SysFeedback>(key: K, value: SysFeedback[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const response = isNew
      ? await feedbackService.createFeedback(form)
      : await feedbackService.updateFeedback(form);
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu feedback.');
      return;
    }

    if (isNew) {
      router.replace(`/manage/system/sys-feedback/${response.Data.Id}` as never);
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã lưu feedback.');
  };

  const handleDelete = async () => {
    if (isNew || !form.Id) return;
    const response = await feedbackService.deleteFeedback(form.Id);
    setShowDelete(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa feedback.');
      return;
    }

    router.replace('/manage/system/sys-feedback');
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải chi tiết feedback..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Thêm feedback' : 'Chi tiết feedback'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <AppTextField
            label="Họ và tên"
            value={form.FullName ?? ''}
            onChangeText={(value) => updateField('FullName', value)}
          />
          <AppTextField
            label="Email"
            value={form.Email ?? ''}
            onChangeText={(value) => updateField('Email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <AppSelectField
            label="Loại phản hồi"
            value={form.TypeId ?? null}
            clearable
            options={typeOptions}
            onChange={(value) => updateField('TypeId', value ?? undefined)}
          />
          <AppSelectField
            label="Trạng thái"
            value={form.StatusId ?? null}
            clearable
            options={statusOptions}
            onChange={(value) => updateField('StatusId', value ?? undefined)}
          />
          <AppSelectField
            label="Đối tượng"
            value={form.TargetTypeId ?? null}
            clearable
            options={targetOptions}
            onChange={(value) => updateField('TargetTypeId', value ?? undefined)}
          />
          <AppTextField
            label="Số sao"
            value={String(form.Star ?? 5)}
            keyboardType="numeric"
            onChangeText={(value) => updateField('Star', value ? Number(value) : undefined)}
          />
          <AppTextField
            label="Thứ tự hiển thị"
            value={String(form.DisplayOrder ?? 0)}
            keyboardType="numeric"
            onChangeText={(value) => updateField('DisplayOrder', value ? Number(value) : undefined)}
          />
          <AppCheckboxField
            label="Gợi ý"
            checked={!!form.IsRecommend}
            onChange={(value) => updateField('IsRecommend', value)}
          />
          <AppCheckboxField
            label="Hiển thị Portal"
            checked={!!form.IsShowPortal}
            onChange={(value) => updateField('IsShowPortal', value)}
          />
          <AppCheckboxField
            label="Ẩn danh"
            checked={!!form.IsAnonymous}
            onChange={(value) => updateField('IsAnonymous', value)}
          />
          <AppTextField
            label="Nội dung"
            value={form.Content ?? ''}
            onChangeText={(value) => updateField('Content', value)}
            multiline
            style={{ minHeight: 120 }}
          />
        </View>

        <View style={styles.actionRow}>
          <Button label="Lưu feedback" onPress={handleSave} loading={saving} style={{ flex: 1 }} />
          {!isNew ? (
            <Button label="Xóa feedback" onPress={() => setShowDelete(true)} variant="danger" style={{ flex: 1 }} />
          ) : null}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa feedback?"
        message="Feedback sẽ bị xóa khỏi hệ thống."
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
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
