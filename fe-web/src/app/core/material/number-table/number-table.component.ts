import { CommonModule } from "@angular/common";
import { Component, ElementRef, EventEmitter, forwardRef, Input, NgModule, Output, ViewChild } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from "@angular/forms";
import { NzInputModule } from 'ng-zorro-antd/input';
import { noop } from 'rxjs';

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => NumberTableComponent),
  multi: true
};

@Component({
  selector: 'number-table',
  templateUrl: './number-table.component.html',
  styleUrls: ['./number-table.component.scss'],
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR]
})
export class NumberTableComponent implements ControlValueAccessor {
  public textRight = 'text-right';
  // The internal data model
  public Model = '';
  private innerValue: any = '';
  // Placeholders for the callbacks which are later provided
  // by the Control Value Accessor
  private onTouchedCallback: () => void = noop;
  private onChangeCallback: (_: any) => void = noop;
  @Input() ErrorEntity: any = null;
  @Input() placeholder = '';
  @Input() Type: string;
  @Input() allowNegative = true;
  @Input() left = false;
  @Input() Id: string;
  @Input() Disabled: boolean;
  @Input() IsNumber: boolean = true;
  @Input() isCell: boolean = false;
  @Input() isEdit: boolean = true;
  @ViewChild('inputNumberRef') inputNumberRef: any;

  @Output() changeModel: EventEmitter<any> = new EventEmitter();
  @Output() Blur: EventEmitter<any> = new EventEmitter();
  @Input()
  set Init(obj: any) {
    if (!this.IsNumber) {
      this.Model = obj;
    } else {
      if (obj !== undefined && obj !== null && !isNaN(obj)) {
        const string = obj.toString();
        if (string.includes('.')) {
          let decimal = string.substring(0, string.indexOf('.'));
          const tail = string.substring(string.indexOf('.'), string.length);
          decimal = decimal.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          this.Model = decimal + tail;
        } else {
          this.Model = obj.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        }
      } else {
        this.Model = '0';
      }
    }
  }

  Keyup(value, event) {
    if (event !== null && event !== undefined) {
      if (event.keyCode >= 65 && event.keyCode <= 90) {
        this.Model = '0';
        value = 0;
        return;
      }
      if (!this.allowNegative) {
        if (event.keyCode === 189 || event.keyCode === 109) {
          value = value.replace(/[- ]+/g, '');
        }
      }
      if (parseFloat(value) === 0) {
        if (event.keyCode === 96 || event.keyCode === 48) {
          value = '0';
        }
      }
    }
    const regex = /^[+-]?[0-9]{1,20}(?:\.[0-9]{1,4})?$/;
    // if (!regex.test(event.key)) {
    //   value = value.substring(0, value.length - 1);
    // }
    // Kiểm tra khác rỗng
    if (value !== null && value !== undefined) {
      if (value.trim() === '') {
        value = 0;
        this.Model = '0';
        this.changeModel.emit(parseFloat(value));
        this.onTouchedCallback();
        return;
      }
      // Kiểm tra không cho nhập ký tự khác số và dấu chấm
      /*var regexDecimal = /^\d+(?:\.\d{0,2})?$/gm;
      if (!regexDecimal.test(value)) {
          this.Model = value.substring(0, value.length - 1);
          return;
      }*/

      if (value.length === 1) {
        this.Model = value;
        if (value === '-') {
          /*if (!this.allowNegative) {
              this.Model = '0';
              return;
          }*/
          return;
        }
        this.changeModel.emit(parseFloat(value));
        this.onTouchedCallback();
      } else {
        if (!this.IsNumber) {
          this.Model = value;
          this.changeModel.emit(parseFloat(value));
        } else {
          value = value.replace(/[, ]+/g, '').trim();
          if (regex.test(value)) {
            if (value.includes('.')) {
              let decimal = value.substring(0, value.indexOf('.'));
              let tail = value.substring(value.indexOf('.'), value.length);
              decimal = decimal.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
              if (tail.length > 3) {
                tail = tail.substring(0, 3);
                value = value.substring(0, value.length - 1);
                decimal = decimal + tail;
                this.Model = decimal;
              } else {
                decimal = decimal + tail;
                this.Model = decimal;
                this.changeModel.emit(parseFloat(value));
                this.onTouchedCallback();
              }
            } else {
              const decimal = value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
              this.Model = decimal;
              this.changeModel.emit(parseFloat(value));
              this.onTouchedCallback();
            }
          } else {
            if (value.length === 0) {
              this.changeModel.emit(parseFloat(value));
              this.onTouchedCallback();
              return;
            }
            if ((value.match(/\./g) || []).length >= 2) {
              this.Model = value.substring(0, value.length - 1);
            }
            const tail = value.substring(value.indexOf('.'), value.length);
            if (tail.length > 3) {
              this.Model = value.substring(0, value.length - 1);
            }
            return;
          }
        }
      }
    }
    return;
  }

  onBlur(value) {
    this.isEdit = true;
    if (value == null) {
      this.Model = '0';
      value = '0';
      this.changeModel.emit(parseFloat(value));
      this.onTouchedCallback();
    } else {

    }
    return;
  }

  onFocus(value) {
    if (value === '0') {
      this.Model = null;
    }
    return;
  }

  // From ControlValueAccessor interface
  writeValue(value: any) {
    if (value !== this.innerValue) {
      this.innerValue = value;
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

  // Set Change:
  onChange(value) {
    this.changeModel.emit(value);
    this.onTouchedCallback();
  }
  enableEdit() {
    if (this.Disabled) return;
    this.isEdit = false;
    setTimeout(() => {
      this.inputNumberRef?.focus();
    });

  }
}

@NgModule({
  declarations: [
    NumberTableComponent
  ],
  imports: [
    FormsModule,
    CommonModule,
    NzInputModule
  ],
  exports: [
    NumberTableComponent
  ]
})
export class NumberTableModule {
}
