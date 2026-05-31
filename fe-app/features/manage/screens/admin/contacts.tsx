import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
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
import type { SysContact } from '@/models/contact';
import { contactService } from '@/services/contact.service';
import { getManageDetailRoute } from '@/utils/app-routes';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];
const CONTACT_TOPICS: Record<number, string> = {
  1: 'Ho tro kỹ thuật',
  2: 'Tu van san pham',
  3: 'Hop tac kinh doanh',
  4: 'Phản hồi / góp ý',
  5: 'Khac',
};

export default function AdminContactsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [items, setItems] = useState<SysContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [topic, setTopic] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const hasSelected = selectedIds.length > 0;
  const allSelectedOnPage = items.length > 0 && items.every((item) => selectedIds.includes(item.Id));

  const load = useCallback(async () => {
    setLoading(true);
    const response = await contactService.getContacts({
      Filter: filter,
      Topic: topic ?? undefined,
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
        Alert.alert('Lỗi', response.Message || 'Không thể tải danh sách liên hệ.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, pageSize, topic]);

  useEffect(() => {
    load();
  }, [load]);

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
      ? await contactService.deleteContact(deleteIds[0])
      : await contactService.deleteMultipleContacts(deleteIds);

    setDeleteIds(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa liên hệ.');
      return;
    }

    setSelectedIds((prev) => prev.filter((id) => !deleteIds.includes(id)));
    await load();
  };

  const columns: ManageTableColumn<SysContact>[] = [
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
      key: 'fullName',
      title: 'Họ tên',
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
      key: 'topic',
      title: 'Chu de',
      width: 160,
      render: (item) => (
        <TableBadge label={item.Topic ? CONTACT_TOPICS[item.Topic] ?? `Chu de ${item.Topic}` : '-'} color={C.primary} />
      ),
    },
    {
      key: 'content',
      title: 'Nội dung',
      width: 320,
      render: (item) => <TableText numberOfLines={2}>{item.Content || '-'}</TableText>,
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
            onPress={() => router.push(getManageDetailRoute('contact', item.Id))}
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
      <AppHeader title="Liên hệ" showBack />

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
          <SearchFilterBar
            value={filter}
            onChangeText={(value) => {
              setFilter(value);
              setCurrentPage(1);
            }}
            onSubmitEditing={load}
            placeholder="Tìm theo họ tên hoặc email"
          />
          <AppSelectField
            label="Chu de"
            value={topic}
            clearable
            emptyLabel="Tất cả chu de"
            options={Object.entries(CONTACT_TOPICS).map(([value, label]) => ({ label, value: Number(value) }))}
            onChange={(value) => {
              setTopic(value);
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
          data={items}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="mail-open-outline"
          emptyTitle="Không có liên hệ"
          onRowPress={(item) => router.push(getManageDetailRoute('contact', item.Id))}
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
        title={deleteIds && deleteIds.length > 1 ? 'Xóa các liên hệ đã chọn?' : 'Xóa liên hệ?'}
        message={deleteIds && deleteIds.length > 1 ? `Sẽ xóa ${deleteIds.length} liên hệ khỏi hệ thống.` : 'Liên hệ sẽ bị xóa khỏi hệ thống.'}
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
