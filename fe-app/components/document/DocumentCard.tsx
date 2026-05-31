import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ChatMessage, DocFileType } from '@/models/chat';

interface DocumentCardProps {
  message: ChatMessage;
}

function getDocType(msg: ChatMessage): DocFileType {
  const name = (msg.FileName || '').toLowerCase();
  if (name.endsWith('.pdf'))  return 'pdf';
  if (name.endsWith('.docx')) return 'docx';
  if (name.endsWith('.md'))   return 'md';
  return null;
}

function getDocIcon(type: DocFileType): keyof typeof Ionicons.glyphMap {
  if (type === 'pdf')  return 'document-text';
  if (type === 'docx') return 'document';
  return 'code-slash';
}

function getDocColor(type: DocFileType, C: any): string {
  if (type === 'pdf')  return C.pdf;
  if (type === 'docx') return C.docx;
  return C.md;
}

export function DocumentCard({ message }: DocumentCardProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const type = getDocType(message);
  const color = getDocColor(type, C);

  const handlePreview = () => {
    if (!message.FilePath) return;
    let url = message.FilePath;
    if (type === 'docx') {
      url = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`;
    }
    router.push({ pathname: '/document/preview', params: { url, title: message.FileName ?? 'Preview' } });
  };

  const handleDownload = async () => {
    if (!message.FilePath) return;
    try {
      await Linking.openURL(message.FilePath);
    } catch {
      Alert.alert('Lỗi', 'Không thể mở file.');
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: C.surface, borderColor: color + '44' }]}>
      <View style={styles.header}>
        <View style={[styles.iconBox, { backgroundColor: color + '22' }]}>
          <Ionicons name={getDocIcon(type)} size={20} color={color} />
        </View>
        <Text style={[styles.name, { color: C.text }]} numberOfLines={2}>{message.FileName}</Text>
      </View>
      <View style={styles.actions}>
        {(type === 'pdf' || type === 'docx') && (
          <TouchableOpacity onPress={handlePreview} style={[styles.btn, { borderColor: color }]} activeOpacity={0.8}>
            <Ionicons name="eye-outline" size={14} color={color} />
            <Text style={[styles.btnText, { color }]}>Xem trước</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={handleDownload} style={[styles.btn, { backgroundColor: color, borderColor: color }]} activeOpacity={0.8}>
          <Ionicons name="download-outline" size={14} color="#fff" />
          <Text style={[styles.btnText, { color: '#fff' }]}>Tải về</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card:    { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, gap: 10, marginTop: 6 },
  header:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: { width: 36, height: 36, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  name:    { flex: 1, fontSize: FontSize.sm, fontWeight: '600', lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 8 },
  btn:     { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.sm, borderWidth: 1 },
  btnText: { fontSize: FontSize.xs, fontWeight: '600' },
});
