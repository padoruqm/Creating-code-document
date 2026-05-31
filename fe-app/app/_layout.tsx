import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { MaterialProvider } from '@/components/material';
import { GlobalApiSpinner } from '@/components/ui/GlobalApiSpinner';
import { GlobalToast } from '@/components/ui/GlobalToast';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/store/auth-store';
import { useAppStore } from '@/store/app-store';
import { useChatStore } from '@/store/chat-store';
import { systemParamService } from '@/services/system-param.service';
import { notificationService } from '@/services/notification.service';
import { menuService } from '@/services/menu.service';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { init: initAuth, user } = useAuthStore();
  const { initGuestKey } = useChatStore();
  const {
    setMarqueeText,
    setUnreadCount,
    setNotifications,
    setPrivateMenus,
    setMenusLoading,
    clearAppState,
  } = useAppStore();

  useEffect(() => {
    // Khởi tạo token + user từ AsyncStorage khi app mount
    initAuth();
    // Khởi tạo GuestKey cho guest mode
    initGuestKey();
  }, [initAuth, initGuestKey]);

  useEffect(() => {
    const loadMarquee = async () => {
      const response = await systemParamService.getByCode('MARQUEE_NOTICE', { skipSpinner: true });
      if (!response.IsError && response.Data?.Value) {
        setMarqueeText(String(response.Data.Value).toUpperCase());
      }
    };

    loadMarquee();
  }, [setMarqueeText]);

  useEffect(() => {
    if (!user?.Id) {
      clearAppState();
      return;
    }

    let disposed = false;

    const loadMenus = async () => {
      setMenusLoading(true);
      const response = await menuService.getMenusByRole({ skipSpinner: true });
      if (!disposed) {
        if (!response.IsError && response.Data) {
          setPrivateMenus(response.Data);
        }
        setMenusLoading(false);
      }
    };

    const syncNotifications = async () => {
      const [countResponse, listResponse] = await Promise.all([
        notificationService.countNotifications(undefined, { skipSpinner: true }),
        notificationService.getNotifications({ UserId: user.Id, Skip: 0, Take: 8 }, { skipSpinner: true }),
      ]);

      if (!disposed) {
        if (!countResponse.IsError && typeof countResponse.Data === 'number') {
          setUnreadCount(countResponse.Data);
        }
        if (!listResponse.IsError && listResponse.Data) {
          setNotifications(listResponse.Data);
        }
      }
    };

    loadMenus();
    syncNotifications();

    const pollId = setInterval(syncNotifications, 30_000);

    return () => {
      disposed = true;
      clearInterval(pollId);
    };
  }, [
    clearAppState,
    setMenusLoading,
    setNotifications,
    setPrivateMenus,
    setUnreadCount,
    user?.Id,
  ]);

  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <MaterialProvider>
          <Stack>
            <Stack.Screen name="(main)"       options={{ headerShown: false }} />
            <Stack.Screen name="(auth)"       options={{ headerShown: false }} />
            <Stack.Screen name="(portal)"     options={{ headerShown: false }} />
            <Stack.Screen name="(error)"      options={{ headerShown: false }} />
            <Stack.Screen name="modal"               options={{ presentation: 'modal', title: 'Modal' }} />
          </Stack>
          <GlobalApiSpinner />
          <GlobalToast />
          <StatusBar style="dark" />
        </MaterialProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
