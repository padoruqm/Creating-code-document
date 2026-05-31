import { Redirect } from 'expo-router';
import { useAppStore } from '@/store/app-store';
import { getMenuAppRoute } from '@/utils/app-routes';

export default function ManageIndexScreen() {
  const privateMenus = useAppStore((state) => state.privateMenus);
  const firstManageRoute = privateMenus
    .map((item) => getMenuAppRoute(item))
    .find((route): route is string => !!route && route.startsWith('/manage/'));

  return <Redirect href={firstManageRoute ? (firstManageRoute as any) : '/error/404'} />;
}
