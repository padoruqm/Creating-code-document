import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const ITEMS = [
  ['Thông tin được thu thập', 'Chúng tôi có thể thu thập họ tên, email, số điện thoại, nội dung trao đổi và dữ liệu sử dụng để phục vụ vận hành hệ thống.'],
  ['Mục đích sử dụng dữ liệu', 'Dữ liệu được sử dụng để cung cấp dịch vụ, hỗ trợ kỹ thuật, cải thiện trải nghiệm và đảm bảo tính ổn định của hệ thống.'],
  ['Bảo vệ dữ liệu', 'Chúng tôi áp dụng các biện pháp kỹ thuật và tổ chức phù hợp để hạn chế truy cập trái phép hoặc mất mát dữ liệu.'],
  ['Chia sẻ với bên thứ ba', 'Chúng tôi không bán dữ liệu cá nhân và chỉ chia sẻ khi cần thiết cho vận hành hoặc theo yêu cầu pháp luật.'],
  ['Quyền của người dùng', 'Người dùng có thể yêu cầu cập nhật, điều chỉnh hoặc xóa thông tin cá nhân theo phạm vi pháp luật cho phép.'],
  ['Liên hệ', 'Nếu có câu hỏi liên quan đến chính sách bảo mật, vui lòng liên hệ đội ngũ hỗ trợ qua trang Liên hệ.'],
];

export default function PortalPrivacyPolicyScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={styles.container}>
      <Text style={[styles.badge, { color: C.primary }]}>Bảo mật</Text>
      <Text style={[styles.title, { color: C.text }]}>Chính sách bảo mật</Text>
      <Text style={[styles.subtitle, { color: C.textMuted }]}>Chúng tôi cam kết bảo vệ thông tin của người dùng và xử lý dữ liệu minh bạch, an toàn.</Text>
      {ITEMS.map(([title, desc], index) => (
        <View key={title} style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.index, { color: C.primary }]}>{String(index + 1).padStart(2, '0')}</Text>
          <Text style={[styles.cardTitle, { color: C.text }]}>{title}</Text>
          <Text style={[styles.cardDesc, { color: C.textMuted }]}>{desc}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, gap: Spacing.md },
  badge: { fontSize: FontSize.xs, fontWeight: '800', textTransform: 'uppercase' },
  title: { fontSize: FontSize.xxl, fontWeight: '800' },
  subtitle: { fontSize: FontSize.sm, lineHeight: 22 },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: 6 },
  index: { fontSize: FontSize.xs, fontWeight: '800' },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700' },
  cardDesc: { fontSize: FontSize.sm, lineHeight: 20 },
});
