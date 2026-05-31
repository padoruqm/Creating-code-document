import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppScreen } from '@/components/layout/AppScreen';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function ModalScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <AppScreen>
      <View style={styles.container}>
        <Text style={[styles.title, { color: C.text }]}>Tiện ích nhanh</Text>
        <Text style={[styles.desc, { color: C.textMuted }]}>
          Modal này hiện chưa dùng cho flow chính của ứng dụng.
        </Text>
      <Link href="/" dismissTo style={styles.link}>
          <Text style={[styles.linkText, { color: C.primary }]}>Quay về màn hình chính</Text>
      </Link>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    textAlign: 'center',
  },
  desc: {
    textAlign: 'center',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontWeight: '600',
  },
});
