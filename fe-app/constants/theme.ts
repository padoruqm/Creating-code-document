/** Dark-mode-first palette — AI Documentation Generator */

const Primary   = '#6C63FF';  // tím tươi
const Accent    = '#00D9A5';  // teal/mint
const BgDark    = '#0F0F1A';  // nền tối
const Surface   = '#1A1A2E';  // card nền
const Card      = '#252540';  // card nổi
const Border    = '#2E2E4D';  // viền
const TextMain  = '#ECEDEE';  // chữ chính
const TextMuted = '#8A8AB0';  // chữ phụ

const PdfColor  = '#E53E3E';  // đỏ PDF
const DocxColor = '#2B6CB0';  // xanh DOCX
const MdColor   = '#6B7280';  // xám Markdown

export const Colors = {
  light: {
    // Vẫn giữ để tương thích, nhưng app dùng dark-first
    text: '#11181C',
    background: '#F5F6FA',
    tint: Primary,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: Primary,
    primary: Primary,
    accent: Accent,
    surface: '#FFFFFF',
    card: '#F0F0FF',
    border: '#E2E2F0',
    textMuted: '#6B7280',
    pdf: PdfColor,
    docx: DocxColor,
    md: MdColor,
    error: '#E53E3E',
    success: '#38A169',
    warning: '#D69E2E',
  },
  dark: {
    text: TextMain,
    background: BgDark,
    tint: Primary,
    icon: TextMuted,
    tabIconDefault: TextMuted,
    tabIconSelected: Primary,
    primary: Primary,
    accent: Accent,
    surface: Surface,
    card: Card,
    border: Border,
    textMuted: TextMuted,
    pdf: PdfColor,
    docx: DocxColor,
    md: MdColor,
    error: '#FC8181',
    success: '#68D391',
    warning: '#F6E05E',
  },
};

export type ColorScheme = keyof typeof Colors;

import { Platform } from 'react-native';

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "normal",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});

/** Spacing scale */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

/** Border radius */
export const Radius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

/** Font sizes */
export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
} as const;
