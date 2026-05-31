import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { FormField } from '@/components/form/FormField';
import { AppSelectionList } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysFunction } from '@/models/function';
import type { SysOperation } from '@/models/operation';
import { functionOperationService } from '@/services/function-operation.service';
import { functionService } from '@/services/function.service';
import { operationService } from '@/services/operation.service';
import { getManageDetailRoute } from '@/utils/app-routes';

export default function AdminOperationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [form, setForm] = useState<Partial<SysOperation>>({
    Code: '',
    Name: '',
    Description: '',
    Method: 'GET',
    Api: '',
    Type: 1,
  });
  const [functions, setFunctions] = useState<SysFunction[]>([]);

  const functionOptions = useMemo(
    () => functions.map((item) => ({
      key: item.Id,
      title: item.Name || item.Code || 'Chức năng',
      subtitle: item.Code || undefined,
      selected: !!item.IsChecked,
    })),
    [functions]
  );

  const loadAssignments = useCallback(async (operationId: string) => {
    setAssignLoading(true);
    const [functionsRes, linksRes] = await Promise.all([
      functionService.getFunctions({ Skip: 0, Take: 200 }),
      functionOperationService.getLinks({ OperationId: operationId, Skip: 0, Take: 200 }),
    ]);

    if (!functionsRes.IsError && functionsRes.Data) {
      const assignedIds = new Set((linksRes.Data ?? []).map((item) => item.FunctionId).filter(Boolean));
      setFunctions(functionsRes.Data.map((item) => ({ ...item, IsChecked: assignedIds.has(item.Id) })));
    }

    setAssignLoading(false);
  }, []);

  useEffect(() => {
    const load = async () => {
      if (isNew) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const response = await operationService.getOperationById(id);
      if (!response.IsError && response.Data) {
        setForm(response.Data);
        await loadAssignments(id);
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể thao tác.');
      }
      setLoading(false);
    };

    load();
  }, [id, isNew, loadAssignments]);

  const updateField = (key: keyof SysOperation) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: key === 'Type' ? Number(value) || 0 : value }));
  };

  const saveOperation = async () => {
    if (!form.Code?.trim() || !form.Name?.trim() || !form.Method?.trim() || !form.Api?.trim()) {
      Alert.alert('Lỗi', 'Code, tên, method và API là bắt buộc.');
      return;
    }

    setSaving(true);
    const response = isNew
      ? await operationService.createOperation(form)
      : await operationService.updateOperation({ ...form, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu thao tác.');
      return;
    }

    if (isNew) {
      router.replace(getManageDetailRoute('operation', response.Data.Id));
      return;
    }

    setForm(response.Data);
    Alert.alert('Thành công', response.Message || 'Lưu thao tác thành công.');
  };

  const saveFunctions = async () => {
    if (isNew || !id) return;
    const response = await functionOperationService.saveByOperation(
      id,
      functions.filter((item) => item.IsChecked).map((item) => item.Id)
    );
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công ', response.Message);
  };

  const handleDelete = async () => {
    if (isNew || !id) return;

    const response = await operationService.deleteOperation(id);
    setShowDelete(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa thao tác.');
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã xóa thao tác.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải thao tác..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo thao tác' : 'Chi tiết thao tác'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField label="Code" value={form.Code ?? ''} onChangeText={updateField('Code')} />
          <FormField label="Tên thao tác" value={form.Name ?? ''} onChangeText={updateField('Name')} />
          <FormField label="HTTP Method" value={form.Method ?? ''} onChangeText={updateField('Method')} autoCapitalize="characters" />
          <FormField label="API" value={form.Api ?? ''} onChangeText={updateField('Api')} autoCapitalize="none" />
          <FormField label="Type" value={String(form.Type ?? 1)} onChangeText={updateField('Type')} keyboardType="numeric" />
          <FormField
            label="Mô tả"
            value={form.Description ?? ''}
            onChangeText={updateField('Description')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
          <Button label="Lưu thao tác" onPress={saveOperation} loading={saving} fullWidth />
          {!isNew ? <Button label="Xóa thao tác" onPress={() => setShowDelete(true)} variant="danger" fullWidth /> : null}
        </View>

        {!isNew ? (
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: C.text }]}>Chức năng chưa thao tác</Text>
              <Button label="Lưu chức năng" onPress={saveFunctions} size="sm" />
            </View>
            {assignLoading ? (
              <LoadingView message="Đang tải chức năng..." />
            ) : (
              <AppSelectionList
                options={functionOptions}
                onToggle={(key) => setFunctions((prev) => prev.map((row) => (
                  row.Id === key ? { ...row, IsChecked: !row.IsChecked } : row
                )))}
              />
            )}
          </View>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa thao tác?"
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
});
