import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppSelectField, AppTextField } from '@/components/material';
import { PortalMapEmbed } from '@/components/portal/PortalMapEmbed';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { PORTAL_COMPANY } from '@/features/portal/content';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SaveContactRequest } from '@/models/contact';
import { contactService } from '@/services/contact.service';
import { showError, showSuccess } from '@/utils/toast';

const CONTACT_TOPICS = [
  { id: 1, label: 'Hỗ trợ kỹ thuật' },
  { id: 2, label: 'Tư vấn sản phẩm' },
  { id: 3, label: 'Hợp tác kinh doanh' },
  { id: 4, label: 'Phản hồi / Góp ý' },
  { id: 5, label: 'Khác' },
];

export default function PortalContactScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<SaveContactRequest>({
    FullName: '',
    Email: '',
    PhoneNumber: '',
    Topic: undefined,
    Content: '',
  });

  const updateField = (key: keyof SaveContactRequest) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setForm({
      FullName: '',
      Email: '',
      PhoneNumber: '',
      Topic: undefined,
      Content: '',
    });
  };

  const handleSubmit = async () => {
    if (!form.FullName?.trim() || !form.Email?.trim() || !form.Content?.trim()) {
      showError('Vui lòng nhập đầy đủ họ tên, email và nội dung.');
      return;
    }

    setSaving(true);
    const response = await contactService.createContact(form);
    setSaving(false);

    if (response.IsError) {
      showError(response.Message || 'Gửi liên hệ thất bại.');
      return;
    }

    setSubmitted(true);
    resetForm();
    showSuccess(response.Message || 'Gửi liên hệ thành công.');
  };

  return (
    <View style={styles.container}>
      <View style={[styles.heroCard, { backgroundColor: C.surface }]}>
        <Text style={[styles.heroBadge, { color: C.primary }]}>Liên hệ</Text>
        <Text style={[styles.heroTitle, { color: C.text }]}>Kết nối nhanh với đội ngũ hỗ trợ</Text>
        <Text style={[styles.heroSub, { color: C.textMuted }]}>
        Gửi yêu cầu tư vấn, hỗ trợ kỹ thuật hoặc góp ý để chúng tôi cải thiện nền tảng.
        </Text>
        <View style={styles.statsRow}>
          {[
            { icon: 'time-outline', label: 'Phản hồi', value: '< 24 gio' },
            { icon: 'mail-open-outline', label: 'Email', value: 'support@aidocgen.vn' },
            { icon: 'business-outline', label: 'Giờ làm việc', value: '08:00 - 17:30' },
          ].map((item) => (
            <View key={item.label} style={[styles.statCard, { backgroundColor: C.card, borderColor: C.border }]}>
              <Ionicons name={item.icon as any} size={18} color={C.primary} />
              <Text style={[styles.statLabel, { color: C.textMuted }]}>{item.label}</Text>
              <Text style={[styles.statValue, { color: C.text }]}>{item.value}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.bodyGrid}>
        <View style={[styles.infoCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Thông tin hỗ trợ</Text>
          {[
            { icon: 'location-outline', label: 'Địa chỉ', value: PORTAL_COMPANY.address },
            { icon: 'call-outline', label: 'Điện thoại', value: '1900 0000' },
            { icon: 'mail-outline', label: 'Email', value: PORTAL_COMPANY.email },
            { icon: 'time-outline', label: 'Giờ làm việc', value: 'Thứ 2 - Thứ 6: 08:00 - 17:30' },
          ].map((item) => (
            <View key={item.label} style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: C.primary + '18' }]}>
                <Ionicons name={item.icon as any} size={16} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoLabel, { color: C.textMuted }]}>{item.label}</Text>
                <Text style={[styles.infoValue, { color: C.text }]}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.formCard, { backgroundColor: C.card, borderColor: C.border }]}>
          {submitted ? (
            <View style={styles.successState}>
              <View style={[styles.successIcon, { backgroundColor: C.success + '18' }]}>
                <Ionicons name="checkmark-circle-outline" size={28} color={C.success} />
              </View>
              <Text style={[styles.successTitle, { color: C.text }]}>Gửi thành công</Text>
              <Text style={[styles.successText, { color: C.textMuted }]}>
              Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi trong thời gian sớm nhất.
              </Text>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => setSubmitted(false)}
                style={[styles.secondaryBtn, { borderColor: C.border, backgroundColor: C.surface }]}
              >
                <Text style={{ color: C.text, fontWeight: '700' }}>Gửi tin nhẵn khc</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={[styles.sectionTitle, { color: C.text }]}>Gửi tin nhắn cho chúng tôi</Text>
              <AppTextField label="Họ và tên" value={form.FullName ?? ''} onChangeText={updateField('FullName')} />
              <AppTextField label="Email" value={form.Email ?? ''} onChangeText={updateField('Email')} autoCapitalize="none" keyboardType="email-address" />
              <AppTextField label="Số điện thoại" value={form.PhoneNumber ?? ''} onChangeText={updateField('PhoneNumber')} keyboardType="phone-pad" />
              <AppSelectField
                label="Chu de"
                value={form.Topic ?? null}
                onChange={(value) => setForm((prev) => ({ ...prev, Topic: value ?? undefined }))}
                options={CONTACT_TOPICS.map((item) => ({ label: item.label, value: item.id }))}
                clearable
                emptyLabel="Chưa chọn chủ đề"
              />
              <AppTextField
                label="Nội dung"
                value={form.Content ?? ''}
                onChangeText={updateField('Content')}
                multiline
                style={{ minHeight: 140 }}
              />
              <Button label="Gửi liên hệ" onPress={handleSubmit} loading={saving} fullWidth />
            </>
          )}
        </View>

        <View style={[styles.mapCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.mapKicker, { color: C.primary }]}>Vi tri</Text>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Tim chung toi tren ban do</Text>
          <Text style={[styles.mapSubtitle, { color: C.textMuted }]}>{PORTAL_COMPANY.address}</Text>
          <PortalMapEmbed address={PORTAL_COMPANY.address} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, gap: Spacing.lg },
  heroCard: { borderRadius: Radius.xl, padding: Spacing.lg, gap: 12 },
  heroBadge: { fontSize: FontSize.xs, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  heroTitle: { fontSize: FontSize.xxl, fontWeight: '800', lineHeight: 32 },
  heroSub: { fontSize: FontSize.sm, lineHeight: 22 },
  statsRow: { gap: Spacing.sm },
  statCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: 6 },
  statLabel: { fontSize: FontSize.xs, fontWeight: '600' },
  statValue: { fontSize: FontSize.sm, fontWeight: '700' },
  bodyGrid: { gap: Spacing.md },
  infoCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
  formCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
  mapCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: 10 },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '800' },
  mapKicker: { fontSize: FontSize.xs, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  mapSubtitle: { fontSize: FontSize.sm, lineHeight: 22 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: FontSize.xs, fontWeight: '700' },
  infoValue: { fontSize: FontSize.sm, lineHeight: 20, marginTop: 2 },
  successState: { alignItems: 'center', gap: 12, paddingVertical: Spacing.lg },
  successIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: FontSize.lg, fontWeight: '800' },
  successText: { fontSize: FontSize.sm, lineHeight: 22, textAlign: 'center' },
  secondaryBtn: { borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: 18, paddingVertical: 12 },
});
