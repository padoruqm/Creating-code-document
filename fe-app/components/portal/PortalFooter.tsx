import { FontAwesome6 } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontSize, Radius } from '@/constants/theme';
import {
  PORTAL_COMPANY,
  PORTAL_FOOTER_FEATURE_LINKS,
  PORTAL_FOOTER_LEGAL_LINKS,
  PORTAL_FOOTER_LINKS,
} from '@/features/portal/content';

const NAV_LINK_ICONS = [
  { name: 'house', color: '#2563EB' },
  { name: 'circle-info', color: '#8B5CF6' },
  { name: 'newspaper', color: '#F97316' },
  { name: 'address-book', color: '#16A34A' },
] as const;

const CONTACT_ICONS = [
  { name: 'building', color: '#2563EB' },
  { name: 'location-dot', color: '#F97316' },
  { name: 'envelope', color: '#16A34A' },
] as const;

const SOCIAL_LINKS = [
  { key: 'facebook', icon: 'square-facebook', color: '#1877F2', background: 'rgba(24,119,242,0.08)', border: 'rgba(24,119,242,0.22)' },
  { key: 'tiktok', icon: 'tiktok', color: '#111111', background: 'rgba(17,17,17,0.05)', border: 'rgba(17,17,17,0.14)' },
  { key: 'youtube', icon: 'youtube', color: '#FF0000', background: 'rgba(255,0,0,0.07)', border: 'rgba(255,0,0,0.18)' },
] as const;

export function PortalFooter() {
  const year = new Date().getFullYear();

  const navigate = (path: string) => router.push(path as any);
  const openExternal = async (url?: string) => {
    if (!url) return;
    await Linking.openURL(url);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.footerShell}>
        <View style={styles.footerHighlight}>
          <View style={styles.highlightCopy}>
            <Text style={styles.footerPill}>Trusted AI Workflow</Text>
            <Text style={styles.footerHighlightTitle}>
              Xây dựng tài liệu kỹ thuật nhanh hơn với trải nghiệm sáng, rõ và chuyên nghiệp hơn.
            </Text>
          </View>
          <TouchableOpacity activeOpacity={0.86} onPress={() => navigate('/home-chat')} style={styles.footerCta}>
            <Text style={styles.footerCtaText}>Kham pha nền tảng</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footerMain}>
          <View style={styles.footerBrandCard}>
            <View style={styles.footerBrandHead}>
              <Image
                source={require('@/assets/images/media/logos/logo_custom_trimmed.png')}
                style={styles.footerLogo}
                resizeMode="contain"
              />
              <View style={styles.footerBrandCopy}>
                <Text style={styles.footerBrandLabel}>{PORTAL_COMPANY.label}</Text>
                <Text style={styles.footerLogoText}>{PORTAL_COMPANY.name}</Text>
              </View>
            </View>
            <Text style={styles.footerDesc}>{PORTAL_COMPANY.description}</Text>
          </View>

          <View style={styles.footerLinksPanel}>
            <View style={styles.footerLinksGroup}>
              <Text style={styles.footerHeading}>Điều hướng</Text>
              {PORTAL_FOOTER_LINKS.map((item, index) => (
                <TouchableOpacity
                  key={item.path}
                  activeOpacity={0.84}
                  onPress={() => navigate(item.path)}
                  style={styles.footerLinkRow}
                >
                  <View style={styles.footerListIcon}>
                    <FontAwesome6 name={NAV_LINK_ICONS[index]?.name as any} size={15} color={NAV_LINK_ICONS[index]?.color || '#2563EB'} solid />
                  </View>
                  <Text style={styles.footerLinkText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.footerLinksGroup}>
              <Text style={styles.footerHeading}>Tinh nang</Text>
              {PORTAL_FOOTER_FEATURE_LINKS.map((item) => (
                <TouchableOpacity
                  key={item.label}
                  activeOpacity={0.84}
                  onPress={() => navigate(item.path)}
                  style={styles.footerLinkRow}
                >
                  <Text style={styles.footerLinkText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.footerLinksGroup}>
              <Text style={styles.footerHeading}>Liên hệ</Text>
              <View style={styles.footerLinkRow}>
                <View style={styles.footerListIcon}>
                  <FontAwesome6 name={CONTACT_ICONS[0].name as any} size={15} color={CONTACT_ICONS[0].color} solid />
                </View>
                <Text style={styles.footerInfoText}>{PORTAL_COMPANY.organizationName}</Text>
              </View>
              <View style={styles.footerLinkRow}>
                <View style={styles.footerListIcon}>
                  <FontAwesome6 name={CONTACT_ICONS[1].name as any} size={15} color={CONTACT_ICONS[1].color} solid />
                </View>
                <Text style={styles.footerInfoText}>{PORTAL_COMPANY.address}</Text>
              </View>
              <View style={styles.footerLinkRow}>
                <View style={styles.footerListIcon}>
                  <FontAwesome6 name={CONTACT_ICONS[2].name as any} size={15} color={CONTACT_ICONS[2].color} solid />
                </View>
                <Text style={styles.footerInfoText}>{PORTAL_COMPANY.email}</Text>
              </View>

              <View style={styles.socialLinks}>
                {SOCIAL_LINKS.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    activeOpacity={0.84}
                    onPress={() => openExternal(PORTAL_COMPANY[item.key])}
                    style={[
                      styles.socialBtn,
                      {
                        backgroundColor: item.background,
                        borderColor: item.border,
                      },
                    ]}
                  >
                    <FontAwesome6 name={item.icon as any} size={17} color={item.color} brand />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.footerDivider} />

        <View style={styles.footerBottom}>
          <Text style={styles.footerBottomCopy}>© {year} {PORTAL_COMPANY.corporation}. Bảo lưu mọi quyền.</Text>
          <View style={styles.footerBottomLinks}>
            {PORTAL_FOOTER_LEGAL_LINKS.map((item) => (
              <TouchableOpacity key={item.path} activeOpacity={0.84} onPress={() => navigate(item.path)}>
                <Text style={styles.footerBottomLinkText}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 8,
    paddingTop: 20,
    paddingBottom: 28,
  },
  footerShell: {
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.9)',
    borderRadius: 24,
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.96)',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.06,
    shadowRadius: 60,
    elevation: 4,
  },
  footerHighlight: {
    gap: 18,
    marginBottom: 24,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.9)',
    backgroundColor: '#F6FAFF',
  },
  highlightCopy: {
    gap: 10,
  },
  footerPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(26,115,232,0.08)',
    color: '#1A73E8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  footerHighlightTitle: {
    color: '#0F172A',
    fontSize: 22,
    lineHeight: 31,
    fontWeight: '800',
  },
  footerCta: {
    alignSelf: 'flex-start',
    borderRadius: Radius.full,
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: '#1A73E8',
    shadowColor: '#1A73E8',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.22,
    shadowRadius: 36,
    elevation: 5,
  },
  footerCtaText: {
    color: '#FFFFFF',
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  footerMain: {
    gap: 18,
  },
  footerBrandCard: {
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.65)',
    backgroundColor: '#FFFFFF',
  },
  footerBrandHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 18,
  },
  footerLogo: {
    width: 46,
    height: 46,
  },
  footerBrandCopy: {
    flex: 1,
    gap: 4,
  },
  footerBrandLabel: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  footerLogoText: {
    color: '#0F172A',
    fontSize: 21,
    lineHeight: 27,
    fontWeight: '800',
  },
  footerDesc: {
    color: '#64748B',
    fontSize: 15,
    lineHeight: 27,
  },
  footerLinksPanel: {
    gap: 18,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.9)',
    backgroundColor: 'rgba(255,255,255,0.96)',
  },
  footerLinksGroup: {
    gap: 4,
  },
  footerHeading: {
    marginBottom: 12,
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  footerLinkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 6,
  },
  footerListIcon: {
    width: 18,
    minWidth: 18,
    alignItems: 'center',
    marginTop: 2,
  },
  footerLinkText: {
    flex: 1,
    color: '#64748B',
    fontSize: 15,
    lineHeight: 24,
  },
  footerInfoText: {
    flex: 1,
    color: '#64748B',
    fontSize: 15,
    lineHeight: 24,
  },
  socialLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  socialBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerDivider: {
    height: 1,
    marginTop: 24,
    marginBottom: 18,
    backgroundColor: 'rgba(226,232,240,0.9)',
  },
  footerBottom: {
    gap: 12,
  },
  footerBottomCopy: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
  },
  footerBottomLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  footerBottomLinkText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 20,
  },
});
