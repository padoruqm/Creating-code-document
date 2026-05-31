import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface HtmlArticleProps {
  html?: string | null;
}

function buildHtmlDocument(html: string, textColor: string, accentColor: string, backgroundColor: string) {
  return `
    <!doctype html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
        <style>
          * {
            box-sizing: border-box;
          }
          body {
            margin: 0;
            padding: 0;
            color: ${textColor};
            background: ${backgroundColor};
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            line-height: 1.7;
            font-size: 16px;
            overflow: hidden;
          }
          img {
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            display: block;
          }
          iframe,
          .ql-video {
            width: 100%;
            min-height: 220px;
            border: 0;
            border-radius: 12px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 0 0 14px;
          }
          th,
          td {
            border: 1px solid ${accentColor}33;
            padding: 10px 12px;
            vertical-align: top;
          }
          p,
          li,
          blockquote,
          td,
          th,
          span {
            color: ${textColor};
          }
          h1,
          h2,
          h3,
          h4,
          h5,
          h6 {
            color: ${textColor};
            line-height: 1.35;
            margin: 0 0 12px;
          }
          h1 { font-size: 2rem; }
          h2 { font-size: 1.65rem; }
          h3 { font-size: 1.35rem; }
          p,
          ul,
          ol,
          pre,
          blockquote,
          iframe {
            margin: 0 0 14px;
          }
          ul,
          ol {
            padding-left: 20px;
          }
          a {
            color: ${accentColor};
          }
          blockquote {
            border-left: 4px solid ${accentColor};
            padding-left: 14px;
            opacity: 0.9;
          }
          pre {
            white-space: pre-wrap;
            word-break: break-word;
            background: ${accentColor}12;
            padding: 12px;
            border-radius: 12px;
          }
          code {
            white-space: pre-wrap;
          }
          .ql-align-center { text-align: center; }
          .ql-align-right { text-align: right; }
          .ql-align-justify { text-align: justify; }
          .ql-size-small { font-size: 0.875rem; }
          .ql-size-large { font-size: 1.25rem; }
          .ql-size-huge { font-size: 1.6rem; }
          .ql-indent-1 { padding-left: 2em; }
          .ql-indent-2 { padding-left: 4em; }
          .ql-indent-3 { padding-left: 6em; }
          .ql-indent-4 { padding-left: 8em; }
        </style>
      </head>
      <body>
        ${html || '<p>Không có nội dung.</p>'}
        <script>
          function sendHeight() {
            const height = document.documentElement.scrollHeight || document.body.scrollHeight || 220;
            window.ReactNativeWebView.postMessage(String(height));
          }
          function bindImageListeners() {
            document.querySelectorAll('img').forEach(function(image) {
              image.addEventListener('load', sendHeight);
              image.addEventListener('error', sendHeight);
            });
          }
          bindImageListeners();
          if ('ResizeObserver' in window) {
            new ResizeObserver(sendHeight).observe(document.body);
          }
          if ('MutationObserver' in window) {
            new MutationObserver(function() {
              bindImageListeners();
              sendHeight();
            }).observe(document.body, { childList: true, subtree: true, attributes: true });
          }
          window.addEventListener('load', sendHeight);
          window.addEventListener('resize', sendHeight);
          setTimeout(sendHeight, 150);
          setTimeout(sendHeight, 500);
        </script>
      </body>
    </html>
  `;
}

export function HtmlArticle({ html }: HtmlArticleProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [height, setHeight] = useState(220);

  const content = useMemo(
    () => buildHtmlDocument(html || '', C.text, C.primary, C.card),
    [C.card, C.primary, C.text, html]
  );

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        originWhitelist={['*']}
        source={{ html: content }}
        style={styles.webview}
        scrollEnabled={false}
        nestedScrollEnabled={false}
        showsVerticalScrollIndicator={false}
        onMessage={(event) => {
          const nextHeight = Number(event.nativeEvent.data);
          if (!Number.isNaN(nextHeight) && nextHeight > 0) {
            setHeight(nextHeight);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
