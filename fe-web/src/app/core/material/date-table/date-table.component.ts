import { Component, ElementRef, EventEmitter, Input, NgModule, Output, ViewChild, forwardRef } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NZ_I18N, NzI18nService, vi_VN } from 'ng-zorro-antd/i18n';

import { CommonModule, DatePipe } from '@angular/common';
import { vi } from 'date-fns/locale';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { noop } from 'rxjs';

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateTableComponent), multi: true
};

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'date-table',
  templateUrl: './date-table.component.html',
  styleUrls: ['./date-table.component.scss'],
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR]
})
export class DateTableComponent implements ControlValueAccessor {
  // The internal data model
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
  isEdit: boolean = true;
  @ViewChild('inputRef', { static: false }) inputRef!: ElementRef<HTMLInputElement>;
  _value: string = null;
  //calendar_vi: LocaleSettings;
  // Placeholders for the callbacks which are later provided
  // by the Control Value Accessor
  private onTouchedCallback: () => void = noop;
  private onChangeCallback: (_: any) => void = noop;


  constructor(public datePipe: DatePipe) { }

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

  get value(): any {
    return this._value;
  }

  set value(v: any) {
    
    let date = this._value;
    if (v) {
      date = this.datePipe.transform(new Date(v), 'yyyy-MM-dd')//new Date(v);
    } else {
      this._value = null; this.isEdit = true;
      this.onChangeCallback(v);
      // Emit Change event khi clear date
      this.changeModel.emit(null);
      return;
    }

    if (date !== this._value) {
      this._value = this.datePipe.transform(date, 'yyyy-MM-dd');

      if (this.utc) {
        this.onChangeCallback(this.datePipe.transform(new Date(v), 'yyyy-MM-dd'));
      } else {
        this.onChangeCallback(this.datePipe.transform(new Date(v), 'yyyy-MM-dd'));
      }
    }
    this.isEdit = true;
  }


  onBlur(value) {
    this.isEdit = true;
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
    this.isEdit = true;
    let datevalue = this.datePipe.transform(value, 'yyyy-MM-dd');
    this.changeModel.emit(datevalue);
    this.onTouchedCallback();

  }

  // From ControlValueAccessor interface
  writeValue(value: any) {
    if (value === null || value === undefined) { this._value = null; }
    // console.log('writeValue', value);

    let date = this.datePipe.transform(this._value, 'yyyy-MM-dd');// this._value;
    if (value) {
      date = this.datePipe.transform(value, 'yyyy-MM-dd');// new Date(value);
    }
    if (date !== this.datePipe.transform(this._value, 'yyyy-MM-dd')) {
      this._value = this.datePipe.transform(date, 'yyyy-MM-dd');
    }
    this.isEdit = true;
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
  enableEdit() {
    if (this.disabled) return;
    this.isEdit = false;
    setTimeout(() => {
      this.inputRef?.nativeElement?.focus();

    });

  }
}

@NgModule({
  declarations: [
    DateTableComponent,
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
    DateTableComponent
  ]
})
export class DateTableModule {
  constructor(private i18n: NzI18nService) {
    this.i18n.setDateLocale(vi);
    this.i18n.setLocale(vi_VN);
  }
}
