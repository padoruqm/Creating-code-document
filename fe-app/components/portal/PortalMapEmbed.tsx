/* eslint-disable @typescript-eslint/no-require-imports */
import { Platform } from 'react-native';
import type { ComponentType } from 'react';

interface PortalMapEmbedProps {
  address: string;
  height?: number;
}

const source = Platform.OS === 'web'
  ? require('./PortalMapEmbed.web')
  : require('./PortalMapEmbed.native');

export const PortalMapEmbed: ComponentType<PortalMapEmbedProps> = source.PortalMapEmbed;
