import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { FormField } from '@/components/form/FormField';
import { AppCheckboxField, AppSelectionList } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysFunction } from '@/models/function';
import type { SysOperation } from '@/models/operation';
import type { SysPermission } from '@/models/permission';
import { functionOperationService } from '@/services/function-operation.service';
import { functionService } from '@/services/function.service';
import { operationService } from '@/services/operation.service';
import { permissionFunctionService } from '@/services/permission-function.service';
import { permissionService } from '@/services/permission.service';
import { getManageDetailRoute } from '@/utils/app-routes';

export default function AdminFunctionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [form, setForm] = useState<Partial<SysFunction>>({
    Code: '',
    Name: '',
    Description: '',
    IsActive: true,
  });
  const [operations, setOperations] = useState<SysOperation[]>([]);
  const [permissions, setPermissions] = useState<SysPermission[]>([]);

  const operationOptions = useMemo(
    () => operations.map((item) => ({
      key: item.Id,
      title: item.Name || item.Code || 'Thao tác',
      subtitle: [item.Method, item.Api].filter(Boolean).join(' '),
      selected: !!item.IsChecked,
    })),
    [operations]
  );
  const permissionOptions = useMemo(
    () => permissions.map((item) => ({
      key: item.Id,
      title: item.Name || item.Code || 'Quyền',
      subtitle: item.Code || undefined,
      selected: !!item.IsChecked,
    })),
    [permissions]
  );

  const loadAssignments = useCallback(async (functionId: string) => {
    setAssignLoading(true);
    const [operationRes, permissionRes] = await Promise.all([
      operationService.getOperations({ FunctionId: functionId, Skip: 0, Take: 200 }),
      permissionService.getPermissions({ FunctionId: functionId, Skip: 0, Take: 200 }),
    ]);

    if (!operationRes.IsError && operationRes.Data) {
      setOperations(operationRes.Data);
    }
    if (!permissionRes.IsError && permissionRes.Data) {
      setPermissions(permissionRes.Data);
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
      const response = await functionService.getFunctionById(id);
      if (!response.IsError && response.Data) {
        setForm(response.Data);
        await loadAssignments(id);
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể tải chức năng.');
      }
      setLoading(false);
    };

    load();
  }, [id, isNew, loadAssignments]);

  const updateField = (key: keyof SysFunction) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveFunction = async () => {
    if (!form.Code?.trim() || !form.Name?.trim()) {
      Alert.alert('Lỗi', 'Code và tên chức năng là bắt buộc.');
      return;
    }

    setSaving(true);
    const response = isNew
      ? await functionService.createFunction(form)
      : await functionService.updateFunction({ ...form, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu chức năng.');
      return;
    }

    if (isNew) {
      router.replace(getManageDetailRoute('function', response.Data.Id));
      return;
    }

    setForm(response.Data);
    Alert.alert('Thành công', response.Message || 'Lưu chức năng thành công.');
  };

  const saveOperations = async () => {
    if (isNew || !id) return;
    const response = await functionOperationService.saveByFunction(
      id,
      operations.filter((item) => item.IsChecked).map((item) => item.Id)
    );
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công', response.Message);
  };

  const savePermissions = async () => {
    if (isNew || !id) return;
    const response = await permissionFunctionService.saveByFunction(
      id,
      permissions.filter((item) => item.IsChecked).map((item) => item.Id)
    );
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công', response.Message);
  };

  const handleDelete = async () => {
    if (isNew || !id) return;

    const response = await functionService.deleteFunction(id);
    setShowDelete(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa chức năng.');
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã xóa chức năng', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải chức năng..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo chức năng' : 'Chi tiết chức năng'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField label="Code" value={form.Code ?? ''} onChangeText={updateField('Code')} />
          <FormField label="Tên chức năng" value={form.Name ?? ''} onChangeText={updateField('Name')} />
          <FormField
            label="Mô tả"
            value={form.Description ?? ''}
            onChangeText={updateField('Description')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
          <AppCheckboxField label="Kich hoat" checked={!!form.IsActive} onChange={(value) => setForm((prev) => ({ ...prev, IsActive: value }))} />
          <Button label="Lưu chức năng" onPress={saveFunction} loading={saving} fullWidth />
          {!isNew ? <Button label="Xóa chức năng" onPress={() => setShowDelete(true)} variant="danger" fullWidth /> : null}
        </View>

        {!isNew ? (
          <>
            <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: C.text }]}>Thao tác thuộc chức năng</Text>
                <Button label="Lưu thao tác" onPress={saveOperations} size="sm" />
              </View>
              {assignLoading ? (
                <LoadingView message="Đang tải thao tác..." />
              ) : (
                <AppSelectionList
                  options={operationOptions}
                  onToggle={(key) => setOperations((prev) => prev.map((row) => (
                    row.Id === key ? { ...row, IsChecked: !row.IsChecked } : row
                  )))}
                />
              )}
            </View>

            <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: C.text }]}>Quyền dùng chức năng</Text>
                <Button label="Lưu quyền" onPress={savePermissions} size="sm" />
              </View>
              {assignLoading ? (
                <LoadingView message="Đang tải quyền..." />
              ) : (
                <AppSelectionList
                  options={permissionOptions}
                  onToggle={(key) => setPermissions((prev) => prev.map((row) => (
                    row.Id === key ? { ...row, IsChecked: !row.IsChecked } : row
                  )))}
                />
              )}
            </View>
          </>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa chức năng?"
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
