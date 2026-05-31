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
import type { SysReport } from '@/models/report';
import { reportService } from '@/services/report.service';
import { shareBase64Files } from '@/utils/export-file';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

const TYPE_OPTIONS = [
  { label: 'Thang', value: 1 },
  { label: 'Quy', value: 2 },
  { label: 'Nam', value: 3 },
];

const STATUS_OPTIONS = [
  { value: 0, label: 'Nháp', color: '#94A3B8' },
  { value: 1, label: 'Da nop', color: '#3B82F6' },
  { value: 2, label: 'Da duyet', color: '#16A34A' },
  { value: -1, label: 'Đã hủy', color: '#EF4444' },
];

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  label: `T${index + 1}`,
  value: index + 1,
}));

const QUARTER_OPTIONS = [
  { label: 'Q1', value: 1 },
  { label: 'Q2', value: 2 },
  { label: 'Q3', value: 3 },
  { label: 'Q4', value: 4 },
];

const YEAR_OPTIONS = Array.from({ length: 7 }, (_, index) => {
  const currentYear = new Date().getFullYear();
  const value = currentYear - 3 + index;
  return { label: String(value), value };
});

function statusMeta(status?: number | null) {
  return STATUS_OPTIONS.find((item) => item.value === status) ?? STATUS_OPTIONS[0];
}

function typeLabel(type?: number | null) {
  return TYPE_OPTIONS.find((item) => item.value === type)?.label ?? '-';
}

function periodLabel(type?: number | null, period?: number | null) {
  if (!period) return '-';
  if (type === 1) return MONTH_OPTIONS.find((item) => item.value === period)?.label ?? '-';
  if (type === 2) return QUARTER_OPTIONS.find((item) => item.value === period)?.label ?? '-';
  return '-';
}

export default function ReportSummaryScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [items, setItems] = useState<SysReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [typeReport, setTypeReport] = useState<number | null>(null);
  const [period, setPeriod] = useState<number | null>(null);
  const [year, setYear] = useState<number | null>(new Date().getFullYear());
  const [status, setStatus] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmAction, setConfirmAction] = useState<null | 'approve' | 'submit' | 'cancel'>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const periodOptions = typeReport === 1 ? MONTH_OPTIONS : typeReport === 2 ? QUARTER_OPTIONS : [];
  const hasSelected = selectedIds.length > 0;
  const allSelectedOnPage = items.length > 0 && items.every((item) => selectedIds.includes(item.Id));

  const load = useCallback(async () => {
    setLoading(true);
    const response = await reportService.getReports({
      Filter: filter,
      TypeReport: typeReport,
      Period: typeReport === 3 ? null : period,
      Year: year,
      Status: status,
      Skip: (currentPage - 1) * pageSize,
      Take: pageSize,
    });

    if (!response.IsError && response.Data) {
      setItems(response.Data);
      setTotalItems(response.Count ?? response.Data.length);
      setSelectedIds((prev) => prev.filter((id) => response.Data!.some((item) => item.Id === id)));
    } else if (response.IsError) {
      setItems([]);
      setTotalItems(0);
      Alert.alert('Lỗi', response.Message || 'Không thể tải danh sách báo cáo.');
    }

    setLoading(false);
  }, [currentPage, filter, pageSize, period, status, typeReport, year]);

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

  const resetToFirstPage = () => setCurrentPage(1);

  const handleBatchAction = async () => {
    if (!confirmAction || selectedIds.length === 0) {
      setConfirmAction(null);
      return;
    }

    let response;
    if (confirmAction === 'approve') {
      response = await reportService.approveReports(selectedIds);
    } else if (confirmAction === 'submit') {
      response = await reportService.submitReports(selectedIds);
    } else {
      response = await reportService.cancelReports(selectedIds);
    }

    setConfirmAction(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Thao tác thất bại.');
      return;
    }

    setSelectedIds([]);
    await load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const response = await reportService.deleteReport(deleteId);
    setDeleteId(null);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa báo cáo.');
      return;
    }

    await load();
  };

  const handleExport = async () => {
    if (!hasSelected) {
      Alert.alert('Thông báo', 'Chưa chọn báo cáo để xuất Excel.');
      return;
    }

    const response = await reportService.exportExcelReports(selectedIds);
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

  const columns: ManageTableColumn<SysReport>[] = [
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
      key: 'name',
      title: 'Tên báo cáo',
      width: 280,
      render: (item) => (
        <View style={styles.cellStack}>
          <TableText numberOfLines={2}>{item.Name || 'Báo cáo'}</TableText>
          <TableText tone="muted" numberOfLines={1}>{item.Code || item.Id}</TableText>
        </View>
      ),
    },
    {
      key: 'type',
      title: 'Loai',
      width: 130,
      render: (item) => <TableBadge label={typeLabel(item.TypeReport)} color={C.primary} />,
    },
    {
      key: 'period',
      title: 'Ky / Nam',
      width: 110,
      align: 'center',
      render: (item) => (
        <View style={styles.centerStack}>
          <TableText align="center">{periodLabel(item.TypeReport, item.Period)}</TableText>
          <TableText tone="muted" align="center">{item.Year || '-'}</TableText>
        </View>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: 130,
      align: 'center',
      render: (item) => {
        const meta = statusMeta(item.Status);
        return <TableBadge label={meta.label} color={meta.color} />;
      },
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: 112,
      align: 'center',
      render: (item) => (
        <View style={styles.actionCell}>
          <TableActionButton
            icon="create-outline"
            color={C.primary}
            onPress={() => router.push(`/manage/report/summary/${item.Id}` as any)}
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
      <AppHeader title="Báo cáo tổng hợp" showBack />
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
                onPress: () => router.push('/manage/report/summary/new'),
              },
              {
                key: 'approve',
                icon: 'checkmark-done-outline',
                color: C.success,
                active: hasSelected,
                disabled: !hasSelected,
                onPress: () => setConfirmAction('approve'),
              },
              {
                key: 'submit',
                icon: 'paper-plane-outline',
                color: C.primary,
                active: hasSelected,
                disabled: !hasSelected,
                onPress: () => setConfirmAction('submit'),
              },
              {
                key: 'cancel',
                icon: 'ban-outline',
                color: C.error,
                active: hasSelected,
                disabled: !hasSelected,
                onPress: () => setConfirmAction('cancel'),
              },
              {
                key: 'export',
                icon: 'download-outline',
                color: C.primary,
                active: false,
                disabled: !hasSelected,
                onPress: handleExport,
              },
            ]}
          />
          <SearchFilterBar
            value={filter}
            onChangeText={(value) => {
              setFilter(value);
              resetToFirstPage();
            }}
            onSubmitEditing={load}
            placeholder="Tìm theo tên báo cáo"
          />
          <AppSelectField
            label="Loại báo cáo"
            value={typeReport}
            clearable
            emptyLabel="Tất cả loại báo cáo"
            options={TYPE_OPTIONS}
            onChange={(value) => {
              setTypeReport(value);
              setPeriod(null);
              resetToFirstPage();
            }}
          />
          {periodOptions.length > 0 ? (
            <AppSelectField
              label="Ky"
              value={period}
              clearable
              emptyLabel="Tất cả kỳ"
              options={periodOptions}
              onChange={(value) => {
                setPeriod(value);
                resetToFirstPage();
              }}
            />
          ) : null}
          <AppSelectField
            label="Nam"
            value={year}
            clearable
            emptyLabel="Tất cả năm"
            options={YEAR_OPTIONS}
            onChange={(value) => {
              setYear(value);
              resetToFirstPage();
            }}
          />
          <AppSelectField
            label="Trạng thái"
            value={status}
            clearable
            emptyLabel="Tất cả trạng thái"
            options={STATUS_OPTIONS.map(({ color: _color, ...item }) => ({ label: item.label, value: item.value }))}
            onChange={(value) => {
              setStatus(value);
              resetToFirstPage();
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
          emptyIcon="stats-chart-outline"
          emptyTitle="Không có báo cáo"
          emptySubtitle="Thử đổi bộ lọc hoặc tạo báo cáo mới."
          onRowPress={(item) => router.push(`/manage/report/summary/${item.Id}` as any)}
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
        visible={confirmAction !== null}
        title={
          confirmAction === 'approve'
            ? 'Phê duyệt báo cáo?'
            : confirmAction === 'submit'
              ? 'Nộp báo cáo?'
              : 'Hủy báo cáo?'
        }
        message={`Xác nhận thao tác với ${selectedIds.length} báo cáo đã chọn.`}
        onConfirm={handleBatchAction}
        onCancel={() => setConfirmAction(null)}
        danger={confirmAction === 'cancel'}
      />

      <ConfirmDialog
        visible={!!deleteId}
        title="Xóa báo cáo?"
        message="Báo cáo sẽ bị xóa khỏi hệ thống."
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
  cellStack: {
    gap: 2,
    width: '100%',
  },
  centerStack: {
    gap: 2,
    alignItems: 'center',
    width: '100%',
  },
  actionCell: {
    flexDirection: 'row',
    gap: 8,
  },
});
