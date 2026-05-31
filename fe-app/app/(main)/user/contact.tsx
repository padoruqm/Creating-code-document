import React, { useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { useScrollTopControl } from '@/components/layout/use-scroll-top-control';
import { AppSelectField, AppTextField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SaveContactRequest } from '@/models/contact';
import { contactService } from '@/services/contact.service';
import { useAuthStore } from '@/store/auth-store';
import { PORTAL_COMPANY } from '@/features/portal/content';
import { showError, showSuccess } from '@/utils/toast';

const CONTACT_TOPICS = [
  { id: 1, label: 'Hỗ trợ kỹ thuật' },
  { id: 2, label: 'Tư vấn sản phẩm' },
  { id: 3, label: 'Hợp tác kinh doanh' },
  { id: 4, label: 'Phản hồi / Góp ý' },
  { id: 5, label: 'Khác' },
];

export default function UserContactScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { scrollRef, handleScroll } = useScrollTopControl<any>();
  const { user } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<SaveContactRequest>({
    FullName: user?.FullName ?? '',
    Email: user?.Email ?? '',
    PhoneNumber: user?.PhoneNumber ?? '',
    Topic: undefined,
    Content: '',
  });

  const supportInfo = useMemo(() => ({
    email: PORTAL_COMPANY.email,
    address: PORTAL_COMPANY.address,
    responseTime: '1 - 2 ngày làm việc',
  }), []);

  const updateField = (key: keyof SaveContactRequest) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setForm({
      FullName: user?.FullName ?? '',
      Email: user?.Email ?? '',
      PhoneNumber: user?.PhoneNumber ?? '',
      Topic: undefined,
      Content: '',
    });
  };

  const handleSubmit = async () => {
    if (!form.FullName?.trim() || !form.Email?.trim() || !form.Topic || !form.Content?.trim()) {
      showError('Vui lòng điền đầy đủ các trường bắt buộc');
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

  const openSupportEmail = async () => {
    await Linking.openURL(`mailto:${supportInfo.email}`);
  };

  const openMap = async () => {
    await Linking.openURL(`https://www.google.com/maps?q=${encodeURIComponent(supportInfo.address)}`);
  };

  return (
    <AppScreen>
      <AppHeader title="Liên hệ & góp ý" showBack />
      <ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.heroCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.heroEyebrow, { color: C.primary }]}>Ho tro</Text>
          <Text style={[styles.heroTitle, { color: C.text }]}>Gửi câu hỏi, phản hồi hoặc yêu cầu hỗ trợ</Text>
          <Text style={[styles.heroSubtitle, { color: C.textMuted }]}>
            Giao diện này được sắp lại theo bố cục settings/contact trên fe-web, gồm hero, thông tin hỗ trợ và form.
          </Text>
        </View>

        <View style={styles.infoGrid}>
          <View style={[styles.infoCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Ionicons name="time-outline" size={18} color={C.primary} />
            <Text style={[styles.infoLabel, { color: C.textMuted }]}>Phan hoi</Text>
            <Text style={[styles.infoValue, { color: C.text }]}>{supportInfo.responseTime}</Text>
          </View>
          <View style={[styles.infoCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Ionicons name="mail-outline" size={18} color={C.primary} />
            <Text style={[styles.infoLabel, { color: C.textMuted }]}>Email</Text>
            <Text style={[styles.infoValue, { color: C.text }]} numberOfLines={1}>{supportInfo.email}</Text>
          </View>
          <View style={[styles.infoCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Ionicons name="checkmark-circle-outline" size={18} color={C.success} />
            <Text style={[styles.infoLabel, { color: C.textMuted }]}>Trạng thái</Text>
            <Text style={[styles.infoValue, { color: C.text }]}>Tiep nhan gio hanh chinh</Text>
          </View>
        </View>

        {submitted ? (
          <View style={[styles.successCard, { backgroundColor: C.card, borderColor: C.success + '44' }]}>
            <View style={[styles.successIcon, { backgroundColor: C.success + '18' }]}>
              <Ionicons name="checkmark-circle" size={28} color={C.success} />
            </View>
            <Text style={[styles.successTitle, { color: C.text }]}>Gửi thành công</Text>
            <Text style={[styles.successText, { color: C.textMuted }]}>
            Cảm ơn bạn đã liên hệ. Yêu cầu đã được ghi nhận và sẽ được phản hồi sớm nhất.
            </Text>
            <Button label="Gửi phản hồi khác" onPress={() => setSubmitted(false)} />
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>Thông tin liên hệ</Text>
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

            <View style={styles.formActions}>
              <Button label="Xóa nội dung" onPress={resetForm} variant="secondary" style={{ flex: 1 }} />
              <Button label="Gửi liên hệ" onPress={handleSubmit} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        )}

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Thông tin hỗ trợ</Text>
          <View style={styles.supportRow}>
            <Ionicons name="mail-outline" size={18} color={C.primary} />
            <TouchableOpacity onPress={openSupportEmail}>
              <Text style={[styles.supportLink, { color: C.primary }]}>{supportInfo.email}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.supportRow}>
            <Ionicons name="location-outline" size={18} color={C.primary} />
            <Text style={[styles.supportText, { color: C.text }]}>{supportInfo.address}</Text>
          </View>
          <View style={styles.supportActions}>
            <Button label="Mở email" onPress={openSupportEmail} variant="secondary" style={{ flex: 1 }} />
            <Button label="Mở bản đồ" onPress={openMap} style={{ flex: 1 }} />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Gợi ý gửi nhanh</Text>
          {[
            'Nêu rõ lỗi hoặc nhu cầu gặp phải.',
            'Mô tả đủ bối cảnh để đội ngũ xử lý nhanh hơn.',
            'Chọn đúng chủ đề để yêu cầu được phân luồng chính xác.',
          ].map((item) => (
            <View key={item} style={styles.tipRow}>
              <Ionicons name="checkmark-circle-outline" size={16} color={C.success} />
              <Text style={[styles.tipText, { color: C.text }]}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  heroCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: 6 },
  heroEyebrow: { fontSize: FontSize.xs, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  heroTitle: { fontSize: FontSize.lg, fontWeight: '800', lineHeight: 24 },
  heroSubtitle: { fontSize: FontSize.sm, lineHeight: 20 },
  infoGrid: { gap: Spacing.sm },
  infoCard: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, gap: 6 },
  infoLabel: { fontSize: FontSize.xs, fontWeight: '700', textTransform: 'uppercase' },
  infoValue: { fontSize: FontSize.sm, fontWeight: '700' },
  successCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.lg, alignItems: 'center', gap: 12 },
  successIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: FontSize.lg, fontWeight: '800' },
  successText: { fontSize: FontSize.sm, lineHeight: 20, textAlign: 'center' },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '800' },
  formActions: { flexDirection: 'row', gap: 12 },
  supportRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  supportLink: { fontSize: FontSize.sm, fontWeight: '700' },
  supportText: { flex: 1, fontSize: FontSize.sm, lineHeight: 20 },
  supportActions: { flexDirection: 'row', gap: 12 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  tipText: { flex: 1, fontSize: FontSize.sm, lineHeight: 20 },
});
