import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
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
  const mapUrl = useMemo(() => buildMapUrl(address), [address]);

  return (
    <View style={[styles.frame, { height, borderColor: C.border, backgroundColor: C.surface }]}>
      <iframe
        src={mapUrl}
        title="Ban do cong ty"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        style={{ width: '100%', height: '100%', border: '0' }}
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
});
