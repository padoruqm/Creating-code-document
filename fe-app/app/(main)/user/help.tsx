import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { useScrollTopControl } from '@/components/layout/use-scroll-top-control';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const FAQS = [
  {
    question: 'Làm thế nào để tạo tài liệu từ mã nguồn?',
    answer: 'Vào Home Chat, tạo một cuộc trò chuyện mới, tải file Python và bấm tạo tài liệu.',
  },
  {
    question: 'Hệ thống hỗ trợ ngôn ngữ lập trình nào?',
    answer: 'Luồng tạo tài liệu hiện tại được đồng bộ với web và tập trung cho Python.',
  },
  {
    question: 'Tôi có thể xuất tài liệu ra định dạng nào?',
    answer: 'Hệ thống hỗ trợ PDF, Word (.docx) và Markdown.',
  },
  {
    question: 'Tôi quên mật khẩu thì phải làm sao?',
    answer: 'Tại màn đăng nhập, chọn quên mật khẩu, xác thực OTP và đặt lại mật khẩu mới.',
  },
];

const QUICK_STEPS = [
  'Đăng nhập tài khoản hoặc dùng guest mode.',
  'Vào Home Chat và tạo session mới.',
  'Tải file Python và chọn định dạng xuất tài liệu.',
  'Xem trước hoặc tải về tài liệu sau khi AI xử lý.',
];

export default function UserHelpScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { scrollRef, handleScroll } = useScrollTopControl<any>();
  const [openItems, setOpenItems] = useState<number[]>([0]);

  const toggle = (index: number) => {
    setOpenItems((prev) => (
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    ));
  };

  return (
    <AppScreen>
      <AppHeader title="Trợ giúp" showBack />
      <ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.heroCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={styles.heroRow}>
            <View style={[styles.heroIcon, { backgroundColor: C.primary + '18' }]}>
              <Ionicons name="information-circle-outline" size={24} color={C.primary} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.heroTitle, { color: C.text }]}>Hướng dẫn và sử dụng FAQ</Text>
              <Text style={[styles.heroSubtitle, { color: C.textMuted }]}>
                Nội dung được sắp xếp lại theo nhóm quick start, FAQ và liên hệ.
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Bắt đầu nhanh</Text>
          <View style={styles.stepStack}>
            {QUICK_STEPS.map((item, index) => (
              <View key={item} style={styles.stepRow}>
                <View style={[styles.stepBadge, { backgroundColor: C.primary + '18' }]}>
                  <Text style={[styles.stepBadgeText, { color: C.primary }]}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: C.text }]}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Cau hoi thuong gap</Text>
          {FAQS.map((faq, index) => {
            const opened = openItems.includes(index);
            return (
              <TouchableOpacity
                key={faq.question}
                activeOpacity={0.85}
                onPress={() => toggle(index)}
                style={[styles.faqItem, { borderColor: C.border }]}
              >
                <View style={styles.faqHead}>
                  <Ionicons name={opened ? 'chevron-down' : 'chevron-forward'} size={18} color={C.primary} />
                  <Text style={[styles.faqQuestion, { color: C.text }]}>{faq.question}</Text>
                </View>
                {opened ? <Text style={[styles.faqAnswer, { color: C.textMuted }]}>{faq.answer}</Text> : null}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.ctaCard, { backgroundColor: C.primary + '10', borderColor: C.primary + '33' }]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.ctaTitle, { color: C.text }]}>Cần hỗ trợ thêm?</Text>
            <Text style={[styles.ctaText, { color: C.textMuted }]}>
            Gửi liên hệ hoặc góp ý trực tiếp để đội ngũ kỹ thuật tiếp nhận nhanh hơn.
            </Text>
          </View>
          <Button label="Liên hệ & Góp ý" onPress={() => router.push('/settings/contact')} />
        </View>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  heroCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md },
  heroRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  heroIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: FontSize.lg, fontWeight: '800' },
  heroSubtitle: { fontSize: FontSize.sm, lineHeight: 20 },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '800' },
  stepStack: { gap: 12 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepBadge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepBadgeText: { fontSize: FontSize.sm, fontWeight: '800' },
  stepText: { flex: 1, fontSize: FontSize.sm, lineHeight: 20 },
  faqItem: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.sm + 4, gap: 8 },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  faqQuestion: { flex: 1, fontSize: FontSize.sm, fontWeight: '700' },
  faqAnswer: { fontSize: FontSize.sm, lineHeight: 20 },
  ctaCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: 12 },
  ctaTitle: { fontSize: FontSize.md, fontWeight: '800' },
  ctaText: { fontSize: FontSize.sm, lineHeight: 20 },
});
