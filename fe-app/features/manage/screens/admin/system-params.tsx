import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { ManageToolbar, ManageToolbarActions } from '@/components/manage/ManageToolbar';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import {
  ManageDataTable,
  TableActionButton,
  TableText,
  type ManageTableColumn,
} from '@/components/table/ManageDataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysParam } from '@/models/system';
import { systemParamService } from '@/services/system-param.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminSystemParamsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [params, setParams] = useState<SysParam[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await systemParamService.getParams({
      Filter: filter,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!res.IsError && res.Data) {
      setParams(res.Data);
      setTotalItems(res.Count ?? res.Data.length);
    } else {
      setParams([]);
      setTotalItems(0);
      if (res.IsError) {
        Alert.alert('Lỗi', res.Message || 'Không thể tải danh sách tham số.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteId) return;
    const response = await systemParamService.deleteParam(deleteId);
    setDeleteId(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa tham số.');
      return;
    }

    await load();
  };

  const columns: ManageTableColumn<SysParam>[] = [
    {
      key: 'index',
      title: 'TT',
      width: 58,
      align: 'center',
      render: (_, index) => (
        <TableText align="center">
          {(currentPage - 1) * pageSize + index + 1}
        </TableText>
      ),
    },
    {
      key: 'code',
      title: 'Code',
      width: 180,
      render: (item) => <TableText tone="primary">{item.Code || '-'}</TableText>,
    },
    {
      key: 'name',
      title: 'Ten tham số',
      width: 240,
      render: (item) => <TableText>{item.Name || '-'}</TableText>,
    },
    {
      key: 'value',
      title: 'Giá trị',
      width: 260,
      render: (item) => <TableText numberOfLines={2}>{item.Value || '-'}</TableText>,
    },
    {
      key: 'description',
      title: 'Mô tả',
      width: 280,
      render: (item) => <TableText numberOfLines={2}>{item.Description || '-'}</TableText>,
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: 96,
      align: 'center',
      render: (item) => (
        <View style={styles.actionCell}>
          <TableActionButton
            icon="create-outline"
            color={C.primary}
            onPress={() => router.push(getManageDetailRoute('configuration', item.Id))}
          />
          <TableActionButton
            icon="trash-outline"
            color={C.error}
            onPress={() => setDeleteId(item.Id)}
          />
        </View>
      ),
    },
  ];

  return (
    <AppScreen>
      <AppHeader title="Tham số hệ thống" showBack />

      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={C.primary} />}
      >
        <ManageToolbar>
          <ManageToolbarActions
            actions={[
              {
                key: 'add',
                icon: 'add',
                color: C.primary,
                active: true,
                onPress: () => router.push(getManageDetailRoute('configuration', 'new')),
              },
            ]}
          />
          <SearchFilterBar
            value={filter}
            onChangeText={(value) => {
              setFilter(value);
              setCurrentPage(1);
            }}
            onSubmitEditing={load}
            placeholder="Tìm theo code hoac ten tham số"
          />
        </ManageToolbar>

        <ManageDataTable
          columns={columns}
          data={params}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="settings-outline"
          emptyTitle="Không có tham số"
          onRowPress={(item) => router.push(getManageDetailRoute('configuration', item.Id))}
          pagination={{
            page: currentPage,
            pageSize,
            totalItems,
            onPageChange: setCurrentPage,
            onPageSizeChange: (value) => {
              setPageSize(value);
              setCurrentPage(1);
            },
            pageSizeOptions: PAGE_SIZE_OPTIONS,
          }}
        />
      </ScrollView>

      <ConfirmDialog
        visible={!!deleteId}
        title="Xóa tham số?"
        message="Tham số hệ thống se bị xóa khỏi hệ thống."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  actionCell: {
    flexDirection: 'row',
    gap: 8,
  },
});
