import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { ManageToolbar, ManageToolbarActions } from '@/components/manage/ManageToolbar';
import { AppDateField } from '@/components/material';
import {
  ManageDataTable,
  TableText,
  type ManageTableColumn,
} from '@/components/table/ManageDataTable';
import { Colors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ActionLog } from '@/models/system';
import { logService } from '@/services/log.service';
import { shareBase64Files } from '@/utils/export-file';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

export default function AdminActionLogsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [logs, setLogs] = useState<ActionLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [fromDate, setFromDate] = useState<string | null>(null);
  const [toDate, setToDate] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await logService.getActionLogs({
      Filter: filter,
      FromDate: fromDate,
      ToDate: toDate,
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
        Alert.alert('Lỗi', res.Message || 'Không thể tai action logs.');
      }
    }

    setLoading(false);
  }, [currentPage, filter, fromDate, pageSize, toDate]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    const response = await logService.exportActionLogs({
      Filter: filter,
      FromDate: fromDate,
      ToDate: toDate,
    });

    if (response.IsError || !response.Data?.length) {
      Alert.alert('Lỗi', response.Message || 'Không có file để xuất.');
      return;
    }

    try {
      await shareBase64Files(response.Data);
    } catch {
      Alert.alert('Lỗi', 'Không thể chia sẻ file Excel.');
    }
  };

  const columns: ManageTableColumn<ActionLog>[] = [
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
      title: 'Action',
      width: 160,
      render: (item) => <TableText>{item.Action || '-'}</TableText>,
    },
    {
      key: 'user',
      title: 'Người dùng',
      width: 180,
      render: (item) => <TableText>{item.UserName || 'Hệ thống'}</TableText>,
    },
    {
      key: 'message',
      title: 'Nội dung',
      width: 420,
      render: (item) => <TableText numberOfLines={2}>{item.Message || '-'}</TableText>,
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
      <AppHeader title="Action Logs" showBack />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={C.primary} />}
      >
        <ManageToolbar>
          <ManageToolbarActions
            actions={[
              {
                key: 'export',
                icon: 'download-outline',
                color: C.primary,
                active: false,
                onPress: handleExport,
              },
            ]}
          />
          <AppDateField
            label="Tu ngay"
            value={fromDate}
            onChange={(value) => {
              setFromDate(value);
              setCurrentPage(1);
            }}
          />
          <AppDateField
            label="Den ngay"
            value={toDate}
            onChange={(value) => {
              setToDate(value);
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
            placeholder="Tìm theo tên tài khoản, action, nội dung"
          />
        </ManageToolbar>

        <ManageDataTable
          columns={columns}
          data={logs}
          keyExtractor={(item) => item.Id}
          loading={loading}
          emptyIcon="list-outline"
          emptyTitle="Không có log"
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
