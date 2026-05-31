import React from 'react';
import AdminUsersScreen from '@/features/manage/screens/admin/users';
import AdminRolesScreen from '@/features/manage/screens/admin/roles';
import AdminPermissionsScreen from '@/features/manage/screens/admin/permissions';
import AdminMenusScreen from '@/features/manage/screens/admin/menus';
import AdminMasterDataScreen from '@/features/manage/screens/admin/master-data';
import AdminNewsScreen from '@/features/manage/screens/admin/news';
import AdminContactsScreen from '@/features/manage/screens/admin/contacts';
import AdminNotificationsScreen from '@/features/manage/screens/admin/notifications';
import AdminSystemParamsScreen from '@/features/manage/screens/admin/system-params';
import AdminActionLogsScreen from '@/features/manage/screens/admin/action-logs';
import AdminErrorLogsScreen from '@/features/manage/screens/admin/error-logs';
import AdminFeedbacksScreen from '@/features/manage/screens/admin/feedbacks';
import AdminFunctionsScreen from '@/features/manage/screens/admin/functions';
import AdminOperationsScreen from '@/features/manage/screens/admin/operations';
import AdminUserDetailScreen from '@/features/manage/details/admin-detail/user/[id]';
import AdminRoleDetailScreen from '@/features/manage/details/admin-detail/role/[id]';
import AdminPermissionDetailScreen from '@/features/manage/details/admin-detail/permission/[id]';
import AdminMenuDetailScreen from '@/features/manage/details/admin-detail/menu/[id]';
import AdminMasterDataDetailScreen from '@/features/manage/details/admin-detail/master-data/[id]';
import AdminNewsDetailScreen from '@/features/manage/details/admin-detail/news/[id]';
import AdminContactDetailScreen from '@/features/manage/details/admin-detail/contact/[id]';
import AdminOperationDetailScreen from '@/features/manage/details/admin-detail/operation/[id]';
import AdminFunctionDetailScreen from '@/features/manage/details/admin-detail/function/[id]';
import AdminSystemParamDetailScreen from '@/features/manage/details/admin-detail/system-param/[id]';
import AdminFeedbackDetailScreen from '@/features/manage/details/admin-detail/feedback/[id]';

export type ManageSystemModuleKey =
  | 'user'
  | 'role'
  | 'permission'
  | 'menu'
  | 'master-datum'
  | 'sys-new'
  | 'contact'
  | 'notification'
  | 'configuration'
  | 'action-log'
  | 'error-log'
  | 'sys-feedback'
  | 'function'
  | 'operation';

interface ManageModuleConfig {
  list: React.ComponentType;
  detail?: React.ComponentType;
}

export const manageSystemRegistry: Record<ManageSystemModuleKey, ManageModuleConfig> = {
  user: { list: AdminUsersScreen, detail: AdminUserDetailScreen },
  role: { list: AdminRolesScreen, detail: AdminRoleDetailScreen },
  permission: { list: AdminPermissionsScreen, detail: AdminPermissionDetailScreen },
  menu: { list: AdminMenusScreen, detail: AdminMenuDetailScreen },
  'master-datum': { list: AdminMasterDataScreen, detail: AdminMasterDataDetailScreen },
  'sys-new': { list: AdminNewsScreen, detail: AdminNewsDetailScreen },
  contact: { list: AdminContactsScreen, detail: AdminContactDetailScreen },
  notification: { list: AdminNotificationsScreen },
  configuration: { list: AdminSystemParamsScreen, detail: AdminSystemParamDetailScreen },
  'action-log': { list: AdminActionLogsScreen },
  'error-log': { list: AdminErrorLogsScreen },
  'sys-feedback': { list: AdminFeedbacksScreen, detail: AdminFeedbackDetailScreen },
  function: { list: AdminFunctionsScreen, detail: AdminFunctionDetailScreen },
  operation: { list: AdminOperationsScreen, detail: AdminOperationDetailScreen },
};
