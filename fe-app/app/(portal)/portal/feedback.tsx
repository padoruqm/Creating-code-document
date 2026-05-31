import React, { useEffect, useState } from 'react';
import { FontAwesome6 } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { AppSelectField } from '@/components/material';
import { ManagePagination } from '@/components/table/ManageDataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { getFeedbackDisplayName, getFeedbackInitial } from '@/features/portal/utils';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysFeedback } from '@/models/feedback';
import type { SysMasterData } from '@/models/master-data';
import { feedbackService } from '@/services/feedback.service';
import { masterDataService } from '@/services/master-data.service';

const PAGE_SIZE = 9;
const STAR_OPTIONS = [1, 2, 3, 4, 5];

export default function PortalFeedbackScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [feedbacks, setFeedbacks] = useState<SysFeedback[]>([]);
  const [feedbackTypes, setFeedbackTypes] = useState<SysMasterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    const loadTypes = async () => {
      const response = await masterDataService.getMasterData({
        Type: 'FEEDBACK_TYPE',
        IsActive: true,
        Take: 50,
      });

      if (!response.IsError && response.Data) {
        setFeedbackTypes(response.Data);
      }
    };

    loadTypes();
  }, []);

  useEffect(() => {
    const loadFeedbacks = async () => {
      setLoading(true);

      const response = await feedbackService.getPortalFeedbacks({
        Take: PAGE_SIZE,
        Skip: (currentPage - 1) * PAGE_SIZE,
        TypeId: selectedTypeId || undefined,
        Filter: searchText.trim() || undefined,
      });

      if (!response.IsError && response.Data) {
        setFeedbacks(response.Data);
        setTotalItems(response.Count ?? response.Data.length);
      } else {
        setFeedbacks([]);
        setTotalItems(0);
      }

      setLoading(false);
    };

    loadFeedbacks();
  }, [currentPage, searchText, selectedTypeId]);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  return (
    <View style={styles.container}>
      <View style={[styles.heroSection, { backgroundColor: C.surface }]}>
        <Text style={[styles.heroBadge, { color: C.primary }]}>Phản hồi</Text>
        <Text style={[styles.heroTitle, { color: C.text }]}>Phản hồi người dùng</Text>
        <Text style={[styles.heroSubtitle, { color: C.textMuted }]}>
          Xem những đánh giá và chia sẻ thực tế từ người dùng đã trải nghiệm nền tảng.
        </Text>

        <SearchFilterBar
          value={searchText}
          onChangeText={(value) => {
            setCurrentPage(1);
            setSearchText(value);
          }}
          placeholder="Tìm kiếm phản hồi..."
        />
      </View>

      <View style={styles.section}>
        <AppSelectField
          label="Loại phản hồi"
          value={selectedTypeId}
          onChange={(value) => {
            setCurrentPage(1);
            setSelectedTypeId(value);
          }}
          options={feedbackTypes.filter((item) => !!item.Id).map((item) => ({ label: item.Name || 'Loai', value: item.Id! }))}
          clearable
          emptyLabel="Tất cả loại phản hồi"
        />

        {loading ? (
          <LoadingView message="Đang tải phản hồi..." />
        ) : feedbacks.length === 0 ? (
          <EmptyState
            icon="chatbox-ellipses-outline"
            title="Không tìm thấy phản hồi"
            subtitle="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc loại phản hồi."
          />
        ) : (
          <View style={styles.feedbackGrid}>
            {feedbacks.map((item) => (
              <View key={item.Id} style={[styles.feedbackCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <View style={styles.feedbackHead}>
                  <View style={[styles.avatar, { backgroundColor: C.primary + '18' }]}>
                    <Text style={[styles.avatarText, { color: C.primary }]}>{getFeedbackInitial(item)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.name, { color: C.text }]}>{getFeedbackDisplayName(item)}</Text>
                    <Text style={[styles.meta, { color: C.textMuted }]}>
                      {item.Type?.Name || 'Đánh giá người dùng'}
                    </Text>
                  </View>
                </View>
                <View style={styles.starsRow} accessibilityLabel={`Đánh giá ${item.Star || 5} sao`}>
                  {STAR_OPTIONS.map((star) => (
                    <FontAwesome6
                      key={`${item.Id}-star-${star}`}
                      name="star"
                      size={14}
                      solid
                      color={star <= (item.Star || 5) ? '#F59E0B' : '#CBD5E1'}
                    />
                  ))}
                </View>
                <Text style={[styles.content, { color: C.textMuted }]}>{item.Content}</Text>
              </View>
            ))}
          </View>
        )}

        {!loading && totalPages > 1 ? (
          <ManagePagination
            page={currentPage}
            pageSize={PAGE_SIZE}
            totalItems={totalItems}
            onPageChange={setCurrentPage}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    gap: Spacing.lg,
  },
  heroSection: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: 12,
  },
  heroBadge: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: FontSize.xxxl,
    fontWeight: '800',
    lineHeight: 38,
  },
  heroSubtitle: {
    fontSize: FontSize.sm,
    lineHeight: 22,
  },
  section: {
    gap: Spacing.md,
  },
  feedbackGrid: {
    gap: Spacing.md,
  },
  feedbackCard: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    gap: 10,
  },
  feedbackHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  name: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  meta: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  content: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});
