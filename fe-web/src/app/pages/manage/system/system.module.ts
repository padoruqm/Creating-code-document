import { FormsModule, ReactiveFormsModule } from "@angular/forms";

import { ActionLogComponent } from "./action-log/action-log.component";
import { CommonModule } from "@angular/common";
import { ComponentCustomModule } from "../../../core/material/component-custom.module";
import { ConfigurationComponent } from "./configuration/configuration.component";
import { ContactComponent } from "./contact/contact.component";
import { MasterDatumComponent } from "./master-datum/master-datum.component";
import { MenuComponent } from "./menu/menu.component";
import { NgModule } from "@angular/core";
import { NotificationComponent } from "./notification/notification.component";
import { OperationComponent } from './operation/operation.component';
import { PermissionComponent } from "./permission/permission.component";
import { RoleComponent } from "./role/role.component";
import { RouterModule } from "@angular/router";
import { SharedModule } from "../../../_metronic/shared/shared.module";
import { SharedService } from "@/app/services/shared.service";
import { UserComponent } from "./user/user.component";
import { _ComponentMaterialModule } from "../../../core/_module/component-material.module";
import { _ComponentNgBootstrapModule } from "../../../core/_module/component-ng-bootstrap.module";
import { _ComponentNgZorroAntdModule } from "../../../core/_module/component-ng-zorro-antd.module";
import { _ComponentNgxModule } from "../../../core/_module/component-ngx.module";
import { _ComponentPrimeNgModule } from "../../../core/_module/component-primeng.module";
import { ErrorLogComponent } from "./error-log/error-log.component";
import { FunctionComponent } from "./function/function.component";
import { SysNewComponent } from "./sys-new/sys-new.component";
import { SysFeedbackComponent } from "./sys-feedback/sys-feedback.component";

@NgModule({
  declarations: [
    ActionLogComponent,
    ErrorLogComponent,
    MenuComponent,
    RoleComponent,
    UserComponent,
    PermissionComponent,
    ConfigurationComponent,
    MasterDatumComponent,
    OperationComponent,
    ContactComponent,
    FunctionComponent,
    NotificationComponent,
    SysNewComponent,
    SysFeedbackComponent,
  ],
  providers: [SharedService],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    _ComponentMaterialModule,
    _ComponentNgBootstrapModule,
    _ComponentNgZorroAntdModule,
    _ComponentNgxModule,
    _ComponentPrimeNgModule,
    ComponentCustomModule,
    RouterModule.forChild([
      {
        path: 'menu', component: MenuComponent,
      },
      {
        path: 'role', component: RoleComponent,
      },
      {
        path: 'user', component: UserComponent,
      },
      {
        path: 'function', component: FunctionComponent,
      },
      {
        path: 'permission', component: PermissionComponent,
      },
      {
        path: 'configuration', component: ConfigurationComponent,
      },
      {
        path: 'master-data', component: MasterDatumComponent,
      },
      {
        path: 'action-log', component: ActionLogComponent,
      },
      {
        path: 'error-log', component: ErrorLogComponent,
      },
      {
        path: 'operation', component: OperationComponent,
      },
      {
        path: 'contact', component: ContactComponent,
      },
      {
        path: 'notification', component: NotificationComponent,
      },
      {
        path: 'sys-new', component: SysNewComponent,
      },
      {
        path: 'feedback', component: SysFeedbackComponent,
      },
    ]),
  ]
})
export class SystemModule { }
