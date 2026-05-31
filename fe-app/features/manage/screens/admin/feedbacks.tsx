import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppSelectField } from '@/components/material';
import { ManageToolbar, ManageToolbarActions } from '@/components/manage/ManageToolbar';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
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
import type { SysFeedback } from '@/models/feedback';
import type { SysMasterData } from '@/models/master-data';
import { feedbackService } from '@/services/feedback.service';
import { masterDataService } from '@/services/master-data.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminFeedbacksScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [items, setItems] = useState<SysFeedback[]>([]);
  const [typeOptions, setTypeOptions] = useState<SysMasterData[]>([]);
  const [statusOptions, setStatusOptions] = useState<SysMasterData[]>([]);
  const [targetOptions, setTargetOptions] = useState<SysMasterData[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [typeId, setTypeId] = useState<string | null>(null);
  const [statusId, setStatusId] = useState<string | null>(null);
  const [targetTypeId, setTargetTypeId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const hasSelected = selectedIds.length > 0;
  const allSelectedOnPage = items.length > 0 && items.every((item) => selectedIds.includes(item.Id));

  const load = useCallback(async () => {
    setLoading(true);
    const res = await feedbackService.getFeedbacks({
      Filter: filter,
      TypeId: typeId ?? undefined,
      StatusId: statusId ?? undefined,
      TargetTypeId: targetTypeId ?? undefined,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!res.IsError && res.Data) {
      setItems(res.Data);
      setTotalItems(res.Count ?? res.Data.length);
      setSelectedIds((prev) => prev.filter((id) => res.Data!.some((item) => item.Id === id)));
    } else {
      setItems([]);
      setTotalItems(0);
      if (res.IsError) {
        Alert.alert('Lỗi', res.Message || 'Không thể tải feedback.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, pageSize, statusId, targetTypeId, typeId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let mounted = true;

    const loadLookups = async () => {
      const [typesRes, statusesRes, targetsRes] = await Promise.all([
        masterDataService.getMasterData({ Type: 'FEEDBACK_TYPE', Skip: 0, Take: 200 }),
        masterDataService.getMasterData({ Type: 'FEEDBACK_STATUS', Skip: 0, Take: 200 }),
        masterDataService.getMasterData({ Type: 'FEEDBACK_TARGET', Skip: 0, Take: 200 }),
      ]);

      if (!mounted) return;
      if (!typesRes.IsError && typesRes.Data) setTypeOptions(typesRes.Data);
      if (!statusesRes.IsError && statusesRes.Data) setStatusOptions(statusesRes.Data);
      if (!targetsRes.IsError && targetsRes.Data) setTargetOptions(targetsRes.Data);
    };

    loadLookups();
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
      ? await feedbackService.deleteFeedback(deleteIds[0])
      : await feedbackService.deleteMultipleFeedbacks(deleteIds);

    setDeleteIds(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa feedback.');
      return;
    }

    setSelectedIds((prev) => prev.filter((id) => !deleteIds.includes(id)));
    await load();
  };

  const columns: ManageTableColumn<SysFeedback>[] = [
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
      key: 'sender',
      title: 'Người gửi',
      width: 180,
      render: (item) => (
        <TableText>
          {item.IsAnonymous ? 'An danh' : item.FullName || item.Email || 'Khach'}
        </TableText>
      ),
    },
    {
      key: 'star',
      title: 'Sao',
      width: 80,
      align: 'center',
      render: (item) => <TableText align="center">{item.Star ?? '-'}</TableText>,
    },
    {
      key: 'type',
      title: 'Loai',
      width: 140,
      render: (item) => <TableText>{item.Type?.Name || '-'}</TableText>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: 140,
      render: (item) => <TableText>{item.Status?.Name || '-'}</TableText>,
    },
    {
      key: 'target',
      title: 'Doi tuong',
      width: 140,
      render: (item) => <TableText>{item.TargetType?.Name || '-'}</TableText>,
    },
    {
      key: 'content',
      title: 'Nội dung',
      width: 320,
      render: (item) => <TableText numberOfLines={3}>{item.Content || '-'}</TableText>,
    },
    {
      key: 'portal',
      title: 'Portal',
      width: 90,
      align: 'center',
      render: (item) => <TableText align="center">{item.IsShowPortal ? 'Có' : 'Không'}</TableText>,
    },
    {
      key: 'createdAt',
      title: 'Ngày tạo',
      width: 120,
      align: 'center',
      render: (item) => <TableText align="center">{new Date(item.CreatedAt).toLocaleDateString('vi-VN')}</TableText>,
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
            onPress={() => router.push(getManageDetailRoute('sys-feedback', item.Id))}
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
      <AppHeader title="Feedback" showBack />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={C.primary} />}
      >
        <ManageToolbar>
          <ManageToolbarActions
            actions={[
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
            label="Loai phản hồi"
            value={typeId}
            clearable
            options={typeOptions.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id }))}
            onChange={(value) => {
              setTypeId(value);
              setCurrentPage(1);
            }}
          />
          <AppSelectField
            label="Trạng thái"
            value={statusId}
            clearable
            options={statusOptions.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id }))}
            onChange={(value) => {
              setStatusId(value);
              setCurrentPage(1);
            }}
          />
          <AppSelectField
            label="Doi tuong"
            value={targetTypeId}
            clearable
            options={targetOptions.map((item) => ({ label: item.Name || item.Code || item.Id, value: item.Id }))}
            onChange={(value) => {
              setTargetTypeId(value);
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
            placeholder="Tìm kiếm feedback"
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
          emptyIcon="chatbox-ellipses-outline"
          emptyTitle="Không có feedback"
          onRowPress={(item) => router.push(getManageDetailRoute('sys-feedback', item.Id))}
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
        title={deleteIds && deleteIds.length > 1 ? 'Xóa các feedback đã chọn?' : 'Xóa feedback?'}
        message={deleteIds && deleteIds.length > 1 ? `Sẽ xóa ${deleteIds.length} feedback khỏi hệ thống.` : 'Feedback sẽ bị xóa khỏi hệ thống.'}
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
