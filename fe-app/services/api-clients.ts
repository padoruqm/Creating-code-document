/**
 * api-clients.ts — export tập trung tất cả service instances
 * Import từ đây thay vì import trực tiếp từng file service.
 */
export { apiClient }              from './api-client';
export { authService }            from './auth.service';
export { chatSessionService }     from './chat-session.service';
export { chatMessageService }     from './chat-message.service';
export { contactService }         from './contact.service';
export { dashboardService }       from './dashboard.service';
export { feedbackService }        from './feedback.service';
export { fileService }            from './file.service';
export { functionService }        from './function.service';
export { functionOperationService } from './function-operation.service';
export { logService }             from './log.service';
export { masterDataService }      from './master-data.service';
export { menuService }            from './menu.service';
export { newsService }            from './news.service';
export { notificationService }    from './notification.service';
export { operationService }       from './operation.service';
export { permissionFunctionService } from './permission-function.service';
export { permissionService }      from './permission.service';
export { roleService }            from './role.service';
export { roleMenuService }        from './role-menu.service';
export { systemParamService }     from './system-param.service';
export { userService }            from './user.service';
export { userPermissionService }  from './user-permission.service';
export { userRoleService }        from './user-role.service';
