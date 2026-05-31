import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { manageSystemRegistry, type ManageSystemModuleKey } from '@/features/manage/registry';

export default function ManageSystemModuleScreen() {
  const { module } = useLocalSearchParams<{ module: ManageSystemModuleKey }>();
  const Screen = module ? manageSystemRegistry[module]?.list : undefined;

  if (!Screen) {
    return <Redirect href="/error/404" />;
  }

  return <Screen />;
}
