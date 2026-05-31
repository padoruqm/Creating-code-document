import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppScreen } from '@/components/layout/AppScreen';
import { MenuFontAwesomeIcon } from '@/components/manage/MenuFontAwesomeIcon';
import { AppSelectField } from '@/components/material';
import { ManageToolbar, ManageToolbarActions } from '@/components/manage/ManageToolbar';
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
import type { SysMenu } from '@/models/system';
import { menuService } from '@/services/menu.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];
const MODULE_OPTIONS = [
  { label: 'Tat ca', value: null },
  { label: 'Quản trị dashboard', value: 1 },
  { label: 'Quản trị báo cáo', value: 2 },
  { label: 'Quản trị hệ thống', value: 3 },
];

export default function AdminMenusScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [menus, setMenus] = useState<SysMenu[]>([]);
  const [parentOptions, setParentOptions] = useState<SysMenu[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [moduleFilter, setModuleFilter] = useState<number | null>(null);
  const [parentId, setParentId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await menuService.getMenus({
      Filter: filter,
      Module: moduleFilter ?? undefined,
      ParentId: parentId ?? undefined,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!res.IsError && res.Data) {
      setMenus(res.Data);
      setTotalItems(res.Count ?? res.Data.length);
    } else {
      setMenus([]);
      setTotalItems(0);
      if (res.IsError) {
        Alert.alert('Lỗi', res.Message || 'Không thể tải danh sách menu.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, moduleFilter, pageSize, parentId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let mounted = true;

    const loadParents = async () => {
      const response = await menuService.getMenus({
        Module: moduleFilter ?? undefined,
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
  }, [moduleFilter]);

  const handleDelete = async () => {
    if (!deleteId) return;
    const response = await menuService.deleteMenu(deleteId);
    setDeleteId(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa menu.');
      return;
    }

    await load();
  };

  const parentName = (item: SysMenu) => {
    if (!item.ParentId) return '-';
    return parentOptions.find((parent) => parent.Id === item.ParentId)?.Name || item.ParentId;
  };

  const columns: ManageTableColumn<SysMenu>[] = [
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
      key: 'order',
      title: 'Vi tri',
      width: 70,
      align: 'center',
      render: (item) => <TableText align="center">{item.Order ?? 0}</TableText>,
    },
    {
      key: 'name',
      title: 'Ten',
      width: 220,
      render: (item) => <TableText>{item.Name || '-'}</TableText>,
    },
    {
      key: 'route',
      title: 'Địa chỉ',
      width: 220,
      render: (item) => <TableText numberOfLines={2}>{item.Route || '-'}</TableText>,
    },
    {
      key: 'icon',
      title: 'Icon',
      width: 120,
      align: 'center',
      render: (item) => <MenuFontAwesomeIcon name={item.Icon} />,
    },
    {
      key: 'parent',
      title: 'Menu cha',
      width: 180,
      render: (item) => <TableText numberOfLines={2}>{parentName(item)}</TableText>,
    },
    {
      key: 'show',
      title: 'Hien thi',
      width: 110,
      align: 'center',
      render: (item) => (
        <TableBadge label={item.IsShow ? 'Có' : 'Không'} color={item.IsShow ? C.success : C.textMuted} />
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
            onPress={() => router.push(getManageDetailRoute('menu', item.Id))}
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
      <AppHeader title="Menu hệ thống" showBack />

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
                onPress: () => router.push(getManageDetailRoute('menu', 'new')),
              },
            ]}
          />
          <AppSelectField
            label="Phan he"
            value={moduleFilter}
            clearable
            options={MODULE_OPTIONS}
            onChange={(value) => {
              setModuleFilter(value);
              setParentId(null);
              setCurrentPage(1);
            }}
          />
          <AppSelectField
            label="Menu cha"
            value={parentId}
            clearable
            options={parentOptions.map((item) => ({ label: item.Name || item.Route || item.Id, value: item.Id }))}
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
            placeholder="Tìm theo ten menu hoac route"
          />
        </ManageToolbar>

        <ManageDataTable
          columns={columns}
          data={menus}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="menu-outline"
          emptyTitle="Chưa có menu"
          onRowPress={(item) => router.push(getManageDetailRoute('menu', item.Id))}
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
        title="Xóa menu?"
        message="Menu sẽ bị xóa khỏi hệ thống."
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
