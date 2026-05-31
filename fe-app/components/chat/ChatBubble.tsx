import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors, Radius, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ChatMessage } from '@/models/chat';
import { DocumentCard } from '@/components/document/DocumentCard';



interface ChatBubbleProps {
  message: ChatMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const isUser = message.Role === 'user';
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: false }).start();
  }, []);

  const time = message.CreatedAt
    ? new Date(message.CreatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <Animated.View
      style={[
        styles.row,
        { justifyContent: isUser ? 'flex-end' : 'flex-start', opacity: fadeAnim },
      ]}
    >
      {/* Avatar AI */}
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: C.primary + '22', borderColor: C.primary + '44' }]}>
          <Text style={{ color: C.primary, fontWeight: '700', fontSize: 11 }}>AI</Text>
        </View>
      )}

      <View style={[
        styles.bubble,
        isUser
          ? { backgroundColor: C.primary, borderBottomRightRadius: 4 }
          : { backgroundColor: C.card, borderColor: C.border, borderWidth: 1, borderBottomLeftRadius: 4 },
        { maxWidth: '80%' },
      ]}>
        {/* File name badge (user message) */}
        {isUser && message.FileName && (
          <View style={styles.fileBadge}>
            <Text style={[styles.fileName, { color: '#FFD580' }]}>📄 {message.FileName}</Text>
          </View>
        )}

        {/* Content */}
        {message.Content ? (
          <Text style={[
            styles.content,
            { color: isUser ? '#FFFFFF' : C.text },
            !isUser && { fontFamily: 'monospace', fontSize: FontSize.xs, lineHeight: 18 },
          ]}>
            {message.Content}
          </Text>
        ) : null}

        {/* Document card (assistant message with file) */}
        {!isUser && message.FilePath && (
          <DocumentCard message={message} />
        )}

        {/* Time */}
        <Text style={[styles.time, { color: isUser ? '#FFFFFF88' : C.textMuted }]}>{time}</Text>
      </View>
    </Animated.View>
  );
}

/** Typing indicator — 3 dots bounce */
export function TypingIndicator() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];

  useEffect(() => {
    const anims = dots.map((d, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(d, { toValue: -6, duration: 300, useNativeDriver: false }),
          Animated.timing(d, { toValue: 0,  duration: 300, useNativeDriver: false }),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, []);

  return (
    <View style={[styles.row, { justifyContent: 'flex-start' }]}>
      <View style={[styles.avatar, { backgroundColor: C.primary + '22', borderColor: C.primary + '44' }]}>
        <Text style={{ color: C.primary, fontWeight: '700', fontSize: 11 }}>AI</Text>
      </View>
      <View style={[styles.bubble, { backgroundColor: C.card, borderColor: C.border, borderWidth: 1 }]}>
        <View style={{ flexDirection: 'row', gap: 5, paddingHorizontal: 4 }}>
          {dots.map((d, i) => (
            <Animated.View
              key={i}
              style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.primary, transform: [{ translateY: d }] }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row:      { flexDirection: 'row', marginBottom: Spacing.md, alignItems: 'flex-end', gap: 8 },
  avatar:   { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginBottom: 2 },
  bubble:   { borderRadius: Radius.md, padding: Spacing.sm, gap: 6 },
  content:  { fontSize: FontSize.sm, lineHeight: 20 },
  time:     { fontSize: 10, alignSelf: 'flex-end' },
  fileBadge:{ paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: '#FFFFFF33', marginBottom: 2 },
  fileName: { fontSize: FontSize.xs, fontWeight: '600' },
});
