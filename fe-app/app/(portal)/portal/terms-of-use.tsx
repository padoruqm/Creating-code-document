import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const ITEMS = [
  ['Phạm vi áp dụng', 'Điều khoản áp dụng cho toàn bộ người dùng truy cập, đăng ký hoặc sử dụng các chức năng của nền tảng AI DocGen.'],
  ['Trách nhiệm tài khoản', 'Người dùng có trách nhiệm bảo mật thông tin đăng nhập và thông báo khi phát hiện truy cập bất thường.'],
  ['Quy tắc sử dụng dịch vụ', 'Không sử dụng hệ thống cho hành vi vi phạm pháp luật, phát tán mã độc hoặc gây gián đoạn dịch vụ.'],
  ['Nội dung và dữ liệu', 'Người dùng chịu trách nhiệm với dữ liệu và mã nguồn tải lên hệ thống.'],
  ['Giới hạn trách nhiệm', 'Dịch vụ được cung cấp trên cơ sở nỗ lực tốt nhất và không cam kết tuyệt đối trong mọi trường hợp.'],
  ['Thay đổi điều khoản', 'Chúng tôi có thể cập nhật điều khoản theo từng thời điểm và phiên bản mới sẽ có hiệu lực khi được công bố.'],
];

export default function PortalTermsScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={styles.container}>
      <Text style={[styles.badge, { color: C.primary }]}>Điều khoản</Text>
      <Text style={[styles.title, { color: C.text }]}>Điều khoản sử dụng</Text>
      <Text style={[styles.subtitle, { color: C.textMuted }]}>Việc tiếp tục sử dụng nền tảng đồng nghĩa với việc bạn chấp nhận các điều khoản dưới đây.</Text>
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
