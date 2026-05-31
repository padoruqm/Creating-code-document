import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store/auth-store';
import { usePermissionStore } from '@/store/permission-store';

export default function DashboardLayout() {
  const { user, isLoggedIn } = useAuthStore();
  const permissionCodes = usePermissionStore((state) => state.permissionCodes);
  const canAccessAdmin = !!user?.IsAdmin || permissionCodes.length > 0;

  if (!isLoggedIn) {
    return <Redirect href="/auth/login" />;
  }

  if (!canAccessAdmin) {
    return <Redirect href="/error/404" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
