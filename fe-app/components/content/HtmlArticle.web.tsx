import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface HtmlArticleProps {
  html?: string | null;
}

export function HtmlArticle({ html }: HtmlArticleProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  const css = useMemo(() => `
    .html-article-content {
      color: ${C.text};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 16px;
      line-height: 1.7;
      word-break: break-word;
    }
    .html-article-content * {
      box-sizing: border-box;
      max-width: 100%;
    }
    .html-article-content img {
      display: block;
      max-width: 100%;
      height: auto;
      border-radius: 12px;
      margin: 0 0 14px;
    }
    .html-article-content iframe,
    .html-article-content .ql-video {
      width: 100%;
      min-height: 220px;
      border: 0;
      border-radius: 12px;
      margin: 0 0 14px;
    }
    .html-article-content table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 14px;
    }
    .html-article-content th,
    .html-article-content td {
      border: 1px solid ${C.primary}33;
      padding: 10px 12px;
      vertical-align: top;
    }
    .html-article-content p,
    .html-article-content li,
    .html-article-content blockquote,
    .html-article-content td,
    .html-article-content th,
    .html-article-content span,
    .html-article-content strong,
    .html-article-content em {
      color: ${C.text};
    }
    .html-article-content h1,
    .html-article-content h2,
    .html-article-content h3,
    .html-article-content h4,
    .html-article-content h5,
    .html-article-content h6 {
      color: ${C.text};
      line-height: 1.35;
      margin: 0 0 12px;
    }
    .html-article-content h1 { font-size: 2rem; }
    .html-article-content h2 { font-size: 1.65rem; }
    .html-article-content h3 { font-size: 1.35rem; }
    .html-article-content p,
    .html-article-content ul,
    .html-article-content ol,
    .html-article-content pre,
    .html-article-content blockquote {
      margin: 0 0 14px;
    }
    .html-article-content ul,
    .html-article-content ol {
      padding-left: 20px;
    }
    .html-article-content a {
      color: ${C.primary};
    }
    .html-article-content blockquote {
      border-left: 4px solid ${C.primary};
      padding-left: 14px;
      opacity: 0.9;
    }
    .html-article-content pre {
      white-space: pre-wrap;
      word-break: break-word;
      background: ${C.primary}12;
      padding: 12px;
      border-radius: 12px;
    }
    .html-article-content code {
      white-space: pre-wrap;
    }
    .html-article-content .ql-align-center { text-align: center; }
    .html-article-content .ql-align-right { text-align: right; }
    .html-article-content .ql-align-justify { text-align: justify; }
    .html-article-content .ql-size-small { font-size: 0.875rem; }
    .html-article-content .ql-size-large { font-size: 1.25rem; }
    .html-article-content .ql-size-huge { font-size: 1.6rem; }
    .html-article-content .ql-indent-1 { padding-left: 2em; }
    .html-article-content .ql-indent-2 { padding-left: 4em; }
    .html-article-content .ql-indent-3 { padding-left: 6em; }
    .html-article-content .ql-indent-4 { padding-left: 8em; }
  `, [C.primary, C.text]);

  return (
    <View style={[styles.container, { backgroundColor: C.card, borderColor: C.border }]}>
      <style>{css}</style>
      <div
        className="html-article-content"
        style={{ padding: Spacing.sm }}
        dangerouslySetInnerHTML={{ __html: html?.trim() || '<p>Không có nội dung.</p>' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
});
