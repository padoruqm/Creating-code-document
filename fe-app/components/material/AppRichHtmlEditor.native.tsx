import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor';
import { Dialog, HelperText, Portal, Text } from 'react-native-paper';
import { HtmlArticle } from '@/components/content/HtmlArticle';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppTextField } from './AppTextField';

export interface AppRichHtmlEditorProps {
  label: string;
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  helperText?: string;
  errorText?: string;
  minHeight?: number;
}

const TOOLBAR_ACTIONS = [
  actions.heading1,
  actions.heading2,
  actions.setBold,
  actions.setItalic,
  actions.setUnderline,
  actions.setStrikethrough,
  actions.insertBulletsList,
  actions.insertOrderedList,
  actions.alignLeft,
  actions.alignCenter,
  actions.alignRight,
  actions.blockquote,
  actions.code,
  actions.insertLink,
  actions.insertImage,
  actions.undo,
  actions.redo,
  actions.removeFormat,
] as const;

function normalizeHtml(value?: string | null) {
  return value?.trim() ? value : '';
}

function ensureUrl(value: string) {
  if (!value) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

export function AppRichHtmlEditor({
  label,
  value,
  onChange,
  placeholder = 'Nhập nội dung ...',
  disabled = false,
  helperText,
  errorText,
  minHeight = 260,
}: AppRichHtmlEditorProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const editorRef = useRef<RichEditor | null>(null);
  const latestValueRef = useRef(normalizeHtml(value));
  const [editorHeight, setEditorHeight] = useState(minHeight);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');

  useEffect(() => {
    const nextValue = normalizeHtml(value);
    if (nextValue !== latestValueRef.current) {
      latestValueRef.current = nextValue;
      editorRef.current?.setContentHTML(nextValue);
    }
  }, [value]);

  const handleChange = (nextValue: string) => {
    latestValueRef.current = nextValue;
    onChange(nextValue);
  };

  const closeImageDialog = () => {
    setShowImageDialog(false);
    setImageUrl('');
  };

  const closeLinkDialog = () => {
    setShowLinkDialog(false);
    setLinkUrl('');
    setLinkText('');
  };

  const insertImage = () => {
    const normalized = ensureUrl(imageUrl.trim());
    if (!normalized) return;
    editorRef.current?.insertImage(normalized, 'max-width: 100%; height: auto; border-radius: 12px;');
    closeImageDialog();
  };

  const insertLink = () => {
    const normalized = ensureUrl(linkUrl.trim());
    const title = linkText.trim() || normalized;
    if (!normalized) return;
    editorRef.current?.insertLink(title, normalized);
    closeLinkDialog();
  };

  if (disabled) {
    return (
      <View style={styles.wrapper}>
        <Text variant="labelLarge" style={{ color: C.textMuted }}>{label}</Text>
        <View style={[styles.viewer, { borderColor: errorText ? C.error : C.border, backgroundColor: C.card }]}> 
          <HtmlArticle html={normalizeHtml(value)} />
        </View>
        {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
        {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <Text variant="labelLarge" style={{ color: C.textMuted }}>{label}</Text>
      <View style={[styles.editorShell, { borderColor: errorText ? C.error : C.border, backgroundColor: C.card }]}> 
        <RichToolbar
          editor={editorRef}
          actions={TOOLBAR_ACTIONS as unknown as actions[]}
          iconTint={C.textMuted}
          selectedIconTint={C.primary}
          selectedButtonStyle={{ backgroundColor: `${C.primary}14` }}
          style={[styles.toolbar, { borderBottomColor: C.border, backgroundColor: C.surface }]}
          iconMap={{
            [actions.heading1]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>H1</Text>,
            [actions.heading2]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>H2</Text>,
            [actions.setBold]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>B</Text>,
            [actions.setItalic]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>I</Text>,
            [actions.setUnderline]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>U</Text>,
            [actions.setStrikethrough]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>S</Text>,
            [actions.insertBulletsList]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>•</Text>,
            [actions.insertOrderedList]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>1.</Text>,
            [actions.alignLeft]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>L</Text>,
            [actions.alignCenter]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>C</Text>,
            [actions.alignRight]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>R</Text>,
            [actions.blockquote]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>&quot;</Text>,
            [actions.code]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>Code</Text>,
            [actions.insertLink]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>Link</Text>,
            [actions.insertImage]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>Img</Text>,
            [actions.undo]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>↺</Text>,
            [actions.redo]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>↻</Text>,
            [actions.removeFormat]: ({ tintColor }: { tintColor: string }) => <Text style={[styles.toolbarTextIcon, { color: tintColor }]}>∅</Text>,
          }}
          onPressAddImage={() => setShowImageDialog(true)}
          onInsertLink={() => setShowLinkDialog(true)}
        />

        <RichEditor
          ref={editorRef}
          useContainer={false}
          initialContentHTML={normalizeHtml(value)}
          placeholder={placeholder}
          disabled={disabled}
          autoCapitalize="sentences"
          editorStyle={{
            backgroundColor: C.card,
            color: C.text,
            caretColor: C.primary,
            placeholderColor: C.textMuted,
            cssText: `
              body {
                font-size: 16px;
                line-height: 1.7;
                padding: 0 14px;
                color: ${C.text};
                background-color: ${C.card};
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
              }
              p { margin: 0 0 12px; }
              img { max-width: 100%; height: auto; border-radius: 12px; }
              blockquote {
                margin: 0 0 12px;
                border-left: 4px solid ${C.primary};
                padding-left: 12px;
                color: ${C.text};
              }
              pre {
                white-space: pre-wrap;
                background: ${C.surface};
                padding: 12px;
                border-radius: 12px;
              }
            `,
          }}
          style={[styles.editor, { minHeight, height: Math.max(minHeight, editorHeight) }]}
          onHeightChange={(height) => setEditorHeight(Math.max(minHeight, height))}
          onChange={handleChange}
        />
      </View>

      {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
      {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}

      <Portal>
        <Dialog visible={showImageDialog} onDismiss={closeImageDialog}>
          <Dialog.Title>Chèn ảnh</Dialog.Title>
          <Dialog.Content>
            <AppTextField
              label="Link anh"
              value={imageUrl}
              onChangeText={setImageUrl}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="https://example.com/image.jpg"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Text onPress={closeImageDialog} style={{ color: C.textMuted }}>Hủy</Text>
            <Text onPress={insertImage} style={{ color: C.primary, fontWeight: '700' }}>Chèn</Text>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={showLinkDialog} onDismiss={closeLinkDialog}>
          <Dialog.Title>Chèn link</Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <AppTextField
              label="Tiêu đề"
              value={linkText}
              onChangeText={setLinkText}
              placeholder="Nội dung hiển thị"
            />
            <AppTextField
              label="URL"
              value={linkUrl}
              onChangeText={setLinkUrl}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="https://example.com"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Text onPress={closeLinkDialog} style={{ color: C.textMuted }}>Hủy</Text>
            <Text onPress={insertLink} style={{ color: C.primary, fontWeight: '700' }}>Chèn</Text>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  editorShell: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  toolbar: {
    borderBottomWidth: 1,
  },
  toolbarTextIcon: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  editor: {
    width: '100%',
  },
  viewer: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    minHeight: 160,
  },
  dialogContent: {
    gap: Spacing.sm,
  },
});
