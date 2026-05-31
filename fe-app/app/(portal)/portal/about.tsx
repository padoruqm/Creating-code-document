import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const TECH_STACK = [
  { name: 'Angular 17', icon: 'code-slash-outline', desc: 'Frontend SPA hiện đại' },
  { name: '.NET 8', icon: 'server-outline', desc: 'Backend Clean Architecture' },
  { name: 'Python AI', icon: 'sparkles-outline', desc: 'Module phân tích mã nguồn' },
  { name: 'PostgreSQL', icon: 'layers-outline', desc: 'Cơ sở dữ liệu quan hệ' },
  { name: 'React Native', icon: 'phone-portrait-outline', desc: 'Ứng dụng mobile đa nền tảng' },
  { name: 'Docker', icon: 'cube-outline', desc: 'Triển khai container hóa' },
];

const VALUES = [
  { icon: 'checkmark-circle-outline', title: 'Chính xác', desc: 'Tài liệu phản ánh đúng logic và cấu trúc thực tế của mã nguồn.' },
  { icon: 'flash-outline', title: 'Nhanh chóng', desc: 'Phân tích và xuất tài liệu trong vài giây.' },
  { icon: 'shield-outline', title: 'Bảo mật', desc: 'Mã nguồn được xử lý an toàn và minh bạch.' },
  { icon: 'people-outline', title: 'Cộng tác', desc: 'Hỗ trợ chia sẻ tài liệu dễ dàng trong nhóm.' },
];

export default function PortalAboutScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={[styles.badge, { color: C.primary }]}>Giới thiệu</Text>
        <Text style={[styles.title, { color: C.text }]}>Về chúng tôi</Text>
        <Text style={[styles.body, { color: C.textMuted }]}>
          AI DocGen là nền tảng AI tự động hóa tài liệu kỹ thuật, giúp lập trình viên tập trung vào những gì quan trọng nhất.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
        <Text style={[styles.sectionTitle, { color: C.text }]}>Sứ mệnh</Text>
        <Text style={[styles.body, { color: C.textMuted }]}>
          Tự động hóa để con người sáng tạo hơn. AI DocGen được xây dựng để giảm phần việc lặp lại khi viết tài liệu kỹ thuật.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
        <Text style={[styles.sectionTitle, { color: C.text }]}>Giá trị cốt lõi</Text>
        {VALUES.map((item) => (
          <View key={item.title} style={styles.row}>
            <Ionicons name={item.icon as any} size={18} color={C.primary} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.rowTitle, { color: C.text }]}>{item.title}</Text>
              <Text style={[styles.rowDesc, { color: C.textMuted }]}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
        <Text style={[styles.sectionTitle, { color: C.text }]}>Công nghệ</Text>
        {TECH_STACK.map((item) => (
          <View key={item.name} style={styles.row}>
            <Ionicons name={item.icon as any} size={18} color={C.primary} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.rowTitle, { color: C.text }]}>{item.name}</Text>
              <Text style={[styles.rowDesc, { color: C.textMuted }]}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, gap: Spacing.md },
  section: { gap: 10 },
  badge: { fontSize: FontSize.xs, fontWeight: '800', textTransform: 'uppercase' },
  title: { fontSize: FontSize.xxl, fontWeight: '800' },
  body: { fontSize: FontSize.sm, lineHeight: 22 },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  rowTitle: { fontSize: FontSize.sm, fontWeight: '700' },
  rowDesc: { fontSize: FontSize.xs, lineHeight: 18 },
});
