import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Colors, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface PortalMapEmbedProps {
  address: string;
  height?: number;
}

function buildMapUrl(address: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`;
}

export function PortalMapEmbed({ address, height = 260 }: PortalMapEmbedProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={[styles.frame, { height, borderColor: C.border, backgroundColor: C.surface }]}>
      <WebView
        originWhitelist={['*']}
        source={{ uri: buildMapUrl(address) }}
        style={styles.webview}
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: Radius.lg,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
