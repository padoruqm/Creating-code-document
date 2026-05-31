import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { AppCheckboxField, AppSelectField, AppTextField } from '@/components/material';
import { PortalNewsCard } from '@/components/portal/PortalNewsCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { FontSize, Spacing } from '@/constants/theme';
import {
  DEFAULT_MARQUEE,
  PORTAL_BANNERS,
  PORTAL_FEATURES,
  PORTAL_STATS,
  PORTAL_STEPS,
} from '@/features/portal/content';
import {
  getFeedbackDisplayName,
  getFeedbackInitial,
  mapPortalNewsItem,
  type PortalNewsItem,
} from '@/features/portal/utils';
import type { SysFeedback } from '@/models/feedback';
import type { SysMasterData } from '@/models/master-data';
import { feedbackService } from '@/services/feedback.service';
import { masterDataService } from '@/services/master-data.service';
import { newsService } from '@/services/news.service';
import { systemParamService } from '@/services/system-param.service';
import { useAuthStore } from '@/store/auth-store';

type StatusVariant = 'error' | 'success';

const PORTAL_COLORS = {
  primary: '#1A73E8',
  primaryDark: '#1558B0',
  accent: '#38BDF8',
  text: '#1E293B',
  muted: '#64748B',
  bgLight: '#F8FBFF',
  surface: 'rgba(255,255,255,0.84)',
  border: 'rgba(255,255,255,0.88)',
};
const STAR_OPTIONS = [1, 2, 3, 4, 5];

function HeroMarquee({ text }: { text: string }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [segmentWidth, setSegmentWidth] = useState(0);
  const marqueeText = `${text}     `;

  useEffect(() => {
    if (!segmentWidth) return;

    translateX.setValue(0);
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: -segmentWidth,
        duration: 28000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );

    animation.start();
    return () => animation.stop();
  }, [segmentWidth, text, translateX]);

  return (
    <View style={styles.heroMarquee}>
      <Animated.View
        style={[styles.heroMarqueeTrack, { transform: [{ translateX }] }]}
      >
        <View
          style={styles.heroMarqueeSegment}
          onLayout={(event) => setSegmentWidth(event.nativeEvent.layout.width)}
        >
          <Text style={styles.heroMarqueeText}>{marqueeText}</Text>
          <Text style={styles.heroMarqueeText}>{marqueeText}</Text>
        </View>
        <View style={styles.heroMarqueeSegment}>
          <Text style={styles.heroMarqueeText}>{marqueeText}</Text>
          <Text style={styles.heroMarqueeText}>{marqueeText}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

export default function PortalHomeScreen() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const isDesktop = width >= 1100;
  const { user } = useAuthStore();
  const [marqueeText, setMarqueeText] = useState(DEFAULT_MARQUEE);
  const [latestNews, setLatestNews] = useState<PortalNewsItem[]>([]);
  const [portalFeedbacks, setPortalFeedbacks] = useState<SysFeedback[]>([]);
  const [feedbackTypes, setFeedbackTypes] = useState<SysMasterData[]>([]);
  const [portalTargetId, setPortalTargetId] = useState<string | null>(null);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [animatedStats, setAnimatedStats] = useState(() => PORTAL_STATS.map(() => '0'));
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackVariant, setFeedbackVariant] = useState<StatusVariant>('success');
  const [feedbackForm, setFeedbackForm] = useState<Partial<SysFeedback>>({
    FullName: user?.FullName ?? user?.UserName ?? '',
    Email: user?.Email ?? '',
    PhoneNumber: user?.PhoneNumber ?? '',
    Star: 5,
    IsRecommend: true,
    IsAnonymous: false,
    IsShowPortal: false,
    Content: '',
  });

  useEffect(() => {
    const load = async () => {
      const [paramRes, newsRes, feedbackRes, typeRes, targetRes] = await Promise.all([
        systemParamService.getByCode('MARQUEE_NOTICE'),
        newsService.getNews({ IsShow: true, Skip: 0, Take: 3 }),
        feedbackService.getPortalFeedbacks({ Take: 6 }),
        masterDataService.getMasterData({ Type: 'FEEDBACK_TYPE', Skip: 0, Take: 20 }),
        masterDataService.getMasterData({ Type: 'FEEDBACK_TARGET', Skip: 0, Take: 20 }),
      ]);

      if (!paramRes.IsError && paramRes.Data?.Value) {
        setMarqueeText(String(paramRes.Data.Value).toUpperCase());
      }

      if (!newsRes.IsError && newsRes.Data) {
        setLatestNews(newsRes.Data.map(mapPortalNewsItem));
      }

      if (!feedbackRes.IsError && feedbackRes.Data) {
        setPortalFeedbacks(feedbackRes.Data);
      }

      if (!typeRes.IsError && typeRes.Data) {
        setFeedbackTypes(typeRes.Data);
        const defaultType = typeRes.Data[3];
        setFeedbackForm((prev) =>
          prev.TypeId || !defaultType?.Id
            ? prev
            : {
                ...prev,
                TypeId: defaultType.Id,
                Type: defaultType,
              }
        );
      }

      if (!targetRes.IsError && targetRes.Data) {
        const portalTarget = targetRes.Data.find((item) => item.Value === 'PORTAL');
        setPortalTargetId(portalTarget?.Id ?? null);
      }
    };

    load();
  }, []);

  useEffect(() => {
    if (!user?.Id) return;

    setFeedbackForm((prev) => ({
      ...prev,
      FullName: prev.FullName || user.FullName || user.UserName,
      Email: prev.Email || user.Email,
      PhoneNumber: prev.PhoneNumber || user.PhoneNumber,
      UserId: user.Id,
    }));
  }, [user?.Email, user?.FullName, user?.Id, user?.PhoneNumber, user?.UserName]);

  useEffect(() => {
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % PORTAL_BANNERS.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const start = Date.now();
    const duration = 1600;

    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats(
        PORTAL_STATS.map((stat) => `${Math.round(stat.targetValue * eased)}${stat.suffix}`)
      );

      if (progress >= 1) {
        clearInterval(timer);
      }
    }, 16);

    return () => clearInterval(timer);
  }, []);

  const setStatus = (variant: StatusVariant, message: string) => {
    setFeedbackSuccess(false);
    setFeedbackVariant(variant);
    setFeedbackMessage(message);
  };

  const submitFeedback = async () => {
    if (feedbackSubmitting) return;

    if (!feedbackForm.Content?.trim()) {
      setStatus('error', 'Vui lòng nhập nội dung phản hồi.');
      return;
    }

    if (!feedbackForm.FullName?.trim() && !user?.Id) {
      setStatus('error', 'Vui lòng nhập họ tên.');
      return;
    }

    setFeedbackSubmitting(true);
    setFeedbackMessage('');

    const response = await feedbackService.createFeedback({
      ...feedbackForm,
      TargetTypeId: portalTargetId ?? undefined,
      IsShowPortal: false,
    });

    setFeedbackSubmitting(false);

    if (response.IsError) {
      setStatus('error', response.Message || 'Gửi phản hồi thất bại. Vui lòng thử lại.');
      return;
    }

    setFeedbackSuccess(true);
    setFeedbackVariant('success');
    setFeedbackMessage(response.Message || 'Gửi phản hồi thành công.');
    setFeedbackForm((prev) => ({
      ...prev,
      Content: '',
      Star: 5,
      IsRecommend: true,
      IsAnonymous: false,
    }));
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('@/assets/images/portal/banner/banner1.png')}
        style={[styles.heroSection, { minHeight: isTablet ? 760 : 700 }]}
        imageStyle={styles.heroSectionImage}
      >
        <View style={styles.heroImageOverlay} />
        <View style={styles.heroImageOverlaySoft} />
        <View style={styles.heroOrb} />
        <View style={styles.heroOrbSecondary} />

        <HeroMarquee text={marqueeText} />

        <View style={styles.heroContent}>
          <View style={[styles.heroContentInner, { maxWidth: isDesktop ? 900 : 760 }]}>
          <View style={styles.heroBadgeWrap}>
            <View style={styles.badgeDot} />
            <Text style={styles.heroBadge}>AI-POWERED · TỰ ĐỘNG HÓA TÀI LIỆU KỸ THUẬT</Text>
          </View>

          <Text
            style={[
              styles.heroTitle,
              { fontSize: isDesktop ? 58 : isTablet ? 46 : 30, lineHeight: isDesktop ? 66 : isTablet ? 54 : 37 },
            ]}
          >
            <Text style={styles.heroTitlePrimary}>Tạo tài liệu kỹ thuật{'\n'}</Text>
            <Text style={styles.heroTitleAccent}>thông minh & tức thì</Text>
          </Text>
          <Text style={[styles.heroSubtitle, { fontSize: isTablet ? 17 : 16 }]}>
          Phân tích mã nguồn Python tự động, sinh tài liệu chuẩn mực bằng AI, tiết kiệm hàng giờ làm việc thủ công.
          </Text>

          <View style={[styles.heroActions, isTablet && styles.heroActionsRow]}>
            <Button
              label="Bắt đầu miễn phí"
              onPress={() => router.push('/home-chat')}
              fullWidth={!isTablet}
              style={[styles.heroPrimaryBtn, isTablet && styles.heroActionBtn]}
              textStyle={styles.heroPrimaryBtnText}
            />
            <Button
              label="Tìm hiểu thêm"
              onPress={() => router.push('/portal/about')}
              variant="secondary"
              fullWidth={!isTablet}
              style={[styles.heroSecondaryBtn, isTablet && styles.heroActionBtn]}
              textStyle={styles.heroSecondaryBtnText}
            />
          </View>

          <View style={[styles.heroStats, isTablet && styles.heroStatsRow]}>
            {PORTAL_STATS.map((stat, index) => (
              <View
                key={stat.label}
                style={[styles.heroStatCard, isTablet ? styles.heroStatCardWide : styles.heroStatCardCompact]}
              >
                <Text style={[styles.heroStatValue, { fontSize: isDesktop ? 34 : 29 }]}>
                  {animatedStats[index]}
                </Text>
                <Text style={styles.heroStatLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
          </View>
        </View>

        <View style={styles.heroWave}>
          <View style={styles.heroWaveCurve} />
          <View style={styles.heroWaveBase} />
        </View>
      </ImageBackground>

      <View style={styles.section}>
        <ImageBackground
          source={PORTAL_BANNERS[bannerIndex].image}
          style={styles.bannerCard}
          imageStyle={styles.bannerImage}
        >
          <View style={styles.bannerOverlay} />
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTag}>{PORTAL_BANNERS[bannerIndex].tag}</Text>
            <Text style={styles.bannerTitle}>{PORTAL_BANNERS[bannerIndex].title}</Text>
            <Text style={styles.bannerDesc}>{PORTAL_BANNERS[bannerIndex].desc}</Text>
            <Button
              label={PORTAL_BANNERS[bannerIndex].cta}
              onPress={() => router.push('/home-chat')}
              fullWidth={false}
              style={styles.bannerBtn}
              textStyle={styles.bannerBtnText}
            />
          </View>

          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => setBannerIndex((prev) => (prev - 1 + PORTAL_BANNERS.length) % PORTAL_BANNERS.length)}
            style={[styles.bannerNavBtn, styles.bannerNavBtnPrev]}
          >
            <Ionicons name="chevron-back" size={16} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => setBannerIndex((prev) => (prev + 1) % PORTAL_BANNERS.length)}
            style={[styles.bannerNavBtn, styles.bannerNavBtnNext]}
          >
            <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.bannerDots}>
            {PORTAL_BANNERS.map((banner, index) => {
              const active = banner.id === PORTAL_BANNERS[bannerIndex].id;
              return (
                <TouchableOpacity
                  key={banner.id}
                  activeOpacity={0.84}
                  onPress={() => setBannerIndex(index)}
                  style={[styles.bannerDot, active && styles.bannerDotActive]}
                />
              );
            })}
          </View>
        </ImageBackground>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionBadge}>Tính năng</Text>
          <Text style={styles.sectionTitle}>Tất cả trong một nền tảng</Text>
          <Text style={styles.sectionSubtitle}>
            Bộ công cụ AI hoàn chỉnh để tự động hóa quy trình tài liệu kỹ thuật của bạn
          </Text>
        </View>

        <View style={styles.featureGrid}>
          {PORTAL_FEATURES.map((feature) => (
            <View key={feature.title} style={styles.featureCard}>
              <View style={styles.featureIconWrap}>
                <Image source={feature.icon} style={styles.featureIconImage} resizeMode="contain" />
              </View>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDesc}>{feature.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionBadge}>Quy trình</Text>
          <Text style={styles.sectionTitle}>Chỉ 3 bước đơn giản</Text>
        </View>

        <View style={styles.stepsColumn}>
          {PORTAL_STEPS.map((step) => (
            <View key={step.id} style={styles.stepCard}>
              <Text style={styles.stepNumber}>{step.id}</Text>
              <View style={styles.stepIconWrap}>
                <Ionicons name={step.icon as any} size={24} color={PORTAL_COLORS.primary} />
              </View>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDesc}>{step.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionBadge}>Tin tức</Text>
            <Text style={styles.sectionTitle}>Cập nhật mới nhất</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/portal/news')}>
            <Text style={styles.linkAction}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>

        {latestNews.length > 0 ? (
          <View style={styles.newsColumn}>
            {latestNews.map((item, index) => (
              <PortalNewsCard
                key={item.Id}
                item={item}
                featured={index === 0}
                onPress={() => router.push({ pathname: '/portal/news/[id]', params: { id: item.Id } })}
              />
            ))}
          </View>
        ) : (
          <EmptyState title="Chưa có bài viết" subtitle="Tin tức mới sẽ được cập nhật tại đây." />
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionBadge}>Phản hồi</Text>
            <Text style={styles.sectionTitle}>Người dùng nói gì về nền tảng</Text>
            <Text style={styles.sectionSubtitleLeft}>
              Một số chia sẻ từ người dùng đã trải nghiệm hệ thống và gửi phản hồi thực tế.
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/portal/feedback')}>
            <Text style={styles.linkAction}>Xem thêm</Text>
          </TouchableOpacity>
        </View>

        {portalFeedbacks.length > 0 ? (
          <View style={styles.feedbackColumn}>
            {portalFeedbacks.map((item) => (
              <View key={item.Id} style={styles.feedbackCard}>
                <View style={styles.feedbackHead}>
                  <View style={styles.feedbackAvatar}>
                    <Text style={styles.feedbackAvatarText}>{getFeedbackInitial(item)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.feedbackName}>{getFeedbackDisplayName(item)}</Text>
                    <Text style={styles.feedbackMeta}>{item.Type?.Name || 'Đánh giá người dùng'}</Text>
                  </View>
                </View>
                <View style={styles.feedbackStars} accessibilityLabel={`Đánh giá ${item.Star || 5} sao`}>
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
                <Text style={styles.feedbackContent}>{item.Content}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.feedbackEmpty}>
            <Image source={require('@/assets/images/media/logos/empty.png')} style={styles.feedbackEmptyImage} resizeMode="contain" />
            <Text style={styles.feedbackEmptyText}>
            Chưa có phản hồi được hiển thị. Hãy là người đầu tiên chia sẻ trải nghiệm của bạn.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.formPanel}>
          {feedbackSuccess ? (
            <View style={styles.successWrap}>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark" size={28} color="#22C55E" />
              </View>
              <Text style={styles.successTitle}>Cảm ơn bạn đã chia sẻ</Text>
              <Text style={styles.successText}>
                Phản hồi đã được ghi nhận. Chúng tôi sẽ xem xét và chọn hiển thị các đánh giá phù hợp trên portal.
              </Text>
              <Button
                label="Gửi phản hồi khác"
                onPress={() => {
                  setFeedbackSuccess(false);
                  setFeedbackMessage('');
                }}
                variant="secondary"
                fullWidth
                style={styles.heroSecondaryBtn}
                textStyle={styles.heroSecondaryBtnText}
              />
            </View>
          ) : (
            <>
              <Text style={styles.formKicker}>Gửi phản hồi</Text>
              <Text style={styles.formTitle}>Đánh giá nhanh trải nghiệm của bạn</Text>
              <Text style={styles.formDesc}>
                Chia sẻ nhận xét để chúng tôi cải thiện sản phẩm và chọn những phản hồi phù hợp để hiển thị trên portal.
              </Text>

              {feedbackMessage ? (
                <View style={[styles.statusBox, feedbackVariant === 'error' ? styles.statusError : styles.statusSuccess]}>
                  <Text style={[styles.statusText, feedbackVariant === 'error' ? styles.statusErrorText : styles.statusSuccessText]}>
                    {feedbackMessage}
                  </Text>
                </View>
              ) : null}

              <AppTextField
                label="Họ và tên"
                value={feedbackForm.FullName ?? ''}
                onChangeText={(value) => setFeedbackForm((prev) => ({ ...prev, FullName: value }))}
              />
              <AppTextField
                label="Email"
                value={feedbackForm.Email ?? ''}
                onChangeText={(value) => setFeedbackForm((prev) => ({ ...prev, Email: value }))}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <AppSelectField
                label="Loại phản hồi"
                value={feedbackForm.TypeId ?? null}
                onChange={(value) => {
                  setFeedbackMessage('');
                  const nextType = feedbackTypes.find((item) => item.Id === value);
                  setFeedbackForm((prev) => ({ ...prev, TypeId: value ?? undefined, Type: nextType }));
                }}
                options={feedbackTypes.filter((item) => !!item.Id).map((item) => ({ label: item.Name || 'Loai', value: item.Id! }))}
                clearable
                emptyLabel="Chưa chọn loại phản hồi"
              />

              <Text style={styles.inlineLabel}>Đánh giá</Text>
              <View style={styles.ratingRow}>
                {STAR_OPTIONS.map((star) => {
                  const active = (feedbackForm.Star || 5) >= star;
                  return (
                    <TouchableOpacity
                      key={star}
                      activeOpacity={0.84}
                      onPress={() => setFeedbackForm((prev) => ({ ...prev, Star: star }))}
                    >
                      <FontAwesome6 name="star" size={24} solid color={active ? '#F59E0B' : '#CBD5E1'} />
                    </TouchableOpacity>
                  );
                })}
              </View>

              <AppTextField
                label="Nội dung"
                value={feedbackForm.Content ?? ''}
                onChangeText={(value) => setFeedbackForm((prev) => ({ ...prev, Content: value }))}
                multiline
                style={{ minHeight: 130 }}
              />

              <View style={styles.optionColumn}>
                <AppCheckboxField
                  label="Tôi sẵn sàng giới thiệu nền tảng này"
                  checked={!!feedbackForm.IsRecommend}
                  onChange={(next) => setFeedbackForm((prev) => ({ ...prev, IsRecommend: next }))}
                />
                <AppCheckboxField
                  label="Hiển thị ẩn danh nếu phản hồi được chọn"
                  checked={!!feedbackForm.IsAnonymous}
                  onChange={(next) => setFeedbackForm((prev) => ({ ...prev, IsAnonymous: next }))}
                />
              </View>

              <Button
                label={feedbackSubmitting ? 'Đang gửi...' : 'Gửi phản hồi'}
                onPress={submitFeedback}
                loading={feedbackSubmitting}
                fullWidth
                style={styles.feedbackSubmitBtn}
                textStyle={styles.heroPrimaryBtnText}
              />
            </>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.ctaCard}>
          <Text style={styles.ctaBadge}>Bắt đầu ngay</Text>
          <Text style={styles.ctaTitle}>Sẵn sàng tiết kiệm hàng giờ tạo tài liệu?</Text>
          <Text style={styles.ctaSubtitle}>Dùng thử miễn phí ngay hôm nay. Không cần thẻ tín dụng.</Text>
          <Button
            label="Dùng thử miễn phí"
            onPress={() => router.push('/home-chat')}
            fullWidth
            style={styles.ctaBtn}
            textStyle={styles.ctaBtnText}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.md,
    gap: Spacing.xl,
  },
  heroSection: {
    minHeight: 700,
    marginHorizontal: -Spacing.md,
    overflow: 'hidden',
    backgroundColor: PORTAL_COLORS.bgLight,
  },
  heroSectionImage: {
    resizeMode: 'cover',
  },
  heroImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(248,251,255,0.28)',
  },
  heroImageOverlaySoft: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  heroOrb: {
    position: 'absolute',
    top: -150,
    right: -100,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(96,165,250,0.22)',
  },
  heroOrbSecondary: {
    position: 'absolute',
    bottom: -96,
    left: 24,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(34,211,238,0.14)',
  },
  heroMarquee: {
    position: 'absolute',
    top: 6,
    left: 0,
    right: 0,
    zIndex: 3,
    minHeight: 40,
    overflow: 'hidden',
    justifyContent: 'center',
    backgroundColor: '#2876E0',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(15,23,42,0.18)',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 5,
  },
  heroMarqueeTrack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroMarqueeSegment: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroMarqueeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.35,
    paddingRight: 56,
    includeFontPadding: false,
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
    width: '100%',
    alignSelf: 'center',
    paddingTop: 132,
    paddingHorizontal: 16,
    paddingBottom: 96,
    alignItems: 'center',
  },
  heroContentInner: {
    width: '100%',
    alignItems: 'center',
  },
  heroBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(125,211,252,0.45)',
    marginBottom: 24,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 2,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22D3EE',
  },
  heroBadge: {
    color: '#0369A1',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  heroTitle: {
    color: '#0F172A',
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 37,
    letterSpacing: -0.8,
    textAlign: 'center',
    marginBottom: 20,
  },
  heroTitlePrimary: {
    color: '#0F172A',
  },
  heroTitleAccent: {
    color: '#2563EB',
  },
  heroSubtitle: {
    maxWidth: 560,
    color: '#334155',
    fontSize: 16,
    lineHeight: 27,
    textAlign: 'center',
    marginBottom: 36,
  },
  heroActions: {
    width: '100%',
    gap: 12,
    marginBottom: 44,
  },
  heroActionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  heroActionBtn: {
    minWidth: 220,
  },
  heroPrimaryBtn: {
    backgroundColor: PORTAL_COLORS.primary,
    borderRadius: 999,
    shadowColor: '#1A73E8',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
  heroPrimaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  heroSecondaryBtn: {
    backgroundColor: 'rgba(255,255,255,0.80)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(203,213,225,0.90)',
  },
  heroSecondaryBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  heroStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 24,
    rowGap: 24,
    width: '100%',
  },
  heroStatsRow: {
    columnGap: 40,
    rowGap: 18,
  },
  heroStatCard: {
    alignItems: 'flex-start',
  },
  heroStatCardCompact: {
    width: '42%',
  },
  heroStatCardWide: {
    width: 160,
  },
  heroStatValue: {
    color: '#0F172A',
    fontWeight: '800',
    lineHeight: 30,
    marginBottom: 2,
  },
  heroStatLabel: {
    color: PORTAL_COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroWave: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 88,
  },
  heroWaveCurve: {
    position: 'absolute',
    left: -24,
    right: -24,
    bottom: 18,
    height: 70,
    borderTopLeftRadius: 120,
    borderTopRightRadius: 120,
    backgroundColor: '#F8FAFC',
  },
  heroWaveBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 38,
    backgroundColor: '#F8FAFC',
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionBadge: {
    color: PORTAL_COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.3,
    marginBottom: 8,
  },
  sectionTitle: {
    color: PORTAL_COLORS.text,
    fontSize: FontSize.xxl,
    fontWeight: '800',
    lineHeight: 32,
    textAlign: 'center',
  },
  sectionSubtitle: {
    color: PORTAL_COLORS.muted,
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 10,
  },
  sectionSubtitleLeft: {
    color: PORTAL_COLORS.muted,
    fontSize: 15,
    lineHeight: 24,
    marginTop: 10,
  },
  bannerCard: {
    minHeight: 430,
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.95)',
    backgroundColor: '#0F172A',
  },
  bannerImage: {
    resizeMode: 'cover',
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,23,42,0.52)',
  },
  bannerContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
    marginHorizontal: 16,
    marginVertical: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(15,23,42,0.42)',
  },
  bannerTag: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 31,
    lineHeight: 40,
    fontWeight: '800',
    marginBottom: 12,
  },
  bannerDesc: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 18,
  },
  bannerBtn: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  bannerBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  bannerNavBtn: {
    position: 'absolute',
    bottom: 68,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(15,23,42,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerNavBtnPrev: {
    left: 16,
  },
  bannerNavBtnNext: {
    right: 16,
  },
  bannerDots: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  bannerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  bannerDotActive: {
    width: 24,
    backgroundColor: '#FFFFFF',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  featureCard: {
    width: '48%',
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PORTAL_COLORS.border,
    backgroundColor: PORTAL_COLORS.surface,
  },
  featureIconWrap: {
    width: 64,
    height: 64,
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: 'rgba(26,115,232,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureIconImage: {
    width: 44,
    height: 44,
  },
  featureTitle: {
    color: PORTAL_COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  featureDesc: {
    color: PORTAL_COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
  },
  stepsColumn: {
    gap: 16,
  },
  stepCard: {
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: PORTAL_COLORS.border,
    backgroundColor: PORTAL_COLORS.surface,
    alignItems: 'center',
  },
  stepNumber: {
    color: PORTAL_COLORS.primary,
    opacity: 0.65,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 12,
  },
  stepIconWrap: {
    width: 72,
    height: 72,
    marginBottom: 16,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: 'rgba(26,115,232,0.20)',
    backgroundColor: 'rgba(26,115,232,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: {
    color: PORTAL_COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  stepDesc: {
    color: PORTAL_COLORS.muted,
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  linkAction: {
    color: PORTAL_COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
    paddingTop: 6,
  },
  newsColumn: {
    gap: 20,
  },
  feedbackColumn: {
    gap: 18,
  },
  feedbackCard: {
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PORTAL_COLORS.border,
    backgroundColor: PORTAL_COLORS.surface,
  },
  feedbackHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  feedbackAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(26,115,232,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackAvatarText: {
    color: PORTAL_COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  feedbackName: {
    color: PORTAL_COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  feedbackMeta: {
    color: PORTAL_COLORS.muted,
    fontSize: 12,
    marginTop: 2,
  },
  feedbackStars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  feedbackContent: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 24,
  },
  feedbackEmpty: {
    minHeight: 320,
    padding: 28,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PORTAL_COLORS.border,
    backgroundColor: PORTAL_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackEmptyImage: {
    width: 220,
    height: 170,
    marginBottom: 14,
  },
  feedbackEmptyText: {
    color: PORTAL_COLORS.muted,
    fontSize: 14,
    lineHeight: 24,
    textAlign: 'center',
  },
  formPanel: {
    padding: 26,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PORTAL_COLORS.border,
    backgroundColor: PORTAL_COLORS.surface,
    gap: 14,
  },
  formKicker: {
    color: PORTAL_COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  formTitle: {
    color: PORTAL_COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  formDesc: {
    color: PORTAL_COLORS.muted,
    fontSize: 14,
    lineHeight: 24,
  },
  statusBox: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  statusError: {
    backgroundColor: 'rgba(239,68,68,0.08)',
    borderColor: 'rgba(248,113,113,0.22)',
  },
  statusSuccess: {
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderColor: 'rgba(34,197,94,0.22)',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  statusErrorText: {
    color: '#B91C1C',
  },
  statusSuccessText: {
    color: '#15803D',
  },
  inlineLabel: {
    color: PORTAL_COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.96)',
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    borderColor: 'rgba(59,130,246,0.80)',
    backgroundColor: 'rgba(26,115,232,0.08)',
  },
  chipText: {
    color: PORTAL_COLORS.text,
    fontSize: 13,
  },
  chipTextActive: {
    color: PORTAL_COLORS.primary,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionColumn: {
    gap: 10,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionText: {
    flex: 1,
    color: '#334155',
    fontSize: 14,
    lineHeight: 22,
  },
  feedbackSubmitBtn: {
    backgroundColor: PORTAL_COLORS.primary,
    borderRadius: 999,
    shadowColor: '#1A73E8',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
  successWrap: {
    alignItems: 'center',
    gap: 12,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(34,197,94,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  successTitle: {
    color: PORTAL_COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  successText: {
    color: PORTAL_COLORS.muted,
    fontSize: 14,
    lineHeight: 24,
    textAlign: 'center',
  },
  ctaCard: {
    padding: 34,
    borderRadius: 28,
    backgroundColor: '#0F172A',
  },
  ctaBadge: {
    color: '#DBEAFE',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
    marginBottom: 12,
  },
  ctaTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 36,
    marginBottom: 12,
  },
  ctaSubtitle: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 24,
  },
  ctaBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
  },
  ctaBtnText: {
    color: PORTAL_COLORS.primary,
    fontWeight: '800',
  },
});
