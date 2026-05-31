import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { LoadingView } from '@/components/ui/LoadingView';
import { AppScreen } from '@/components/layout/AppScreen';
import { useChatStore } from '@/store/chat-store';
import { useAuthStore } from '@/store/auth-store';

export default function NewChatScreen() {
  const { user } = useAuthStore();
  const { createSession } = useChatStore();

  useEffect(() => {
    const create = async () => {
      const session = await createSession(user?.Id);
      if (session) {
        router.replace({ pathname: '/home-chat', params: { sessionId: session.Id } });
      } else {
        Alert.alert('Lỗi', 'Không thể tạo cuộc trò chuyện.', [
          { text: 'Quay lai', onPress: () => router.back() },
        ]);
      }
    };

    create();
  }, [createSession, user?.Id]);

  return <AppScreen><LoadingView message="Đang tạo cuộc trò chuyện..." /></AppScreen>;
}
