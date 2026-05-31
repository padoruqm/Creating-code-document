import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { LoadingView } from '@/components/ui/LoadingView';
import { AppScreen } from '@/components/layout/AppScreen';
import { useChatStore } from '@/store/chat-store';

export default function GuestNewChatScreen() {
  const { createSession } = useChatStore();

  useEffect(() => {
    const create = async () => {
      const session = await createSession(undefined);
      if (session) {
        router.replace({ pathname: '/home-chat', params: { sessionId: session.Id } });
      } else {
        Alert.alert('Lỗi', 'Không thể tạo cuộc trò chuyện.', [
          { text: 'OK', onPress: () => router.replace('/auth/login') },
        ]);
      }
    };

    create();
  }, [createSession]);

  return <AppScreen><LoadingView message="Đang khởi động..." /></AppScreen>;
}
