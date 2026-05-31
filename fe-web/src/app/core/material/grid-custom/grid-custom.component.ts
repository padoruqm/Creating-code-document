import { CommonModule } from '@angular/common';
import { Component, Input, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzMarks, NzSliderModule } from 'ng-zorro-antd/slider';

@Component({
  selector: 'grid-custom',
  templateUrl: './grid-custom.component.html',
  styleUrl: './grid-custom.component.scss'
})
export class GridCustomComponent {
  //#region Custom
  @Input() hGutter: number = 8;
  @Input() vGutter: number = 8;
  @Input() Count: number = 0;
  //#endregion
  //#region nz-row
  @Input() Align: 'top' | 'middle' | 'bottom';
  @Input() Gutter: string | number | object | [ number, number ] | [ object, object ] = 0;
  @Input() Justify: 'start' | 'end' | 'center' | 'space-around' | 'space-between';
  //#endregion
  //#region nz-col
  @Input() Flex: string | number;
  @Input() Offset: number = 0;
  @Input() Order: number = 0;
  @Input() Pull: number = 0;
  @Input() Push: number = 0;
  @Input() Span: number;
  @Input() Xs: number | object;
  @Input() Sm: number | object;
  @Input() Md: number | object;
  @Input() Lg: number | object;
  @Input() Xl: number | object;
  @Input() XXl: number | object;
  //#endregion
  //#region NzMarks
  array = new Array(this.Count);
  marksHGutter: NzMarks = { 8: '8', 16: '16', 24: '24', 32: '32', 40: '40', 48: '48' };
  marksVGutter: NzMarks = { 8: '8', 16: '16', 24: '24', 32: '32', 40: '40', 48: '48' };
  marksCount: NzMarks = { 2: '2', 3: '3', 4: '4', 6: '6', 8: '8', 12: '12' };
  reGenerateArray(count: number): void { this.array = new Array(count); }
  //#endregion
}
@NgModule({
  providers: [],
  declarations: [ GridCustomComponent ],
  imports: [ FormsModule, CommonModule, NzGridModule, NzSliderModule ],
  exports: [ GridCustomComponent ],
  bootstrap: [],
  schemas: [],
})
export class GridCustomModule { }
