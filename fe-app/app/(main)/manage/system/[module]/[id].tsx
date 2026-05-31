import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { manageSystemRegistry, type ManageSystemModuleKey } from '@/features/manage/registry';

export default function ManageSystemDetailScreen() {
  const { module } = useLocalSearchParams<{ module: ManageSystemModuleKey }>();
  const Screen = module ? manageSystemRegistry[module]?.detail : undefined;

  if (!Screen) {
    return <Redirect href={module ? `/manage/system/${module}` : '/error/404'} />;
  }

  return <Screen />;
}
