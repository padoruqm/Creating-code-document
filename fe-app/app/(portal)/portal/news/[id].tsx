import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { HtmlArticle } from '@/components/content/HtmlArticle';
import { PortalNewsCard } from '@/components/portal/PortalNewsCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import {
  buildExcerpt,
  formatPortalDate,
  mapPortalNewsItem,
  stripHtml,
  type PortalNewsItem,
} from '@/features/portal/utils';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysNews } from '@/models/news';
import { newsService } from '@/services/news.service';

export default function PortalNewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [news, setNews] = useState<SysNews | null>(null);
  const [relatedNews, setRelatedNews] = useState<PortalNewsItem[]>([]);
  const [shareMessage, setShareMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setNotFound(false);

      const response = await newsService.getPortalDetail(id, 6);
      if (!response.IsError && response.Data) {
        setNews(response.Data.News);
        setRelatedNews((response.Data.RelatedNews ?? []).map(mapPortalNewsItem));
      } else {
        setNotFound(true);
        setNews(null);
        setRelatedNews([]);
      }

      setLoading(false);
    };

    load();
  }, [id]);

  useEffect(() => {
    if (!shareMessage) return;

    const timeout = setTimeout(() => setShareMessage(''), 2200);
    return () => clearTimeout(timeout);
  }, [shareMessage]);

  const shareArticle = async () => {
    if (!news) return;

    try {
      await Share.share({
        title: news.Title || 'Tin tức',
        message: `${news.Title || 'Tin tức'}\n\n${news.Description || stripHtml(news.Content)}`,
      });
      setShareMessage('Đã mở chia sẻ');
    } catch {
      setShareMessage('Không thể chia sẻ');
    }
  };

  if (loading) {
    return <LoadingView message="Đang tải bài viết..." />;
  }

  if (notFound || !news) {
    return (
      <View style={styles.container}>
        <EmptyState
          icon="document-text-outline"
          title="Không tìm thấy bài viết"
          subtitle="Bài viết có thể đã bị gỡ bỏ hoặc liên kết không hợp lệ."
          actionLabel="Quay lại danh sách"
          onAction={() => router.push('/portal/news')}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.heroSection, { backgroundColor: C.surface }]}>
        <TouchableOpacity
          activeOpacity={0.84}
          onPress={() => router.push('/portal/news')}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back-outline" size={16} color={C.primary} />
          <Text style={[styles.backText, { color: C.primary }]}>Tin tức</Text>
        </TouchableOpacity>

        <Text style={[styles.meta, { color: C.textMuted }]}>
          {[news.MasterData?.Name, formatPortalDate(news.ActiveAt), news.Author || 'Admin']
            .filter(Boolean)
            .join(' | ')}
        </Text>

        <Text style={[styles.title, { color: C.text }]}>{news.Title}</Text>

        {news.Description ? (
          <Text style={[styles.description, { color: C.text }]}>{news.Description}</Text>
        ) : null}
      </View>

      <View style={[styles.articleCard, { backgroundColor: C.card, borderColor: C.border }]}>
        <HtmlArticle html={news.Content || `<p>${buildExcerpt(news.Description, news.Content)}</p>`} />

        <View style={styles.articleFooter}>
          <Button label="Chia sẻ bài viết" onPress={shareArticle} fullWidth />
          {shareMessage ? (
            <Text style={[styles.shareMessage, { color: C.textMuted }]}>{shareMessage}</Text>
          ) : null}
        </View>
      </View>

      {relatedNews.length > 0 ? (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Bai viet lien quan</Text>
          <View style={styles.relatedColumn}>
            {relatedNews.map((item) => (
              <PortalNewsCard
                key={item.Id}
                item={item}
                compact
                onPress={() => router.replace({ pathname: '/portal/news/[id]', params: { id: item.Id } })}
              />
            ))}
          </View>
        </View>
      ) : null}

      <View style={[styles.sideCard, { backgroundColor: C.card, borderColor: C.border }]}>
        <Button
          label="Xem tất cả tin tức"
          onPress={() => router.push('/portal/news')}
          variant="secondary"
          fullWidth
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  heroSection: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  meta: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    lineHeight: 18,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: '800',
    lineHeight: 38,
  },
  description: {
    fontSize: FontSize.md,
    fontWeight: '600',
    lineHeight: 24,
  },
  articleCard: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  articleFooter: {
    gap: 8,
  },
  shareMessage: {
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  relatedColumn: {
    gap: Spacing.md,
  },
  sideCard: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
});
