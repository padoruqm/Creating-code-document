import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SegmentedControl } from '../ui/SegmentedControl';
import { DocumentType } from '@/models/chat';

interface FilePickerCardProps {
  onSend: (fileUri: string, fileName: string, docType: DocumentType) => void;
  isSending: boolean;
  isLocked?: boolean;
}

const DOC_OPTIONS = [
  { label: 'PDF',  value: DocumentType.Pdf,      color: '#E53E3E' },
  { label: 'Word', value: DocumentType.Word,     color: '#2B6CB0' },
  { label: 'MD',   value: DocumentType.Markdown, color: '#6B7280' },
];

export function FilePickerCard({ onSend, isSending, isLocked = false }: FilePickerCardProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [fileUri, setFileUri]   = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [docType, setDocType]   = useState<DocumentType>(DocumentType.Pdf);

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      if (!asset.name.endsWith('.py')) {
        alert('Chỉ hỗ trợ file .py');
        return;
      }
      setFileUri(asset.uri);
      setFileName(asset.name);
    } catch {}
  };

  const clearFile = () => { setFileUri(null); setFileName(null); };

  const handleSend = () => {
    if (fileUri && fileName) onSend(fileUri, fileName, docType);
  };

  return (
    <View style={[styles.container, { backgroundColor: C.surface, borderTopColor: C.border }]}>
      {/* Format selector */}
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: C.textMuted }]}>Định dạng đầu ra:</Text>
        <SegmentedControl options={DOC_OPTIONS} value={docType} onChange={setDocType} />
      </View>

      {/* File picker + send */}
      <View style={styles.bottomRow}>
        <TouchableOpacity
          onPress={pickFile}
          activeOpacity={0.8}
          style={[styles.picker, { backgroundColor: C.card, borderColor: C.border }]}
        >
          <Ionicons name="cloud-upload-outline" size={20} color={fileUri ? C.primary : C.textMuted} />
          <Text style={[styles.pickerText, { color: fileUri ? C.primary : C.textMuted }]} numberOfLines={1}>
            {fileName ?? 'Chọn file .py cần tạo tài liệu...'}
          </Text>
        </TouchableOpacity>

        {fileUri && (
          <TouchableOpacity onPress={clearFile} style={[styles.iconBtn, { backgroundColor: C.card }]}>
            <Ionicons name="close" size={18} color={C.textMuted} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={handleSend}
          disabled={!fileUri || isSending || isLocked}
          activeOpacity={0.8}
          style={[
            styles.sendBtn,
            {
              backgroundColor: fileUri && !isSending && !isLocked ? C.primary : C.card,
              opacity: !fileUri || isLocked ? 0.5 : 1,
            },
          ]}
        >
          {isSending
            ? <ActivityIndicator size="small" color="#fff" />
            : <Ionicons name="paper-plane" size={18} color={fileUri ? '#fff' : C.textMuted} />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { borderTopWidth: 1, padding: Spacing.md, gap: Spacing.sm },
  topRow:     { gap: 8 },
  label:      { fontSize: FontSize.xs, fontWeight: '600', letterSpacing: 0.5 },
  bottomRow:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  picker:     { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  pickerText: { flex: 1, fontSize: FontSize.sm },
  iconBtn:    { width: 38, height: 38, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  sendBtn:    { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
});
