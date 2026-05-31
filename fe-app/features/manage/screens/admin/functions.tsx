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
  TableBadge,
  TableText,
  type ManageTableColumn,
} from '@/components/table/ManageDataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysFunction } from '@/models/function';
import { functionService } from '@/services/function.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminFunctionsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [items, setItems] = useState<SysFunction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    const response = await functionService.getFunctions({
      Filter: filter,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!response.IsError && response.Data) {
      setItems(response.Data);
      setTotalItems(response.Count ?? response.Data.length);
    } else {
      setItems([]);
      setTotalItems(0);
      if (response.IsError) {
        Alert.alert('Lỗi', response.Message || 'Không thể tải danh sách chức năng.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteId) return;
    const response = await functionService.deleteFunction(deleteId);
    setDeleteId(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa chức năng.');
      return;
    }

    await load();
  };

  const columns: ManageTableColumn<SysFunction>[] = [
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
      render: (item) => <TableText>{item.Code || '-'}</TableText>,
    },
    {
      key: 'name',
      title: 'Tên chức năng',
      width: 220,
      render: (item) => <TableText>{item.Name || '-'}</TableText>,
    },
    {
      key: 'description',
      title: 'Mô tả',
      width: 260,
      render: (item) => <TableText numberOfLines={2}>{item.Description || '-'}</TableText>,
    },
    {
      key: 'path',
      title: 'Site path',
      width: 220,
      render: (item) => <TableText numberOfLines={2}>{item.SitePath || '-'}</TableText>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: 120,
      align: 'center',
      render: (item) => (
        <TableBadge label={item.IsActive ? 'Kich hoat' : 'Tam khoa'} color={item.IsActive ? C.success : C.error} />
      ),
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
            onPress={() => router.push(getManageDetailRoute('function', item.Id))}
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
      <AppHeader title="Chức năng" showBack />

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
                onPress: () => router.push(getManageDetailRoute('function', 'new')),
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
            placeholder="Tìm theo code hoac tên chức năng"
          />
        </ManageToolbar>

        <ManageDataTable
          columns={columns}
          data={items}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="git-network-outline"
          emptyTitle="Không có chức năng"
          onRowPress={(item) => router.push(getManageDetailRoute('function', item.Id))}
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
        title="Xóa chức năng?"
        message="Chức năng se bị xóa khỏi hệ thống."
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
