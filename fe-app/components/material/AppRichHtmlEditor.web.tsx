import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';
import { Colors, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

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

function normalizeHtml(value?: string | null) {
  return value?.trim() ? value : '';
}

function ensureUrl(value: string) {
  if (!value) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

function plainTextFromHtml(value?: string | null) {
  return normalizeHtml(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .trim();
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
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [focused, setFocused] = useState(false);
  const htmlValue = normalizeHtml(value);
  const isEmpty = !plainTextFromHtml(value);

  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== htmlValue) {
      editorRef.current.innerHTML = htmlValue;
    }
  }, [htmlValue]);

  const editorStyle = useMemo<React.CSSProperties>(() => ({
    minHeight,
    padding: '14px 16px',
    outline: 'none',
    color: C.text,
    background: C.card,
    fontSize: 16,
    lineHeight: 1.7,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  }), [C.card, C.text, minHeight]);

  const previewStyle = useMemo<React.CSSProperties>(() => ({
    minHeight,
    padding: '14px 16px',
    color: C.text,
    background: C.card,
    fontSize: 16,
    lineHeight: 1.7,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  }), [C.card, C.text, minHeight]);

  const buttonStyle = useMemo<React.CSSProperties>(() => ({
    border: `1px solid ${C.border}`,
    background: C.surface,
    color: C.text,
    borderRadius: 10,
    padding: '8px 10px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  }), [C.border, C.surface, C.text]);

  const syncValue = () => {
    onChange(editorRef.current?.innerHTML ?? '');
  };

  const exec = (command: string, valueArg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, valueArg);
    syncValue();
  };

  const insertLink = () => {
    const rawUrl = window.prompt('Nhập URL');
    if (!rawUrl) return;
    const linkUrl = ensureUrl(rawUrl.trim());
    const linkText = window.prompt('Nhập nội dung hiển thị', linkUrl) || linkUrl;
    exec('insertHTML', `<a href="${linkUrl}" target="_blank" rel="noopener noreferrer">${linkText}</a>`);
  };

  const insertImage = () => {
    const rawUrl = window.prompt('Nhập URL ảnh');
    if (!rawUrl) return;
    const imageUrl = ensureUrl(rawUrl.trim());
    exec('insertImage', imageUrl);
  };

  if (disabled) {
    return (
      <View style={styles.wrapper}>
        <Text variant="labelLarge" style={{ color: C.textMuted }}>{label}</Text>
        <View style={[styles.viewer, { borderColor: errorText ? C.error : C.border, backgroundColor: C.card }]}>
          <div
            style={previewStyle}
            dangerouslySetInnerHTML={{ __html: htmlValue || '<p>Không có nội dung.</p>' }}
          />
        </View>
        {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
        {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <Text variant="labelLarge" style={{ color: C.textMuted }}>{label}</Text>

      <View style={[styles.editorShell, { borderColor: errorText ? C.error : focused ? C.primary : C.border, backgroundColor: C.card }]}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            padding: 12,
            borderBottom: `1px solid ${C.border}`,
            background: C.surface,
          }}
        >
          <button type="button" style={buttonStyle} onClick={() => exec('bold')}><strong>B</strong></button>
          <button type="button" style={buttonStyle} onClick={() => exec('italic')}><em>I</em></button>
          <button type="button" style={buttonStyle} onClick={() => exec('underline')}><u>U</u></button>
          <button type="button" style={buttonStyle} onClick={() => exec('insertUnorderedList')}>• List</button>
          <button type="button" style={buttonStyle} onClick={() => exec('insertOrderedList')}>1. List</button>
          <button type="button" style={buttonStyle} onClick={() => exec('formatBlock', '<h2>')}>H2</button>
          <button type="button" style={buttonStyle} onClick={() => exec('formatBlock', '<blockquote>')}>&quot; &quot;</button>
          <button type="button" style={buttonStyle} onClick={insertLink}>Link</button>
          <button type="button" style={buttonStyle} onClick={insertImage}>Img</button>
          <button type="button" style={buttonStyle} onClick={() => exec('removeFormat')}>Clear</button>
        </div>

        <div style={{ position: 'relative' }}>
          {isEmpty ? (
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 16,
                color: C.textMuted,
                pointerEvents: 'none',
              }}
            >
              {placeholder}
            </div>
          ) : null}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={syncValue}
            onBlur={() => {
              setFocused(false);
              syncValue();
            }}
            onFocus={() => setFocused(true)}
            style={editorStyle}
          />
        </div>
      </View>

      {errorText ? <HelperText type="error">{errorText}</HelperText> : null}
      {!errorText && helperText ? <HelperText type="info">{helperText}</HelperText> : null}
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
  viewer: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
});
