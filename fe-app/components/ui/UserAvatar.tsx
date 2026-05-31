import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  ImageStyle,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import { FontSize } from '@/constants/theme';
import { getUserInitials, resolveMediaUrl } from '@/utils/media';

interface UserAvatarProps {
  avatarUrl?: string | null;
  fullName?: string | null;
  userName?: string | null;
  size?: number;
  backgroundColor: string;
  textColor: string;
  borderColor?: string;
  borderWidth?: number;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  textStyle?: StyleProp<TextStyle>;
  fallbackIcon?: keyof typeof Ionicons.glyphMap;
}

export function UserAvatar({
  avatarUrl,
  fullName,
  userName,
  size = 40,
  backgroundColor,
  textColor,
  borderColor = 'transparent',
  borderWidth = 0,
  style,
  imageStyle,
  textStyle,
  fallbackIcon,
}: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const resolvedUri = useMemo(() => resolveMediaUrl(avatarUrl), [avatarUrl]);

  useEffect(() => {
    setImageFailed(false);
  }, [resolvedUri]);

  const initials = getUserInitials({ FullName: fullName, UserName: userName });
  const borderRadius = size / 2;

  if (resolvedUri && !imageFailed) {
    return (
      <Image
        source={{ uri: resolvedUri }}
        style={[
          styles.image,
          { width: size, height: size, borderRadius, borderColor, borderWidth },
          imageStyle,
        ]}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius, backgroundColor, borderColor, borderWidth },
        style,
      ]}
    >
      {fallbackIcon ? (
        <Ionicons name={fallbackIcon} size={Math.max(16, size * 0.42)} color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor, fontSize: Math.max(FontSize.sm, size * 0.34) }, textStyle]}>
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '800',
  },
});
