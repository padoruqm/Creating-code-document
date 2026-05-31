import { Redirect } from 'expo-router';

export default function ErrorIndexScreen() {
  return <Redirect href="/error/404" />;
}
