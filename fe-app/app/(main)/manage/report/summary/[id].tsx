import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { useScrollTopControl } from '@/components/layout/use-scroll-top-control';
import { AppSelectField, AppTextField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ReportDetail, SaveReportRequest, SysReport } from '@/models/report';
import { reportService } from '@/services/report.service';

const TYPE_OPTIONS = [
  { label: 'Báo cáo tháng', value: 1 },
  { label: 'Báo cáo quý', value: 2 },
  { label: 'Báo cáo năm', value: 3 },
];

const STATUS_OPTIONS = [
  { id: 0, label: 'Nhập', color: '#94A3B8' },
  { id: 1, label: 'Đã nộp', color: '#3B82F6' },
  { id: 2, label: 'Đã duyệt', color: '#16A34A' },
  { id: -1, label: 'Đã hủy', color: '#EF4444' },
];

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  label: `Tháng ${index + 1}`,
  value: index + 1,
}));

const QUARTER_OPTIONS = [
  { label: 'Quý 1', value: 1 },
  { label: 'Quý 2', value: 2 },
  { label: 'Quý 3', value: 3 },
  { label: 'Quý 4', value: 4 },
];

const YEAR_OPTIONS = Array.from({ length: 7 }, (_, index) => {
  const year = new Date().getFullYear() - 3 + index;
  return { label: String(year), value: year };
});

function statusMeta(status?: number | null) {
  return STATUS_OPTIONS.find((item) => item.id === status) ?? STATUS_OPTIONS[0];
}

function removeVietnameseTones(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd')
    .replace(/\u0110/g, 'D')
    .toLowerCase();
}

export default function ReportSummaryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { scrollRef, handleScroll } = useScrollTopControl<any>();
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [detailFilter, setDetailFilter] = useState('');
  const [report, setReport] = useState<SysReport>({
    Id: '',
    Name: '',
    TypeReport: 1,
    Period: 1,
    Year: new Date().getFullYear(),
    Status: 0,
    Note: '',
    ReportDetails: [],
  });

  const canEdit = isNew || report.Status === 0 || report.Status == null;
  const canSynthesize = report.Status === 0 || report.Status == null;
  const periodOptions = report.TypeReport === 1 ? MONTH_OPTIONS : report.TypeReport === 2 ? QUARTER_OPTIONS : [];
  const statusItem = statusMeta(report.Status);

  useEffect(() => {
    if (isNew) return;

    let mounted = true;

    const load = async () => {
      setLoading(true);
      const response = await reportService.getReportById(id);
      if (mounted && !response.IsError && response.Data) {
        setReport({
          ...response.Data,
          ReportDetails: response.Data.ReportDetails ?? [],
        });
      } else if (mounted) {
        Alert.alert('Lỗi', response.Message || 'Không tải chi tiết báo cáo.');
      }
      if (mounted) {
        setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [id, isNew]);

  const filteredDetails = useMemo(() => {
    const sorted = [...(report.ReportDetails ?? [])].sort((a, b) => (a.OrderIndex ?? 0) - (b.OrderIndex ?? 0));
    if (!detailFilter.trim()) return sorted;
    const keyword = removeVietnameseTones(detailFilter.trim());
    return sorted.filter((item) => (
      removeVietnameseTones(item.IndicatorName || '').includes(keyword)
      || removeVietnameseTones(item.Note || '').includes(keyword)
    ));
  }, [detailFilter, report.ReportDetails]);

  const updateField = (key: keyof SysReport, value: string | number | null) => {
    setReport((prev) => ({ ...prev, [key]: value }));
  };

  const updateDetailNote = (target: ReportDetail, value: string) => {
    setReport((prev) => ({
      ...prev,
      ReportDetails: (prev.ReportDetails ?? []).map((item) => (
        item === target
          || (
            item.OrderIndex === target.OrderIndex
            && item.Indicator === target.Indicator
            && item.IndicatorName === target.IndicatorName
          )
          ? { ...item, Note: value }
          : item
      )),
    }));
  };

  const handleSave = async () => {
    setSaving(true);

    const payload: SaveReportRequest = {
      Id: isNew ? undefined : report.Id,
      Name: report.Name,
      TypeReport: report.TypeReport,
      Period: report.TypeReport === 3 ? null : report.Period,
      Year: report.Year,
      Status: report.Status,
      Note: report.Note,
      ReportDetails: report.ReportDetails,
    };

    const response = isNew
      ? await reportService.createReport(payload)
      : await reportService.updateReport(payload);

    setSaving(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu báo cáo.');
      return;
    }

    const savedId = response.Data?.Id || report.Id;
    if (isNew && savedId) {
      router.replace(`/manage/report/summary/${savedId}` as never);
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã lưu báo cáo.');
  };

  const handleSynthesize = async () => {
    if (!report.TypeReport || !report.Year || ((report.TypeReport === 1 || report.TypeReport === 2) && !report.Period)) {
      Alert.alert('Thông báo', 'Vui lòng chọn đầy đủ loại, kỳ và năm trước khi tổng hợp.');
      return;
    }

    setSynthesizing(true);
    const response = await reportService.synthesize(
      report.TypeReport,
      report.TypeReport === 3 ? null : (report.Period ?? null),
      report.Year
    );
    setSynthesizing(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Tổng hợp thất bại.');
      return;
    }

    setReport((prev) => ({
      ...prev,
      ReportDetails: (response.Data ?? []).map((item: ReportDetail) => ({
        ...item,
        ReportId: prev.Id,
        Note: item.Note ?? '',
      })),
    }));
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải chi tiết báo cáo..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo báo cáo' : 'Chi tiết báo cáo'} showBack />
      <ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.toolbarCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <TouchableOpacity activeOpacity={0.82} onPress={() => router.replace('/manage/report/summary')}>
            <Text style={[styles.backText, { color: C.primary }]}>Quay lại danh sách</Text>
          </TouchableOpacity>
          {!isNew ? (
            <View style={[styles.statusChip, { backgroundColor: `${statusItem.color}22` }]}>
              <Text style={[styles.statusText, { color: statusItem.color }]}>{statusItem.label}</Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Thông tin báo cáo</Text>

          <AppTextField
            label="Tên báo cáo"
            value={report.Name ?? ''}
            onChangeText={(value) => updateField('Name', value)}
            editable={canEdit}
          />

          <AppSelectField
            label="Loại báo cáo"
            value={report.TypeReport ?? null}
            disabled={!canEdit}
            options={TYPE_OPTIONS}
            onChange={(value) => {
              if (value == null) return;
              setReport((prev) => ({
                ...prev,
                TypeReport: value,
                Period: value === 3 ? null : (prev.Period ?? 1),
              }));
            }}
          />

          {periodOptions.length > 0 ? (
            <AppSelectField
              label="Ky"
              value={report.Period ?? null}
              disabled={!canEdit}
              options={periodOptions}
              onChange={(value) => updateField('Period', value)}
              clearable
              emptyLabel="Chưa chọn kỳ"
            />
          ) : null}

          <AppSelectField
            label="Nam"
            value={report.Year ?? null}
            disabled={!canEdit}
            options={YEAR_OPTIONS}
            onChange={(value) => {
              if (value == null) return;
              updateField('Year', value);
            }}
          />

          <AppTextField
            label="Ghi chu"
            value={report.Note ?? ''}
            onChangeText={(value) => updateField('Note', value)}
            editable={canEdit}
            multiline
            style={{ minHeight: 100 }}
          />

          <View style={styles.actionRow}>
            <Button label="Tổng hợp số liệu" onPress={handleSynthesize} loading={synthesizing} disabled={!canSynthesize} style={{ flex: 1 }} />
            <Button label="Lưu báo cáo" onPress={handleSave} loading={saving} disabled={!canEdit} style={{ flex: 1 }} />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={styles.detailHead}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>Chi tiết so lieu</Text>
            <SearchFilterBar
              value={detailFilter}
              onChangeText={setDetailFilter}
              placeholder="Tìm chỉ tiêu"
            />
          </View>

          {filteredDetails.length > 0 ? (
            filteredDetails.map((detail, index) => (
              <View key={`${detail.Indicator}-${index}`} style={[styles.detailCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                <View style={styles.detailTop}>
                  <Text style={[styles.detailIndex, { color: C.primary }]}>{index + 1}</Text>
                  <View style={styles.detailBody}>
                    <Text style={[styles.detailTitle, { color: C.text }]}>{detail.IndicatorName || detail.Indicator || 'Chỉ tiêu'}</Text>
                    <Text style={[styles.detailMeta, { color: C.textMuted }]}>
                      Giá trị: {detail.Value ?? 0} | Đơn vị: {detail.Unit || '-'}
                    </Text>
                  </View>
                </View>

                <AppTextField
                  label="Ghi chú"
                  value={detail.Note ?? ''}
                  onChangeText={(value) => updateDetailNote(detail, value)}
                  editable={canEdit}
                  multiline
                  style={{ minHeight: 84 }}
                />
              </View>
            ))
          ) : (
            <Text style={[styles.emptyText, { color: C.textMuted }]}>Chưa có đủ dữ liệu chi tiết.</Text>
          )}
        </View>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  toolbarCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  backText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  statusChip: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  detailHead: {
    gap: 10,
  },
  detailCard: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 10,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  detailIndex: {
    width: 24,
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  detailBody: {
    flex: 1,
  },
  detailTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    lineHeight: 20,
  },
  detailMeta: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  emptyText: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});
