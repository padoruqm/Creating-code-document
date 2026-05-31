import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { LoadingView } from '@/components/ui/LoadingView';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { newsService } from '@/services/news.service';
import type { SysNews } from '@/models/news';
import { HtmlArticle } from '@/components/content/HtmlArticle';

function stripHtml(value?: string | null) {
  if (!value) return '';
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function PublicNewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<SysNews | null>(null);
  const [relatedNews, setRelatedNews] = useState<SysNews[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const response = await newsService.getPortalDetail(id, 6);
      if (!response.IsError && response.Data) {
        setNews(response.Data.News);
        setRelatedNews(response.Data.RelatedNews ?? []);
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể tải bài viết.');
      }
      setLoading(false);
    };

    load();
  }, [id]);

  const handleShare = async () => {
    if (!news) return;
    await Share.share({
      title: news.Title || 'Tin tức',
      message: `${news.Title || 'Tin tức'}\n\n${news.Description || stripHtml(news.Content)}`,
    });
  };

  if (loading || !news) {
    return <AppScreen><LoadingView message="Đang tải bài viết..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title="Chi tiết tin tức" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.category, { color: C.primary }]}>{news.MasterData?.Name || 'Tin tức'}</Text>
          <Text style={[styles.title, { color: C.text }]}>{news.Title}</Text>
          <Text style={[styles.meta, { color: C.textMuted }]}>
            {[news.Author, news.ActiveAt ? new Date(news.ActiveAt).toLocaleDateString('vi-VN') : null].filter(Boolean).join(' • ')}
          </Text>
          {news.Description ? <Text style={[styles.description, { color: C.text }]}>{news.Description}</Text> : null}
          <HtmlArticle html={news.Content} />
          <Button label="Chia sẻ bài viết" onPress={handleShare} fullWidth />
        </View>

        {relatedNews.length > 0 ? (
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>Bài viết liên quan</Text>
            {relatedNews.map((item) => (
              <TouchableOpacity
                key={item.Id}
                activeOpacity={0.82}
                onPress={() => router.replace({ pathname: '/portal/news/[id]', params: { id: item.Id } })}
                style={styles.relatedItem}
              >
                <Text style={[styles.relatedTitle, { color: C.text }]}>{item.Title}</Text>
                <Text style={[styles.relatedMeta, { color: C.textMuted }]} numberOfLines={2}>
                  {item.Description || item.Author}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
  category: { fontSize: FontSize.xs, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  title: { fontSize: FontSize.xl, fontWeight: '800', lineHeight: 28 },
  meta: { fontSize: FontSize.xs },
  description: { fontSize: FontSize.md, lineHeight: 22, fontWeight: '600' },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '700' },
  relatedItem: { gap: 4, paddingVertical: 8 },
  relatedTitle: { fontSize: FontSize.sm, fontWeight: '700' },
  relatedMeta: { fontSize: FontSize.xs, lineHeight: 18 },
});
