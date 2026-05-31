import { ModalsModule, WidgetsModule } from '../../_metronic/partials';

import { CommonModule } from '@angular/common';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ComponentCustomModule } from '@/app/core/material/component-custom.module';
import { DashboardComponent } from './dashboard.component';
import { BiDashboardComponent } from './bi-dashboard/bi-dashboard.component';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { _ComponentMaterialModule } from '@/app/core/_module/component-material.module';
import { _ComponentNgBootstrapModule } from '@/app/core/_module/component-ng-bootstrap.module';
import { _ComponentNgZorroAntdModule } from '@/app/core/_module/component-ng-zorro-antd.module';
import { _ComponentNgxModule } from '@/app/core/_module/component-ngx.module';
import { _ComponentPrimeNgModule } from '@/app/core/_module/component-primeng.module';
import { SharedModule } from '@_metronic/shared/shared.module';

@NgModule({
  declarations: [
    DashboardComponent,
    BiDashboardComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: 'bi', component: BiDashboardComponent,
      },
      {
        path: '', component: DashboardComponent,
      },
    ]),
    NgApexchartsModule,
    SharedModule,
    WidgetsModule,
    ModalsModule,
    _ComponentMaterialModule,
    _ComponentNgBootstrapModule,
    _ComponentNgZorroAntdModule,
    _ComponentNgxModule,
    _ComponentPrimeNgModule,
    ComponentCustomModule,
  ],
})
export class DashboardModule { }
