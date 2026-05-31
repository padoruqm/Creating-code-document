import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { AppSelectField } from '@/components/material';
import { ManagePagination } from '@/components/table/ManageDataTable';
import { PortalNewsCard } from '@/components/portal/PortalNewsCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { mapPortalNewsItem, type PortalNewsItem } from '@/features/portal/utils';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysMasterData } from '@/models/master-data';
import { masterDataService } from '@/services/master-data.service';
import { newsService } from '@/services/news.service';

const PAGE_SIZE = 10;

export default function PortalNewsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [items, setItems] = useState<PortalNewsItem[]>([]);
  const [categories, setCategories] = useState<SysMasterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    const loadCategories = async () => {
      const response = await masterDataService.getMasterData({
        Type: 'NEWS_TYPE',
        IsActive: true,
        Take: 100,
      });

      if (!response.IsError && response.Data) {
        setCategories(response.Data.filter((item) => !!item.Id));
      }
    };

    loadCategories();
  }, []);

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);

      const response = await newsService.getNews({
        IsShow: true,
        Take: PAGE_SIZE,
        Skip: (currentPage - 1) * PAGE_SIZE,
        MasterDataId: selectedCategoryId || undefined,
        Filter: searchText.trim() || undefined,
      });

      if (!response.IsError && response.Data) {
        setItems(response.Data.map(mapPortalNewsItem));
        setTotalItems(response.Count ?? 0);
      } else {
        setItems([]);
        setTotalItems(0);
      }

      setLoading(false);
    };

    loadNews();
  }, [currentPage, searchText, selectedCategoryId]);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  return (
    <View style={styles.container}>
      <View style={[styles.heroSection, { backgroundColor: C.surface }]}>
        <Text style={[styles.heroBadge, { color: C.primary }]}>Tin tức</Text>
        <Text style={[styles.heroTitle, { color: C.text }]}>Cập nhật và tin tức</Text>
        <Text style={[styles.heroSubtitle, { color: C.textMuted }]}>
          Những thông tin mới nhất về sản phẩm, tính năng và câu chuyện từ cộng đồng.
        </Text>

        <SearchFilterBar
          value={searchText}
          onChangeText={(value) => {
            setCurrentPage(1);
            setSearchText(value);
          }}
          placeholder="Tìm kiếm bài viết..."
        />
      </View>

      <View style={styles.section}>
        <AppSelectField
          label="Danh muc"
          value={selectedCategoryId}
          onChange={(value) => {
            setCurrentPage(1);
            setSelectedCategoryId(value);
          }}
          options={categories.map((item) => ({ label: item.Name || 'Danh mục', value: item.Id! }))}
          clearable
          emptyLabel="Tất cả danh mục"
        />

        {loading ? (
          <LoadingView message="Đang tải bài viết..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon="newspaper-outline"
            title="Không tìm thấy bài viết nào"
            subtitle="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc danh mục."
          />
        ) : (
          <View style={styles.newsGrid}>
            {items.map((item) => (
              <PortalNewsCard
                key={item.Id}
                item={item}
                onPress={() => router.push({ pathname: '/portal/news/[id]', params: { id: item.Id } })}
              />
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
  newsGrid: {
    gap: Spacing.md,
  },
});
