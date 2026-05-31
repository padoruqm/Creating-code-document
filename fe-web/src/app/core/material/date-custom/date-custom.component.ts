import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, NgModule, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NZ_I18N, NzI18nService, vi_VN } from 'ng-zorro-antd/i18n';

import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { noop } from 'rxjs';
import { vi } from 'date-fns/locale';

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateCustomComponent), multi: true
};

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'date-custom',
  templateUrl: './date-custom.component.html',
  styleUrls: [ './date-custom.component.scss' ],
  providers: [ CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR ]
})
export class DateCustomComponent implements ControlValueAccessor {
  // The internal data model
  @Input() Value: string = null;
  @Input() ErrorEntity: any = null;
  @Input() placeholder: string = '';
  @Input() min: string | null = null;
  @Input() max: string | null = null;
  @Input() type: string = '';
  @Input() format: string = 'dd/MM/yyyy';
  @Input() clear: boolean = true;
  @Input() disabled: boolean = false;
  @Input() ShowIcon: boolean = true;
  @Input() utc: boolean = true;
  @Input() isCell: boolean = false;

  @Output() changeModel: EventEmitter<any> = new EventEmitter();
  @Output() Blur: EventEmitter<any> = new EventEmitter();
  @Output() Enter: EventEmitter<any> = new EventEmitter();
  @Output() KeyDown: EventEmitter<any> = new EventEmitter();

  private innerValue: string = null;
  //calendar_vi: LocaleSettings;
  // by the Control Value Accessor
  private onTouchedCallback: () => void = noop;
  private onChangeCallback: (_: any) => void = noop;
  constructor(public datePipe: DatePipe) { }
  get value(): any {
    if (this.Value) this.innerValue = this.Value;
    return this.innerValue;
  }

  set value(v: any) {
    let date = this.innerValue;
    if (v) {
      date = this.datePipe.transform(new Date(v), 'yyyy-MM-dd')//new Date(v);
    } else {
      this.innerValue = null;
      this.onChangeCallback(v);
      // Emit Change event khi clear date
      this.changeModel.emit(null);
      return;
    }

    if (date !== this.innerValue) {
      this.innerValue = this.datePipe.transform(date, 'yyyy-MM-dd');
      if (this.utc) {
        this.onChangeCallback(this.datePipe.transform(new Date(v), 'yyyy-MM-dd'));
      } else {
        this.onChangeCallback(this.datePipe.transform(new Date(v), 'yyyy-MM-dd'));
      }
    }
  }
  ngOnInit() {
    // this.calendar_vi = {
    //   firstDayOfWeek: 0,
    //   dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    //   dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    //   dayNamesMin: ['Su1', 'Mo1', 'Tu1', 'We1', 'Th1', 'Fr1', 'Sa1'],
    //   // tslint:disable-next-line:max-line-length
    //   monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    //   monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    //   today: 'Today',
    //   clear: 'Clear',
    //   dateFormat: 'mm/dd/yy',
    //   weekHeader: 'Wk'
    // };
    if (!this.format) {
      this.format = 'dd/MM/yy';
    }
    if (!this.ShowIcon) {
      this.ShowIcon = true;
    }
  }


  onBlur(value) {
    this.Blur.emit(this.datePipe.transform(value, 'yyyy-MM-dd'));
    this.onTouchedCallback();
  }

  // set key press
  onKeyDown(value) {
    this.KeyDown.emit(this.datePipe.transform(value, 'yyyy-MM-dd'));
    this.onTouchedCallback();
  }

  // Set enter:
  KeypressEnter(value) {
    this.Enter.emit(this.datePipe.transform(value, 'yyyy-MM-dd'));
    this.onTouchedCallback();
  }

  // Set Change:
  onChange(value) {
    //2022-09-17T17:03:15.537566+07:00
    let datevalue = this.datePipe.transform(value, 'yyyy-MM-dd');
    this.changeModel.emit(datevalue);
    this.onTouchedCallback();
  }

  // From ControlValueAccessor interface
  writeValue(value: any) {
    if (value === null || value === undefined) { this.innerValue = null; }
    let date = this.datePipe.transform(this.innerValue, 'yyyy-MM-dd');// this._value;
    if (value) {
      date = this.datePipe.transform(value, 'yyyy-MM-dd');// new Date(value);
    }
    if (date !== this.datePipe.transform(this.innerValue, 'yyyy-MM-dd')) {
      this.innerValue = this.datePipe.transform(date, 'yyyy-MM-dd');
    }
  }

  // From ControlValueAccessor interface
  registerOnChange(fn: any) {
    this.onChangeCallback = fn;
  }

  // From ControlValueAccessor interface
  registerOnTouched(fn: any) {
    this.onTouchedCallback = fn;
  }
  //Min - Max
  disabledDate = (current: Date): boolean => {
    const minDate = this.min ? new Date(this.min) : null;
    const maxDate = this.max ? new Date(this.max) : null;

    const minValid = minDate ? current < this.startOfMonth(minDate) : false;
    const maxValid = maxDate ? current > this.endOfMonth(maxDate) : false;

    return minValid || maxValid;
  };

  private startOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  private endOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
  }
}

@NgModule({
  declarations: [
    DateCustomComponent,
  ],
  imports: [
    FormsModule,
    CommonModule,
    NzDatePickerModule
  ],
  providers: [
    { provide: NZ_I18N, useValue: vi_VN }
  ],
  exports: [
    DateCustomComponent
  ]
})
export class DateCustomModule {
  constructor(private i18n: NzI18nService) {
    this.i18n.setDateLocale(vi);
    this.i18n.setLocale(vi_VN);
  }
}
