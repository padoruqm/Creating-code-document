import type { SysMenu } from '@/models/system';
import type { ManageSystemModuleKey } from '@/features/manage/registry';
import type { SettingsPageKey } from '@/features/settings/registry';

const ROUTE_MAP: Record<string, string> = {
  '/home-chat': '/home-chat',
  'home-chat': '/home-chat',
  '/dashboard': '/dashboard',
  '/manage': '/manage',
  '/manage/system': '/manage',
  '/portal': '/portal',
  'portal': '/portal',
  '/portal/news': '/portal/news',
  '/portal/contact': '/portal/contact',
  '/portal/about': '/portal/about',
  '/admin/dashboard': '/dashboard',
  '/admin/system': '/manage',
  '/admin/users': '/manage/system/user',
  '/admin/roles': '/manage/system/role',
  '/admin/permissions': '/manage/system/permission',
  '/admin/menus': '/manage/system/menu',
  '/admin/master-data': '/manage/system/master-datum',
  '/admin/news': '/manage/system/sys-new',
  '/admin/contacts': '/manage/system/contact',
  '/admin/notifications': '/manage/system/notification',
  '/admin/system-params': '/manage/system/configuration',
  '/admin/action-logs': '/manage/system/action-log',
  '/admin/error-logs': '/manage/system/error-log',
  '/admin/feedbacks': '/manage/system/sys-feedback',
  '/admin/functions': '/manage/system/function',
  '/admin/operations': '/manage/system/operation',
  '/admin/reports': '/manage/report/summary',
  '/settings': '/settings/profile',
  '/settings/profile': '/settings/profile',
  '/settings/change-password': '/settings/change-password',
  '/settings/help': '/settings/help',
  '/settings/contact': '/settings/contact',
  '/settings/notifications': '/settings/notifications',
  '/manage/system/user': '/manage/system/user',
  '/manage/system/role': '/manage/system/role',
  '/manage/system/permission': '/manage/system/permission',
  '/manage/system/menu': '/manage/system/menu',
  '/manage/system/master-data': '/manage/system/master-datum',
  '/manage/system/master-datum': '/manage/system/master-datum',
  '/manage/system/news': '/manage/system/sys-new',
  '/manage/system/sys-new': '/manage/system/sys-new',
  '/manage/system/contact': '/manage/system/contact',
  '/manage/system/notification': '/manage/system/notification',
  '/manage/system/system-param': '/manage/system/configuration',
  '/manage/system/system-params': '/manage/system/configuration',
  '/manage/system/configuration': '/manage/system/configuration',
  '/manage/system/action-log': '/manage/system/action-log',
  '/manage/system/error-log': '/manage/system/error-log',
  '/manage/system/feedback': '/manage/system/sys-feedback',
  '/manage/system/sys-feedback': '/manage/system/sys-feedback',
  '/manage/system/function': '/manage/system/function',
  '/manage/system/operation': '/manage/system/operation',
  '/manage/report/summary': '/manage/report/summary',
};

const ICON_MAP: Record<string, string> = {
  'người dùng': 'people-outline',
  'users': 'people-outline',
  'vai trò': 'ribbon-outline',
  'roles': 'ribbon-outline',
  'quyền': 'shield-outline',
  'permission': 'shield-outline',
  'menu': 'menu-outline',
  'master': 'albums-outline',
  'tin tức': 'newspaper-outline',
  'news': 'newspaper-outline',
  'liên hệ': 'mail-open-outline',
  'contact': 'mail-open-outline',
  'thông báo': 'notifications-outline',
  'notification': 'notifications-outline',
  'tham số': 'settings-outline',
  'settings': 'settings-outline',
  'action': 'list-outline',
  'error': 'bug-outline',
  'feedback': 'chatbox-ellipses-outline',
  'chức năng': 'git-network-outline',
  'function': 'git-network-outline',
  'thao tác': 'flash-outline',
  'operation': 'flash-outline',
  'report': 'stats-chart-outline',
  'summary': 'stats-chart-outline',
  'dashboard': 'grid-outline',
  'chat': 'chatbubbles-outline',
  'portal': 'globe-outline',
};

export function normalizeAppRoute(route?: string | null): string | null {
  if (!route?.trim()) return null;
  const raw = route.trim();
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  return ROUTE_MAP[raw] || ROUTE_MAP[normalized] || normalized;
}

export function getMenuAppRoute(menu?: Partial<SysMenu> | null): string | null {
  return normalizeAppRoute(menu?.Route);
}

export function getManageListPath(module: ManageSystemModuleKey): string {
  return `/manage/system/${module}`;
}

export function getManageDetailPath(module: ManageSystemModuleKey, id: string): string {
  return `/manage/system/${module}/${id}`;
}

export function getManageDetailRoute(module: ManageSystemModuleKey, id: string) {
  return {
    pathname: '/manage/system/[module]/[id]' as const,
    params: { module, id },
  };
}

export function getSettingsPath(page: SettingsPageKey): string {
  return `/settings/${page}`;
}

export function getMenuIconName(menu?: Partial<SysMenu> | null): string {
  const source = `${menu?.Name || ''} ${menu?.Code || ''} ${menu?.Route || ''}`.toLowerCase();
  const matched = Object.entries(ICON_MAP).find(([key]) => source.includes(key));
  return matched?.[1] || 'chevron-forward-circle-outline';
}
