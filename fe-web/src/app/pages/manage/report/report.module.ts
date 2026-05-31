import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { SharedModule } from "@_metronic/shared/shared.module";
import { _ComponentMaterialModule } from "@/app/core/_module/component-material.module";
import { _ComponentNgBootstrapModule } from "@/app/core/_module/component-ng-bootstrap.module";
import { _ComponentNgZorroAntdModule } from "@/app/core/_module/component-ng-zorro-antd.module";
import { _ComponentNgxModule } from "@/app/core/_module/component-ngx.module";
import { _ComponentPrimeNgModule } from "@/app/core/_module/component-primeng.module";
import { ComponentCustomModule } from "@/app/core/material/component-custom.module";
import { SummaryComponent } from "./summary/summary.component";
import { SummaryDetailComponent } from "./summary-detail/summary-detail.component";

@NgModule({
  declarations: [
    SummaryComponent,
    SummaryDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    _ComponentNgZorroAntdModule,
    _ComponentNgBootstrapModule,
    _ComponentMaterialModule,
    _ComponentNgxModule,
    _ComponentPrimeNgModule,
    ComponentCustomModule,
    RouterModule.forChild([
      {
        path: 'summary',
        component: SummaryComponent,
      },
      {
        path: 'summary/:id',
        component: SummaryDetailComponent,
      },
      { path: '', redirectTo: 'summary', pathMatch: 'full' },
    ]),
  ]
})
export class ReportModule { }
