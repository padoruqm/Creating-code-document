import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { IconButton } from '@/components/ui/IconButton';
import { Ionicons } from '@expo/vector-icons';
import { Linking } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function DocumentPreviewScreen() {
  const { url, title } = useLocalSearchParams<{ url: string; title: string }>();
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);

  const handleDownload = async () => {
    if (!url) return;
    // Lấy URL gốc (bỏ Office viewer prefix nếu có)
    const rawUrl = url.includes('view.officeapps.live.com') && url.includes('src=')
      ? decodeURIComponent(url.split('src=')[1])
      : url;
    try {
      await Linking.openURL(rawUrl);
    } catch {
      Alert.alert('Lỗi', 'Không thể mở file để tải về.');
    }
  };

  return (
    <AppScreen noSafeArea>
      <AppHeader
        title={title ?? 'Xem trước tài liệu'}
        showBack
        rightNode={
          <IconButton
            icon={<Ionicons name="download-outline" size={20} color={C.primary} />}
            onPress={handleDownload}
            variant="ghost"
          />
        }
      />

      {url ? (
        <WebView
          source={{ uri: url }}
          style={{ flex: 1, backgroundColor: C.background }}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          renderLoading={() => (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={C.primary} />
            </View>
          )}
          startInLoadingState
          scalesPageToFit
        />
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  loadingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
