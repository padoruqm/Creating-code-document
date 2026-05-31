import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { ManageFilterChips, ManageToolbar, ManageToolbarActions } from '@/components/manage/ManageToolbar';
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
import type { SysUser } from '@/models/user';
import { userService } from '@/services/user.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];
const ADMIN_FILTERS = [
  { label: 'Tat ca', value: null as boolean | null },
  { label: 'Quản trị', value: true },
  { label: 'Người dùng', value: false },
];

type UserAction = 'lock' | 'unlock' | 'reset' | 'delete';

export default function AdminUsersScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [users, setUsers] = useState<SysUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [isAdminFilter, setIsAdminFilter] = useState<boolean | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [confirm, setConfirm] = useState<null | { type: UserAction; ids: string[] }>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await userService.getUsers({
      Filter: filter,
      IsAdmin: isAdminFilter === null ? undefined : isAdminFilter,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!res.IsError && res.Data) {
      setUsers(res.Data);
      setTotalItems(res.Count ?? res.Data.length);
      setSelectedIds((prev) => prev.filter((id) => res.Data!.some((item) => item.Id === id)));
    } else {
      setUsers([]);
      setTotalItems(0);
      if (res.IsError) {
        Alert.alert('Lỗi', res.Message || 'Không thể tải danh sách người dùng.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, isAdminFilter, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  const hasSelected = selectedIds.length > 0;
  const allSelectedOnPage = users.length > 0 && users.every((item) => selectedIds.includes(item.Id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    ));
  };

  const toggleSelectAll = () => {
    if (allSelectedOnPage) {
      setSelectedIds((prev) => prev.filter((id) => !users.some((item) => item.Id === id)));
      return;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      users.forEach((item) => next.add(item.Id));
      return Array.from(next);
    });
  };

  const handleConfirm = async () => {
    if (!confirm?.ids.length) {
      setConfirm(null);
      return;
    }

    let response;
    if (confirm.type === 'lock') {
      response = await userService.lockUsers(confirm.ids);
    } else if (confirm.type === 'unlock') {
      response = await userService.unlockUsers(confirm.ids);
    } else if (confirm.type === 'reset') {
      response = await userService.resetPassword(confirm.ids[0]);
    } else {
      response = await userService.deleteUser(confirm.ids[0]);
    }

    setConfirm(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Thao tác thất bại.');
      return;
    }

    setSelectedIds([]);
    await load();
  };

  const columns: ManageTableColumn<SysUser>[] = [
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
      key: 'userName',
      title: 'Tài khoản',
      width: 140,
      render: (item) => <TableText>{item.UserName}</TableText>,
    },
    {
      key: 'fullName',
      title: 'Họ và tên',
      width: 180,
      render: (item) => <TableText>{item.FullName || '-'}</TableText>,
    },
    {
      key: 'email',
      title: 'Email',
      width: 220,
      render: (item) => <TableText numberOfLines={2}>{item.Email || '-'}</TableText>,
    },
    {
      key: 'phone',
      title: 'Dien thoai',
      width: 130,
      align: 'center',
      render: (item) => <TableText align="center">{item.PhoneNumber || '-'}</TableText>,
    },
    {
      key: 'admin',
      title: 'Quản trị',
      width: 110,
      align: 'center',
      render: (item) => (
        <TableBadge label={item.IsAdmin ? 'Quản trị' : 'Người dùng'} color={item.IsAdmin ? C.primary : C.textMuted} />
      ),
    },
    {
      key: 'active',
      title: 'Hoat dong',
      width: 120,
      align: 'center',
      render: (item) => (
        <TableBadge label={item.IsActive ? 'Hoat dong' : 'Ngung'} color={item.IsActive ? C.success : C.error} />
      ),
    },
    {
      key: 'lock',
      title: 'Tài khoản',
      width: 120,
      align: 'center',
      render: (item) => (
        <TableBadge label={item.IsLock ? 'Đã khóa' : 'Binh thuong'} color={item.IsLock ? C.error : C.success} />
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: 164,
      align: 'center',
      render: (item) => (
        <View style={styles.actionCell}>
          <TableActionButton
            icon="create-outline"
            color={C.primary}
            onPress={() => router.push(getManageDetailRoute('user', item.Id))}
          />
          <TableActionButton
            icon="key-outline"
            color={C.warning}
            onPress={() => setConfirm({ type: 'reset', ids: [item.Id] })}
          />
          <TableActionButton
            icon={item.IsLock ? 'lock-open-outline' : 'lock-closed-outline'}
            color={item.IsLock ? C.success : C.error}
            onPress={() => setConfirm({ type: item.IsLock ? 'unlock' : 'lock', ids: [item.Id] })}
          />
          <TableActionButton
            icon="trash-outline"
            color={C.error}
            onPress={() => setConfirm({ type: 'delete', ids: [item.Id] })}
          />
        </View>
      ),
    },
  ];

  return (
    <AppScreen>
      <AppHeader title="Người dùng" showBack />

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
                onPress: () => router.push(getManageDetailRoute('user', 'new')),
              },
              {
                key: 'lock',
                icon: 'lock-closed-outline',
                color: C.error,
                active: hasSelected,
                disabled: !hasSelected,
                onPress: () => setConfirm({ type: 'lock', ids: selectedIds }),
              },
              {
                key: 'unlock',
                icon: 'lock-open-outline',
                color: C.success,
                active: hasSelected,
                disabled: !hasSelected,
                onPress: () => setConfirm({ type: 'unlock', ids: selectedIds }),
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
            placeholder="Tìm kiếm tài khoản, họ tên, email"
          />
          <ManageFilterChips
            label="Loại tài khoản"
            value={isAdminFilter}
            options={ADMIN_FILTERS}
            onChange={(value) => {
              setIsAdminFilter(value);
              setCurrentPage(1);
            }}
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
          data={users}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="people-outline"
          emptyTitle="Không có người dùng"
          emptySubtitle="Thử thay đổi bộ lọc hoặc tạo tài khoản mới."
          onRowPress={(item) => router.push(getManageDetailRoute('user', item.Id))}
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
        visible={!!confirm}
        title={
          confirm?.type === 'lock'
            ? 'Khóa tài khoản?'
            : confirm?.type === 'unlock'
              ? 'Mở khóa tài khoản?'
              : confirm?.type === 'reset'
                ? 'Đặt lại mật khẩu?'
                : 'Xóa tài khoản?'
        }
        message={
          confirm?.type === 'lock'
            ? `Khóa ${confirm.ids.length} tài khoản đã chọn.`
            : confirm?.type === 'unlock'
              ? `Mở khóa ${confirm.ids.length} tài khoản đã chọn.`
              : confirm?.type === 'reset'
                ? 'Mật khẩu se duoc dat ve mac dinh.'
                : 'Tài khoản se bị xóa khỏi hệ thống.'
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
        danger={confirm?.type === 'lock' || confirm?.type === 'delete'}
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
    gap: 6,
  },
});
