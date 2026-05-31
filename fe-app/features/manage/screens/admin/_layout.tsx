import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store/auth-store';
import { usePermissionStore } from '@/store/permission-store';

export default function AdminLayout() {
  const { user, isLoggedIn } = useAuthStore();
  const permissionCodes = usePermissionStore((state) => state.permissionCodes);
  const canAccessAdmin = !!user?.IsAdmin || permissionCodes.length > 0;

  if (!isLoggedIn || !canAccessAdmin) return <Redirect href="/home-chat" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
