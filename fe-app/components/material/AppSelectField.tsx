import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Button, Checkbox, Divider, HelperText, Portal, Searchbar, Surface, Text, TextInput, TouchableRipple } from 'react-native-paper';

export interface SelectOption<T = string> {
  label: string;
  value: T;
  description?: string;
  disabled?: boolean;
}

interface AppSelectFieldProps<T = string> {
  label: string;
  placeholder?: string;
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  multiple?: false;
  searchable?: boolean;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  clearable?: boolean;
  emptyLabel?: string;
}

interface AppMultiSelectFieldProps<T = string> {
  label: string;
  placeholder?: string;
  options: SelectOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  multiple: true;
  searchable?: boolean;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  emptyLabel?: string;
}

type Props<T = string> = AppSelectFieldProps<T> | AppMultiSelectFieldProps<T>;

type AnchorRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function AppSelectField<T = string>(props: Props<T>) {
  const triggerRef = useRef<View>(null);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);

  const multiple = !!props.multiple;
  const singleProps = props as AppSelectFieldProps<T>;
  const multiProps = props as AppMultiSelectFieldProps<T>;
  const canClear = !multiple && singleProps.clearable !== false;
  const emptyLabel = props.emptyLabel ?? 'Không chọn';
  const selectedMultipleCount = multiple ? multiProps.value.length : 0;

  const filteredOptions = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return props.options;

    return props.options.filter((option) => (
      option.label.toLowerCase().includes(keyword)
      || option.description?.toLowerCase().includes(keyword)
    ));
  }, [props.options, search]);

  const selectedLabel = useMemo(() => {
    if (multiple) {
      const values = new Set(multiProps.value.map((item) => String(item)));
      const labels = props.options
        .filter((option) => values.has(String(option.value)))
        .map((option) => option.label);

      if (labels.length === 0) return '';
      if (labels.length <= 2) return labels.join(', ');
      return `${labels.length} muc đã chọn`;
    }

    return props.options.find((option) => String(option.value) === String(singleProps.value))?.label ?? '';
  }, [multiple, multiProps.value, props.options, singleProps.value]);

  const selectionMeta = useMemo(() => {
    if (!multiple) {
      return props.options.find((option) => String(option.value) === String(singleProps.value))?.description ?? '';
    }

    return selectedMultipleCount > 0 ? `${selectedMultipleCount} giá trị đang được chọn` : '';
  }, [multiple, props.options, selectedMultipleCount, singleProps.value]);

  const closeDropdown = useCallback(() => {
    setVisible(false);
    setSearch('');
  }, []);

  const measureAnchor = useCallback((onMeasured?: () => void) => {
    requestAnimationFrame(() => {
      triggerRef.current?.measureInWindow((x, y, width, height) => {
        setAnchor({ x, y, width, height });
        onMeasured?.();
      });
    });
  }, []);

  const openDropdown = () => {
    if (props.disabled) return;
    measureAnchor(() => setVisible(true));
  };

  const toggleOption = (option: SelectOption<T>) => {
    if (option.disabled) return;

    if (multiple) {
      const exists = multiProps.value.some((item) => String(item) === String(option.value));
      multiProps.onChange(
        exists
          ? multiProps.value.filter((item) => String(item) !== String(option.value))
          : [...multiProps.value, option.value]
      );
      return;
    }

    singleProps.onChange(option.value);
    closeDropdown();
  };

  const clearSelection = () => {
    if (multiple) {
      multiProps.onChange([]);
      return;
    }

    singleProps.onChange(null);
    closeDropdown();
  };

  const spaceBelow = anchor ? windowHeight - (anchor.y + anchor.height) - 16 : 0;
  const spaceAbove = anchor ? anchor.y - 16 : 0;
  const shouldOpenAbove = anchor ? spaceBelow < 180 && spaceAbove > spaceBelow : false;
  const availableSpace = Math.max(160, shouldOpenAbove ? spaceAbove : spaceBelow);
  const dropdownMaxHeight = Math.min(340, availableSpace);
  const dropdownTop = anchor
    ? shouldOpenAbove
      ? Math.max(12, anchor.y - dropdownMaxHeight - 6)
      : anchor.y + anchor.height + 6
    : 0;
  const dropdownLeft = anchor ? Math.max(12, Math.min(anchor.x, windowWidth - anchor.width - 12)) : 12;
  const dropdownWidth = anchor ? Math.min(anchor.width, windowWidth - 24) : windowWidth - 24;
  const hasClearAction = (canClear && singleProps.value != null) || (multiple && selectedMultipleCount > 0);

  return (
    <View style={styles.wrapper}>
      <View ref={triggerRef} collapsable={false} onLayout={() => visible && measureAnchor()}>
        <Pressable onPress={openDropdown} disabled={props.disabled} accessibilityRole="button">
          <View pointerEvents="none">
            <TextInput
              mode="outlined"
              dense
              label={props.label}
              value={selectedLabel}
              placeholder={props.placeholder ?? emptyLabel}
              editable={false}
              error={!!props.errorText}
              disabled={props.disabled}
              right={<TextInput.Icon icon={visible ? 'chevron-up' : 'chevron-down'} />}
            />
          </View>
        </Pressable>
      </View>

      {selectionMeta ? (
        <Text variant="bodySmall" style={styles.selectionMeta}>
          {selectionMeta}
        </Text>
      ) : null}

      {props.errorText ? <HelperText type="error">{props.errorText}</HelperText> : null}
      {!props.errorText && props.helperText ? <HelperText type="info">{props.helperText}</HelperText> : null}

      <Portal>
        <Modal visible={visible} onDismiss={closeModal} contentContainerStyle={styles.modal}>
          <Surface style={styles.surface}>
            <View style={styles.header}>
              <View style={styles.headerTextBlock}>
                <Text variant="titleMedium">{props.label}</Text>
                <Text variant="bodySmall">
                  {multiple ? 'Chọn một hoặc nhiều giá trị' : 'Chọn một giá trị'}
                </Text>
              </View>
              {(canClear && singleProps.value != null) || (multiple && selectedMultipleCount > 0) ? (
                <Button compact mode="text" onPress={clearSelection}>
                  Bo chon
                </Button>
              ) : null}
            </View>

            {props.searchable !== false ? (
              <Searchbar
                placeholder="Tìm kiếm"
                value={search}
                onChangeText={setSearch}
              />
            ) : null}

            <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
              {!multiple && canClear ? (
                <>
                  <TouchableRipple onPress={clearSelection}>
                    <View style={styles.optionRow}>
                      <View style={styles.optionText}>
                        <Text variant="bodyMedium">{emptyLabel}</Text>
                        <Text variant="bodySmall">Xóa giá trị hiện tại</Text>
                      </View>
                    </View>
                  </TouchableRipple>
                  {filteredOptions.length > 0 ? <Divider /> : null}
                </>
              ) : null}

              {filteredOptions.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text variant="bodyMedium">Không có dữ liệu phù hợp</Text>
                </View>
              ) : (
                filteredOptions.map((option, index) => {
                  const checked = multiple
                    ? multiProps.value.some((item) => String(item) === String(option.value))
                    : String(singleProps.value) === String(option.value);

                  return (
                    <View key={String(option.value)}>
                      <TouchableRipple disabled={option.disabled} onPress={() => toggleOption(option)}>
                        <View style={styles.optionRow}>
                          {multiple ? (
                            <Checkbox status={checked ? 'checked' : 'unchecked'} disabled={option.disabled} />
                          ) : null}
                          <View style={styles.optionText}>
                            <Text variant="bodyMedium">{option.label}</Text>
                            {option.description ? <Text variant="bodySmall">{option.description}</Text> : null}
                          </View>
                          {!multiple && checked ? <Text variant="labelMedium">Đã chọn</Text> : null}
                        </View>
                      </TouchableRipple>
                      {index < filteredOptions.length - 1 ? <Divider /> : null}
                    </View>
                  );
                })
              )}
            </ScrollView>

            <View style={styles.footer}>
              <Button mode="contained-tonal" onPress={closeModal}>
                Dong
              </Button>
            </View>
          </Surface>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 2,
  },
  selectionMeta: {
    marginTop: 4,
    opacity: 0.75,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  dropdown: {
    position: 'absolute',
    borderRadius: 12,
    overflow: 'hidden',
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
  },
  headerTextBlock: {
    flex: 1,
    gap: 2,
  },
  headerHint: {
    opacity: 0.68,
  },
  searchbar: {
    marginHorizontal: 10,
    marginBottom: 8,
    height: 42,
    borderRadius: 8,
  },
  searchInput: {
    minHeight: 42,
  },
  list: {
    flexGrow: 0,
  },
  listContent: {
    paddingBottom: 4,
  },
  optionRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  disabledOption: {
    opacity: 0.48,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionDescription: {
    opacity: 0.68,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 12,
  },
});
