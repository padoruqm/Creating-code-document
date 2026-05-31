import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';

export default function LegacyGuestChatSessionScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId?: string }>();

  if (!sessionId) {
    return <Redirect href="/home-chat" />;
  }

  return (
    <Redirect
      href={{
        pathname: '/home-chat',
        params: { sessionId },
      }}
    />
  );
}
