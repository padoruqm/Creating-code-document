import { CommonModule } from '@angular/common';
import { ComponentCustomModule } from '../../core/material/component-custom.module';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from "@_metronic/shared/shared.module";
import { _ComponentMaterialModule } from '../../core/_module/component-material.module';
import { _ComponentNgBootstrapModule } from '../../core/_module/component-ng-bootstrap.module';
import { _ComponentNgZorroAntdModule } from '../../core/_module/component-ng-zorro-antd.module';
import { _ComponentNgxModule } from '../../core/_module/component-ngx.module';
import { _ComponentPrimeNgModule } from '../../core/_module/component-primeng.module';

@NgModule({
  declarations: [

  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    _ComponentNgZorroAntdModule,
    _ComponentNgBootstrapModule,
    _ComponentMaterialModule,
    _ComponentNgxModule,
    _ComponentPrimeNgModule,
    ComponentCustomModule,
    RouterModule.forChild([
      {
        path: 'category',
        loadChildren: () => import('./category/category.module').then((m) => m.CategoryModule),
      },
      {
        path: 'system',
        loadChildren: () => import('./system/system.module').then((m) => m.SystemModule),
      },
      {
        path: 'report',
        loadChildren: () => import('./report/report.module').then((m) => m.ReportModule),
      },

      { path: '**', redirectTo: 'error/404' },
    ]),
  ]
})
export class ManageModule { }
