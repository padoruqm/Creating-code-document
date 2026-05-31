import React from 'react';
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { AppScreen } from '@/components/layout/AppScreen';
import { FontSize, Radius, Spacing } from '@/constants/theme';

interface AuthShellProps {
  children: React.ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  const { width } = useWindowDimensions();
  const year = new Date().getFullYear();
  const isDesktop = width >= 1080;
  const isTablet = width >= 760;

  return (
    <AppScreen>
      <ImageBackground
        source={require('@/assets/images/media/misc/auth-background.jpg')}
        style={styles.container}
        imageStyle={styles.backgroundImage}
      >
        <View style={styles.backgroundOverlay} />
        <View style={styles.backgroundGlow} />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scroll,
              isDesktop ? styles.scrollDesktop : styles.scrollStacked,
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.hero, isDesktop ? styles.heroDesktop : styles.heroStacked]}>
              <Image
                source={require('@/assets/images/media/logos/logo_custom_trimmed.png')}
                style={[styles.heroLogo, isTablet ? styles.heroLogoWide : styles.heroLogoCompact]}
                resizeMode="contain"
              />
              <Text style={[styles.heroTitle, isDesktop ? styles.heroTitleDesktop : styles.heroTitleStacked]}>
                HỆ THỐNG AI TẠO SINH
              </Text>
              <Text style={[styles.heroSubtitle, isDesktop ? styles.heroSubtitleDesktop : styles.heroSubtitleStacked]}>
                TÀI LIỆU DOCUMENT CHO CODE
              </Text>
            </View>

            <View style={[styles.bodyWrap, isDesktop ? styles.bodyDesktop : styles.bodyStacked]}>
              <View style={[styles.cardShell, isDesktop ? styles.cardShellDesktop : styles.cardShellMobile]}>
                <View style={styles.cardWrap}>{children}</View>
                <Text style={styles.footer}>
                  {year} © BẢN QUYỀN THUỘC VỀ DQSOFT
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  backgroundImage: {
    resizeMode: 'cover',
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.50)',
  },
  backgroundGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,23,42,0.16)',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xxl,
    gap: Spacing.xl,
  },
  scrollDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scrollStacked: {
    alignItems: 'center',
  },
  hero: {
    width: '100%',
    gap: 8,
  },
  heroDesktop: {
    flex: 1,
    maxWidth: 520,
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  heroStacked: {
    alignItems: 'center',
    maxWidth: 540,
  },
  heroLogo: {
    marginBottom: 8,
  },
  heroLogoWide: {
    width: 190,
    height: 190,
  },
  heroLogoCompact: {
    width: 110,
    height: 110,
  },
  heroTitle: {
    color: '#F7D154',
    textAlign: 'center',
    letterSpacing: 0.8,
    fontWeight: '800',
  },
  heroTitleDesktop: {
    fontSize: 34,
  },
  heroTitleStacked: {
    fontSize: 24,
  },
  heroSubtitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 34,
  },
  heroSubtitleDesktop: {
    fontSize: 28,
    maxWidth: 420,
  },
  heroSubtitleStacked: {
    fontSize: FontSize.xl,
    maxWidth: 360,
  },
  bodyWrap: {
    width: '100%',
  },
  bodyDesktop: {
    flex: 1,
    maxWidth: 640,
    alignItems: 'center',
  },
  bodyStacked: {
    maxWidth: 620,
  },
  cardShell: {
    width: '100%',
    borderRadius: Radius.xl,
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 22 },
    shadowOpacity: 0.18,
    shadowRadius: 40,
    elevation: 12,
  },
  cardShellDesktop: {
    maxWidth: 600,
  },
  cardShellMobile: {
    width: '100%',
  },
  cardWrap: {
    width: '100%',
    gap: Spacing.lg,
  },
  footer: {
    marginTop: Spacing.lg,
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
