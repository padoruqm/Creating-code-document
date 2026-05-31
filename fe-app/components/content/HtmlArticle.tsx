/* eslint-disable @typescript-eslint/no-require-imports */
import { Platform } from 'react-native';
import type { ComponentType } from 'react';

interface HtmlArticleProps {
  html?: string | null;
}

const source = Platform.OS === 'web'
  ? require('./HtmlArticle.web')
  : require('./HtmlArticle.native');

export const HtmlArticle: ComponentType<HtmlArticleProps> = source.HtmlArticle;
