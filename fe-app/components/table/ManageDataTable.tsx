import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, type TextStyle, type ViewStyle } from 'react-native';
import { Checkbox, DataTable, Surface } from 'react-native-paper';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type TableAlign = 'left' | 'center' | 'right';

export interface ManageTableColumn<T> {
  key: string;
  title: string;
  width: number;
  align?: TableAlign;
  headerRender?: React.ReactNode;
  render: (item: T, index: number) => React.ReactNode;
}

interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
}

interface ManageDataTableProps<T> {
  columns: ManageTableColumn<T>[];
  data: T[];
  keyExtractor: (item: T, index: number) => string;
  loading?: boolean;
  emptyIcon?: keyof typeof Ionicons.glyphMap;
  emptyTitle?: string;
  emptySubtitle?: string;
  onRowPress?: (item: T) => void;
  pagination?: PaginationProps;
}

export function ManageDataTable<T>({
  columns,
  data,
  keyExtractor,
  loading = false,
  emptyIcon = 'list-outline',
  emptyTitle = 'Không có dữ liệu',
  emptySubtitle,
  onRowPress,
  pagination,
}: ManageDataTableProps<T>) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const totalWidth = columns.reduce((sum, column) => sum + column.width, 0);
  const headerBackground = scheme === 'dark' ? '#123E7A' : '#0F4C81';

  return (
    <Surface
      mode="flat"
      style={[
        styles.shell,
        {
          backgroundColor: C.card,
          borderColor: C.border,
          shadowColor: scheme === 'dark' ? '#000000' : C.primary,
        },
      ]}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tableScrollContent}>
        <DataTable style={{ minWidth: totalWidth }}>
          <DataTable.Header style={[styles.headerRow, { backgroundColor: headerBackground, borderBottomColor: headerBackground }]}>
            {columns.map((column, index) => (
              <View
                key={column.key}
                style={[
                  styles.columnShell,
                  {
                    width: column.width,
                    borderRightColor: `${headerBackground}80`,
                    borderRightWidth: index === columns.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                {column.headerRender ? (
                  <View style={[styles.headerNodeCell, justifyCell(column.align)]}>
                    {column.headerRender}
                  </View>
                ) : (
                  <DataTable.Title
                    numeric={column.align === 'right'}
                    style={[styles.paperHeaderCell, justifyCell(column.align)]}
                    textStyle={[styles.headerText, { color: '#FFFFFF', textAlign: column.align ?? 'left' }]}
                  >
                    {column.title}
                  </DataTable.Title>
                )}
              </View>
            ))}
          </DataTable.Header>

          {loading && data.length === 0 ? (
            <View style={styles.placeholder}>
              <LoadingView />
            </View>
          ) : data.length === 0 ? (
            <View style={styles.placeholder}>
              <EmptyState icon={emptyIcon} title={emptyTitle} subtitle={emptySubtitle} />
            </View>
          ) : (
            data.map((item, index) => (
              <DataTable.Row
                key={keyExtractor(item, index)}
                onPress={onRowPress ? () => onRowPress(item) : undefined}
                style={[
                  styles.bodyRow,
                  {
                    backgroundColor: index % 2 === 0 ? C.card : C.surface,
                    borderBottomColor: index === data.length - 1 ? 'transparent' : C.border,
                  },
                ]}
              >
                {columns.map((column, columnIndex) => (
                  <View
                    key={column.key}
                    style={[
                      styles.columnShell,
                      {
                        width: column.width,
                        borderRightColor: C.border,
                        borderRightWidth: columnIndex === columns.length - 1 ? 0 : StyleSheet.hairlineWidth,
                      },
                    ]}
                  >
                    <DataTable.Cell numeric={column.align === 'right'} style={[styles.paperBodyCell, justifyCell(column.align)]}>
                      <View style={[styles.cellContent, alignCell(column.align)]}>
                        {column.render(item, index)}
                      </View>
                    </DataTable.Cell>
                  </View>
                ))}
              </DataTable.Row>
            ))
          )}
        </DataTable>
      </ScrollView>

      {pagination ? <ManagePagination {...pagination} /> : null}
    </Surface>
  );
}

export function TableText({
  children,
  tone = 'default',
  align = 'left',
  numberOfLines = 1,
  mono = false,
}: {
  children?: React.ReactNode;
  tone?: 'default' | 'muted' | 'primary' | 'danger' | 'success';
  align?: TableAlign;
  numberOfLines?: number;
  mono?: boolean;
}) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  const color = tone === 'muted'
    ? C.textMuted
    : tone === 'primary'
      ? C.primary
      : tone === 'danger'
        ? C.error
        : tone === 'success'
          ? C.success
          : C.text;

  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        styles.bodyText,
        {
          color,
          textAlign: align,
          fontFamily: mono ? 'monospace' : undefined,
        },
      ]}
    >
      {children ?? '-'}
    </Text>
  );
}

export function TableBadge({ label, color }: { label: string; color?: string }) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const tint = color ?? C.primary;

  return (
    <View style={[styles.badge, { backgroundColor: `${tint}20`, borderColor: `${tint}30` }]}>
      <Text style={[styles.badgeText, { color: tint }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function TableCheckbox({ checked, onPress }: { checked: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={(event) => {
        event.stopPropagation();
        onPress();
      }}
      style={styles.checkbox}
    >
      <Checkbox status={checked ? 'checked' : 'unchecked'} />
    </TouchableOpacity>
  );
}

export function TableActionButton({
  icon,
  color,
  onPress,
  disabled = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      onPress={(event) => {
        event.stopPropagation();
        onPress();
      }}
      style={[
        styles.actionButton,
        {
          backgroundColor: disabled ? C.surface : `${color}18`,
          borderColor: disabled ? C.border : `${color}36`,
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={16} color={disabled ? C.textMuted : color} />
    </TouchableOpacity>
  );
}

export function ManagePagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 30, 40, 50],
}: PaginationProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPageIndex = Math.min(Math.max(page, 1), totalPages) - 1;
  const start = totalItems === 0 ? 0 : currentPageIndex * pageSize + 1;
  const end = totalItems === 0 ? 0 : Math.min((currentPageIndex + 1) * pageSize, totalItems);

  return (
    <DataTable.Pagination
      page={currentPageIndex}
      numberOfPages={totalPages}
      onPageChange={(pageIndex) => onPageChange(pageIndex + 1)}
      label={`${start}-${end} trên ${totalItems} bản ghi`}
      showFastPaginationControls
      numberOfItemsPerPage={onPageSizeChange ? pageSize : undefined}
      numberOfItemsPerPageList={onPageSizeChange ? pageSizeOptions : undefined}
      onItemsPerPageChange={onPageSizeChange}
      selectPageDropdownLabel={onPageSizeChange ? 'Số dòng' : undefined}
      style={[styles.pagination, { borderTopColor: C.border, backgroundColor: C.card }]}
    />
  );
}

function justifyCell(align: TableAlign = 'left'): ViewStyle {
  if (align === 'center') {
    return { justifyContent: 'center' as const };
  }
  if (align === 'right') {
    return { justifyContent: 'flex-end' as const };
  }
  return { justifyContent: 'flex-start' as const };
}

function alignCell(align: TableAlign = 'left'): ViewStyle {
  if (align === 'center') {
    return { alignItems: 'center' as const };
  }
  if (align === 'right') {
    return { alignItems: 'flex-end' as const };
  }
  return { alignItems: 'flex-start' as const };
}

const styles = {
  shell: {
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: Radius.lg,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  } as ViewStyle,
  tableScrollContent: {
    flexGrow: 1,
  } as ViewStyle,
  headerRow: {
    minHeight: 52,
    borderBottomWidth: 1,
  } as ViewStyle,
  bodyRow: {
    minHeight: 54,
    borderBottomWidth: 1,
  } as ViewStyle,
  columnShell: {} as ViewStyle,
  paperHeaderCell: {
    minHeight: 52,
    paddingHorizontal: 12,
  } as ViewStyle,
  headerNodeCell: {
    minHeight: 52,
    paddingHorizontal: 12,
    alignItems: 'center',
  } as ViewStyle,
  paperBodyCell: {
    minHeight: 54,
    paddingHorizontal: 12,
  } as ViewStyle,
  cellContent: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
    minHeight: 36,
  } as ViewStyle,
  headerText: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  } as TextStyle,
  bodyText: {
    fontSize: FontSize.sm,
    lineHeight: 19,
  } as TextStyle,
  placeholder: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.lg,
  } as ViewStyle,
  badge: {
    maxWidth: '100%',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  } as ViewStyle,
  badgeText: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  } as TextStyle,
  checkbox: {
    marginHorizontal: -8,
  } as ViewStyle,
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  pagination: {
    paddingHorizontal: 8,
    paddingBottom: 8,
    borderTopWidth: 1,
  } as ViewStyle,
};
