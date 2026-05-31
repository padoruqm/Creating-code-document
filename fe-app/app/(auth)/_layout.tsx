import { Redirect, Stack } from 'expo-router';

import { useAuthStore } from '@/store/auth-store';

export default function AuthLayout() {
  const { isHydrated, isLoggedIn } = useAuthStore();

  if (isHydrated && isLoggedIn) {
    return <Redirect href="/home-chat" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
