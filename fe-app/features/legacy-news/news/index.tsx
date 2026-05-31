import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { SearchFilterBar } from '@/components/form/SearchFilterBar';
import { DataListItem } from '@/components/table/DataListItem';
import { LoadingView } from '@/components/ui/LoadingView';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spacing } from '@/constants/theme';
import { newsService } from '@/services/news.service';
import type { SysNews } from '@/models/news';

export default function PublicNewsScreen() {
  const [items, setItems] = useState<SysNews[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const response = await newsService.getNews({ IsShow: true, Filter: filter, Skip: 0, Take: 20 });
    if (!response.IsError && response.Data) {
      setItems(response.Data);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppScreen>
      <AppHeader title="Tin tức" showBack />
      <FlatList
        data={items}
        keyExtractor={(item) => item.Id}
        renderItem={({ item }) => (
          <DataListItem
            title={item.Title || 'Tin tức'}
            subtitle={item.Description || item.Author}
            meta={[item.MasterData?.Name, item.Author].filter(Boolean).join(' • ')}
            badges={item.IsTypical ? [{ label: 'Nổi bật', color: '#F6E05E' }] : []}
            onPress={() => router.push({ pathname: '/portal/news/[id]', params: { id: item.Id } })}
          />
        )}
        ListHeaderComponent={
          <SearchFilterBar
            value={filter}
            onChangeText={setFilter}
            onSubmitEditing={load}
            placeholder="Tìm kiếm tin tức"
          />
        }
        ListHeaderComponentStyle={{ padding: Spacing.md, paddingBottom: 0 }}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, flexGrow: 1 }}
        ListEmptyComponent={loading ? <LoadingView /> : <EmptyState icon="newspaper-outline" title="Không có tin tức" />}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#6C63FF" />}
      />
    </AppScreen>
  );
}
