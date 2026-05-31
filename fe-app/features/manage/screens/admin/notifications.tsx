import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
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
import type { Notification } from '@/models/notification';
import { notificationService } from '@/services/notification.service';
import { useAppStore } from '@/store/app-store';
import { useAuthStore } from '@/store/auth-store';
import { normalizeAppRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminNotificationsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { user } = useAuthStore();
  const { setNotifications, setUnreadCount } = useAppStore();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const load = useCallback(async () => {
    if (!user?.Id) return;
    setLoading(true);
    const res = await notificationService.getNotifications({
      UserId: user.Id,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!res.IsError && res.Data) {
      setItems(res.Data);
      setTotalItems(res.Count ?? res.Data.length);
      setNotifications(res.Data);
      setUnreadCount(res.Data.filter((item) => !item.IsRead).length);
    } else {
      setItems([]);
      setTotalItems(0);
      if (res.IsError) {
        Alert.alert('Lỗi', res.Message || 'Không thể tải thông báo.');
      }
    }

    setLoading(false);
  }, [currentPage, pageSize, setNotifications, setUnreadCount, user?.Id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteId) return;
    const response = await notificationService.deleteNotification(deleteId);
    setDeleteId(null);
    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa thông báo.');
      return;
    }
    await load();
  };

  const handleMarkAllRead = async () => {
    if (!user?.Id) return;
    const response = await notificationService.markAllRead(user.Id);
    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể đánh dấu đã đọc.');
      return;
    }
    await load();
  };

  const handleOpenItem = async (item: Notification) => {
    if (!item.IsRead) {
      await notificationService.markRead(item.Id);
      await load();
    }

    const target = normalizeAppRoute(item.Path);
    if (target) {
      router.push(target as any);
    }
  };

  const columns: ManageTableColumn<Notification>[] = [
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
      key: 'title',
      title: 'Tiêu đề',
      width: 240,
      render: (item) => <TableText numberOfLines={2}>{item.Title || '-'}</TableText>,
    },
    {
      key: 'content',
      title: 'Nội dung',
      width: 340,
      render: (item) => <TableText numberOfLines={2}>{item.Content || '-'}</TableText>,
    },
    {
      key: 'path',
      title: 'Điều hướng',
      width: 220,
      render: (item) => <TableText numberOfLines={2}>{item.Path || '-'}</TableText>,
    },
    {
      key: 'read',
      title: 'Trạng thái',
      width: 120,
      align: 'center',
      render: (item) => (
        <TableBadge label={item.IsRead ? 'Đã đọc' : 'Chưa đọc'} color={item.IsRead ? C.success : C.primary} />
      ),
    },
    {
      key: 'time',
      title: 'Thời gian',
      width: 180,
      render: (item) => <TableText>{new Date(item.CreatedAt).toLocaleString('vi-VN')}</TableText>,
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: 84,
      align: 'center',
      render: (item) => (
        <TableActionButton
          icon="trash-outline"
          color={C.error}
          onPress={() => setDeleteId(item.Id)}
        />
      ),
    },
  ];

  return (
    <AppScreen>
      <AppHeader title="Thông báo" showBack showAppActions={false} />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={C.primary} />}
      >
        <ManageToolbar>
          <ManageToolbarActions
            actions={[
              {
                key: 'mark-all-read',
                icon: 'checkmark-done-outline',
                color: C.primary,
                active: true,
                onPress: handleMarkAllRead,
              },
            ]}
          />
        </ManageToolbar>
        <ManageDataTable
          columns={columns}
          data={items}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="notifications-outline"
          emptyTitle="Không có thông báo"
          onRowPress={handleOpenItem}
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
        title="Xóa thông báo?"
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
  },
});
