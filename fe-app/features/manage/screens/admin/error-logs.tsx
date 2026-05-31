import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { ManageToolbar } from '@/components/manage/ManageToolbar';
import {
  ManageDataTable,
  TableText,
  type ManageTableColumn,
} from '@/components/table/ManageDataTable';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ErrorLog } from '@/models/system';
import { logService } from '@/services/log.service';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminErrorLogsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [logs, setLogs] = useState<ErrorLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await logService.getErrorLogs({
      Filter: filter,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!res.IsError && res.Data) {
      setLogs(res.Data);
      setTotalItems(res.Count ?? res.Data.length);
    } else {
      setLogs([]);
      setTotalItems(0);
      if (res.IsError) {
        Alert.alert('Lỗi', res.Message || 'Không thể tai error logs.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  const columns: ManageTableColumn<ErrorLog>[] = [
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
      key: 'action',
      title: 'Nguon',
      width: 160,
      render: (item) => <TableText tone="danger">{item.Action || 'Error'}</TableText>,
    },
    {
      key: 'message',
      title: 'Lỗi',
      width: 360,
      render: (item) => <TableText numberOfLines={3}>{item.Message || '-'}</TableText>,
    },
    {
      key: 'inner',
      title: 'Chi tiết',
      width: 420,
      render: (item) => <TableText mono numberOfLines={3}>{item.InnerException || '-'}</TableText>,
    },
    {
      key: 'time',
      title: 'Thời gian',
      width: 180,
      render: (item) => <TableText>{new Date(item.CreatedAt).toLocaleString('vi-VN')}</TableText>,
    },
  ];

  return (
    <AppScreen>
      <AppHeader title="Error Logs" showBack />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={C.primary} />}
      >
        <ManageToolbar>
          <SearchFilterBar
            value={filter}
            onChangeText={(value) => {
              setFilter(value);
              setCurrentPage(1);
            }}
            onSubmitEditing={load}
            placeholder="Tìm theo action, message"
          />
        </ManageToolbar>

        <ManageDataTable
          columns={columns}
          data={logs}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="bug-outline"
          emptyTitle="Không có error log"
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
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
});
