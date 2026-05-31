import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

import { PortalFooter } from './PortalFooter';
import { PortalHeader } from './PortalHeader';

interface PortalShellProps {
  children: React.ReactNode;
}

export function PortalShell({ children }: PortalShellProps) {
  const scrollRef = useRef<ScrollView | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />
      <View style={styles.bgGrid} />

      <PortalHeader />

      <ScrollView
        ref={scrollRef}
        onScroll={(event) => setShowScrollTop(event.nativeEvent.contentOffset.y > 320)}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.main}>{children}</View>
        <PortalFooter />
      </ScrollView>

      {showScrollTop ? (
        <TouchableOpacity
          activeOpacity={0.86}
          onPress={() => scrollRef.current?.scrollTo({ x: 0, y: 0, animated: true })}
          style={styles.scrollTopBtn}
        >
          <Ionicons name="arrow-up" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FBFF',
  },
  bgTop: {
    position: 'absolute',
    top: -192,
    right: -128,
    width: 448,
    height: 448,
    borderRadius: 224,
    backgroundColor: 'rgba(125,211,252,0.28)',
  },
  bgBottom: {
    position: 'absolute',
    bottom: 160,
    left: -128,
    width: 384,
    height: 384,
    borderRadius: 192,
    backgroundColor: 'rgba(147,197,253,0.22)',
  },
  bgGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: 'rgba(148,163,184,0.06)',
  },
  scrollContent: {
    paddingBottom: 8,
  },
  main: {
    flex: 1,
  },
  scrollTopBtn: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    zIndex: 20,
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#1A73E8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1A73E8',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.28,
    shadowRadius: 32,
    elevation: 8,
  },
});
