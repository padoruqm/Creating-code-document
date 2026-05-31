import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppSelectField } from '@/components/material';
import { ManageToolbar, ManageToolbarActions } from '@/components/manage/ManageToolbar';
import {
  ManageDataTable,
  TableActionButton,
  TableCheckbox,
  TableText,
  type ManageTableColumn,
} from '@/components/table/ManageDataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysMasterData } from '@/models/master-data';
import { masterDataService } from '@/services/master-data.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminMasterDataScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [items, setItems] = useState<SysMasterData[]>([]);
  const [parentOptions, setParentOptions] = useState<SysMasterData[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [parentId, setParentId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const hasSelected = selectedIds.length > 0;
  const allSelectedOnPage = items.length > 0 && items.every((item) => selectedIds.includes(item.Id));

  const load = useCallback(async () => {
    setLoading(true);
    const response = await masterDataService.getMasterData({
      Filter: filter,
      ParentId: parentId ?? undefined,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!response.IsError && response.Data) {
      setItems(response.Data);
      setTotalItems(response.Count ?? response.Data.length);
      setSelectedIds((prev) => prev.filter((id) => response.Data!.some((item) => item.Id === id)));
    } else {
      setItems([]);
      setTotalItems(0);
      if (response.IsError) {
        Alert.alert('Lỗi', response.Message || 'Không thể tai danh sach dữ liệu.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, pageSize, parentId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let mounted = true;

    const loadParents = async () => {
      const response = await masterDataService.getMasterData({
        IsParent: true,
        Skip: 0,
        Take: 200,
      });

      if (mounted && !response.IsError && response.Data) {
        setParentOptions(response.Data);
      }
    };

    loadParents();
    return () => {
      mounted = false;
    };
  }, []);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    ));
  };

  const toggleSelectAll = () => {
    if (allSelectedOnPage) {
      setSelectedIds((prev) => prev.filter((id) => !items.some((item) => item.Id === id)));
      return;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      items.forEach((item) => next.add(item.Id));
      return Array.from(next);
    });
  };

  const handleDelete = async () => {
    if (!deleteIds?.length) return;

    const response = deleteIds.length === 1
      ? await masterDataService.deleteMasterData(deleteIds[0])
      : await masterDataService.deleteMultipleMasterData(deleteIds);

    setDeleteIds(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa dữ liệu.');
      return;
    }

    setSelectedIds((prev) => prev.filter((id) => !deleteIds.includes(id)));
    await load();
  };

  const parentName = (item: SysMasterData) => {
    if (!item.ParentId) return item.Parent?.Name || '-';
    return item.Parent?.Name || parentOptions.find((parent) => parent.Id === item.ParentId)?.Name || '-';
  };

  const columns: ManageTableColumn<SysMasterData>[] = [
    {
      key: 'select',
      title: '',
      width: 48,
      align: 'center',
      render: (item) => (
        <TableCheckbox
          checked={selectedIds.includes(item.Id)}
          onPress={() => toggleSelect(item.Id)}
        />
      ),
    },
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
      key: 'type',
      title: 'Kieu',
      width: 150,
      render: (item) => <TableText>{item.Type || '-'}</TableText>,
    },
    {
      key: 'code',
      title: 'Code',
      width: 180,
      render: (item) => <TableText>{item.Code || '-'}</TableText>,
    },
    {
      key: 'name',
      title: 'Ten',
      width: 220,
      render: (item) => <TableText>{item.Name || '-'}</TableText>,
    },
    {
      key: 'parent',
      title: 'Danh muc cha',
      width: 220,
      render: (item) => <TableText numberOfLines={2}>{parentName(item)}</TableText>,
    },
    {
      key: 'indexValue',
      title: 'Giá trị so',
      width: 100,
      align: 'center',
      render: (item) => <TableText align="center">{item.Index ?? '-'}</TableText>,
    },
    {
      key: 'value',
      title: 'Giá trị van ban',
      width: 180,
      align: 'center',
      render: (item) => <TableText align="center" numberOfLines={2}>{item.Value || '-'}</TableText>,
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
            onPress={() => router.push(getManageDetailRoute('master-datum', item.Id))}
          />
          <TableActionButton
            icon="trash-outline"
            color={C.error}
            onPress={() => setDeleteIds([item.Id])}
          />
        </View>
      ),
    },
  ];

  return (
    <AppScreen>
      <AppHeader title="Master Data" showBack />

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
                onPress: () => router.push(getManageDetailRoute('master-datum', 'new')),
              },
              {
                key: 'delete-multiple',
                icon: 'trash-outline',
                color: C.error,
                active: hasSelected,
                disabled: !hasSelected,
                onPress: () => setDeleteIds(selectedIds),
              },
            ]}
          />
          <AppSelectField
            label="Danh muc cha"
            value={parentId}
            clearable
            options={parentOptions.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id }))}
            onChange={(value) => {
              setParentId(value);
              setCurrentPage(1);
            }}
          />
          <SearchFilterBar
            value={filter}
            onChangeText={(value) => {
              setFilter(value);
              setCurrentPage(1);
            }}
            onSubmitEditing={load}
            placeholder="Tìm theo code hoac ten dữ liệu"
          />
        </ManageToolbar>

        <ManageDataTable
          columns={[
            {
              ...columns[0],
              headerRender: <TableCheckbox checked={allSelectedOnPage} onPress={toggleSelectAll} />,
            },
            ...columns.slice(1),
          ]}
          data={items}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="albums-outline"
          emptyTitle="Không có master data"
          onRowPress={(item) => router.push(getManageDetailRoute('master-datum', item.Id))}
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
        visible={!!deleteIds?.length}
        title={deleteIds && deleteIds.length > 1 ? 'Xóa các dữ liệu đã chọn?' : 'Xóa dữ liệu?'}
        message={deleteIds && deleteIds.length > 1 ? `Sẽ xóa ${deleteIds.length} bản ghi master data.` : 'Bản ghi master data sẽ bị xóa khỏi hệ thống.'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteIds(null)}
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
