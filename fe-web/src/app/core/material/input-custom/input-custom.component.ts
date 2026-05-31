import { Component, EventEmitter, Input, NgModule, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

import { CommonModule } from '@angular/common';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { SharedModule } from '../../../_metronic/shared/shared.module';
import { noop } from 'rxjs';

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => InputCustomComponent),
  multi: true
};

@Component({
  selector: 'input-custom',
  templateUrl: './input-custom.component.html',
  styleUrls: [ './input-custom.component.css' ],
  providers: [ CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR ]
})
export class InputCustomComponent implements ControlValueAccessor {

  @Input() ErrorEntity: any = null;
  @Input() Placeholder: string = "";
  @Input() Type: string;
  @Input() Min: number | null = null;
  get minValue(): number | undefined {
    return this.Min ?? undefined;
  }
  @Input() Max: number = 1_000_000_000_000;
  @Input() Disabled: boolean;
  @Input() Height: string;
  @Input() Rows: number = 2;
  @Input() IsWarning: boolean = false;
  @Input() Warning: string = "";
  @Input() Value: string = null;
  @Input() FormatNumber: boolean = null;
  @Input() IsShowPassword: boolean = false;
  @Input() isCell: boolean = false;
  @Input() Autosize: boolean | { minRows: number, maxRows: number } = false;
  @Output() changeModel: EventEmitter<any> = new EventEmitter();
  @Output() Blur: EventEmitter<any> = new EventEmitter();
  @Output() Enter: EventEmitter<any> = new EventEmitter();
  @Output() KeyDown: EventEmitter<any> = new EventEmitter();
  private innerValue: any = '';
  formatter = value => this.FormatNumber ? (value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '') : value;
  //by the Control Value Accessor
  private onTouchedCallback: () => void = noop;
  private onChangeCallback: (_: any) => void = noop;

  //get accessor
  get value(): any {
    if (this.Value) this.innerValue = this.Value;
    return this.innerValue;
  };

  //set accessor including call the onchange callback
  set value(v: any) {
    if (this.Type === 'NUMBER' && (v === '' || v == null || v == undefined)) v = 0;
    if (v !== this.innerValue) {
      this.innerValue = v;
      this.onChangeCallback(v);
    }
  }

  //Set touched on blur
  onBlur(value: any) {
    this.Blur.emit(value);
    this.onTouchedCallback();
  }

  //set key press
  onKeyDown(value: any) {
    this.KeyDown.emit(value);
    this.onTouchedCallback();
  }

  //Set enter:
  KeypressEnter(value: any) {
    this.Enter.emit(value);
    this.onTouchedCallback();
  }

  //Set Change:
  onChange(value: any) {
    this.changeModel.emit(value);
    this.onTouchedCallback();
  }

  //From ControlValueAccessor interface
  writeValue(value: any) {
    if (value !== this.innerValue) {
      this.innerValue = value;
    }
  }

  //From ControlValueAccessor interface
  registerOnChange(fn: any) {
    this.onChangeCallback = fn;
  }

  //From ControlValueAccessor interface
  registerOnTouched(fn: any) {
    this.onTouchedCallback = fn;
  }

}
@NgModule({
  declarations: [
    InputCustomComponent,
  ],
  imports: [
    FormsModule,
    CommonModule,
    NzInputModule,
    NzInputNumberModule,
    NzToolTipModule,
    SharedModule
  ],
  providers: [],
  exports: [
    InputCustomComponent
  ]
})
export class InputCustomModule { }
