import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { settingsRegistry, type SettingsPageKey } from '@/features/settings/registry';

export default function SettingsPageScreen() {
  const { page } = useLocalSearchParams<{ page: SettingsPageKey }>();
  const Screen = page ? settingsRegistry[page] : undefined;

  if (!Screen) {
    return <Redirect href="/settings/profile" />;
  }

  return <Screen />;
}
