import { Platform } from 'react-native';
import type { ComponentType } from 'react';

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

const source = Platform.OS === 'web'
  ? require('./AppRichHtmlEditor.web')
  : require('./AppRichHtmlEditor.native');

export const AppRichHtmlEditor: ComponentType<AppRichHtmlEditorProps> = source.AppRichHtmlEditor;
