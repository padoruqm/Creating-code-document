import React from 'react';
import UserProfileScreen from '@/app/(main)/user/profile';
import UserHelpScreen from '@/app/(main)/user/help';
import UserContactScreen from '@/app/(main)/user/contact';
import UserChangePasswordScreen from '@/app/(main)/user/change-password';
import AdminNotificationsScreen from '@/features/manage/screens/admin/notifications';

export type SettingsPageKey = 'profile' | 'change-password' | 'help' | 'contact' | 'notifications';

export const settingsRegistry: Record<SettingsPageKey, React.ComponentType> = {
  profile: UserProfileScreen,
  'change-password': UserChangePasswordScreen,
  help: UserHelpScreen,
  contact: UserContactScreen,
  notifications: AdminNotificationsScreen,
};
