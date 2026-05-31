import { Component, Input, NgModule, TemplateRef, forwardRef } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR } from "@angular/forms";

import { CommonModule } from "@angular/common";
import { InputCustomModule } from '../input-custom/input-custom.component';
import { NumberCustomModule } from '../number-custom/number-custom.component';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzTableModule } from 'ng-zorro-antd/table';

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => TreeRowCustomComponent),
  multi: true
};

@Component({
  selector: 'tree-row-custom',
  templateUrl: './tree-row-custom.component.html',
  styleUrls: ['./tree-row-custom.component.scss'],
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR]
})
export class TreeRowCustomComponent {
  @Input() items: any[] = [];
  @Input() level: number = 0; // để căn lề hoặc biết cấp hiện tại
  @Input() parentExpanded = true; // chỉ hiển thị nếu cha đang mở

  Collapse(item: any, expanded: boolean) {
    item.IsSelected = expanded;
  }
}

@NgModule({
  declarations: [
    TreeRowCustomComponent
  ],
  imports: [
    FormsModule,
    CommonModule,
    InputCustomModule,
    NumberCustomModule,
    FormsModule,
    NzTableModule,
    NzIconModule,
    NzInputModule
  ],
  exports: [
    TreeRowCustomComponent
  ]
})
export class TreeRowCustomModule {
}
