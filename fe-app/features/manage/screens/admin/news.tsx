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
  TableBadge,
  TableCheckbox,
  TableText,
  type ManageTableColumn,
} from '@/components/table/ManageDataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysMasterData } from '@/models/master-data';
import type { SysNews } from '@/models/news';
import { masterDataService } from '@/services/master-data.service';
import { newsService } from '@/services/news.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminNewsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [items, setItems] = useState<SysNews[]>([]);
  const [newsTypes, setNewsTypes] = useState<SysMasterData[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [masterDataId, setMasterDataId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const hasSelected = selectedIds.length > 0;
  const allSelectedOnPage = items.length > 0 && items.every((item) => selectedIds.includes(item.Id));

  const load = useCallback(async () => {
    setLoading(true);
    const response = await newsService.getNews({
      Filter: filter,
      MasterDataId: masterDataId ?? undefined,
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
        Alert.alert('Lỗi', response.Message || 'Không thể tải danh sách tin tức.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, masterDataId, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let mounted = true;

    const loadTypes = async () => {
      const response = await masterDataService.getMasterData({
        Type: 'NEWS_TYPE',
        Skip: 0,
        Take: 200,
      });

      if (mounted && !response.IsError && response.Data) {
        setNewsTypes(response.Data);
      }
    };

    loadTypes();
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
      ? await newsService.deleteNews(deleteIds[0])
      : await newsService.deleteMultipleNews(deleteIds);

    setDeleteIds(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa tin tức.');
      return;
    }

    setSelectedIds((prev) => prev.filter((id) => !deleteIds.includes(id)));
    await load();
  };

  const columns: ManageTableColumn<SysNews>[] = [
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
      key: 'category',
      title: 'Loại tin tức',
      width: 160,
      render: (item) => <TableText>{item.MasterData?.Name || '-'}</TableText>,
    },
    {
      key: 'title',
      title: 'Tiêu đề',
      width: 260,
      render: (item) => <TableText numberOfLines={2}>{item.Title || '-'}</TableText>,
    },
    {
      key: 'author',
      title: 'Tác giả',
      width: 120,
      render: (item) => <TableText>{item.Author || '-'}</TableText>,
    },
    {
      key: 'activeAt',
      title: 'Ngày đăng',
      width: 120,
      align: 'center',
      render: (item) => <TableText align="center">{item.ActiveAt ? new Date(item.ActiveAt).toLocaleDateString('vi-VN') : '-'}</TableText>,
    },
    {
      key: 'view',
      title: 'Luot xem',
      width: 90,
      align: 'center',
      render: (item) => <TableText align="center">{item.View ?? 0}</TableText>,
    },
    {
      key: 'typical',
      title: 'Nổi bật',
      width: 100,
      align: 'center',
      render: (item) => (
        <TableBadge label={item.IsTypical ? 'Có' : 'Không'} color={item.IsTypical ? C.warning : C.textMuted} />
      ),
    },
    {
      key: 'status',
      title: 'Hien thi',
      width: 100,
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
            onPress={() => router.push(getManageDetailRoute('sys-new', item.Id))}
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
      <AppHeader title="Tin tức" showBack />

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
                onPress: () => router.push(getManageDetailRoute('sys-new', 'new')),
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
            label="Loại tin tức"
            value={masterDataId}
            clearable
            options={newsTypes.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id }))}
            onChange={(value) => {
              setMasterDataId(value);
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
            placeholder="Tìm theo tiêu đề, tác giả, mô tả"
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
          emptyIcon="newspaper-outline"
          emptyTitle="Không có tin tức"
          onRowPress={(item) => router.push(getManageDetailRoute('sys-new', item.Id))}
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
        title={deleteIds && deleteIds.length > 1 ? 'Xóa các tin tức đã chọn?' : 'Xóa tin tức?'}
        message={deleteIds && deleteIds.length > 1 ? `Sẽ xóa ${deleteIds.length} tin tức khỏi hệ thống.` : 'Tin tức sẽ bị xóa khỏi hệ thống.'}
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
