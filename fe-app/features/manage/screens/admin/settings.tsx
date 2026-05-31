import { Redirect } from 'expo-router';

export default function AdminSettingsRedirect() {
  return <Redirect href="/manage/system/configuration" />;
}
