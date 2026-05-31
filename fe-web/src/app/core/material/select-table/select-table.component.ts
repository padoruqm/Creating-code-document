import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Input,
  NO_ERRORS_SCHEMA,
  NgModule,
  OnInit,
  Output,
  ViewChild,
  forwardRef
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NzSelectComponent, NzSelectModule } from 'ng-zorro-antd/select';

import { ApiResponse } from '@/app/services/apiresponse';
import { Entity } from '@/app/services/entity';
import { FilterEntity } from '@/app/services/filter.entity';
import { HttpService } from '@/app/services/service';
import { CommonModule } from '@angular/common';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { Subscription } from 'rxjs';


export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => SelectTableComponent),
  multi: true
};

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'select-table',
  templateUrl: './select-table.component.html',
  styleUrl: './select-table.component.scss',
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR]
})

export class SelectTableComponent implements OnInit, ControlValueAccessor {
  @Input() service: HttpService<Entity>;
  @Input() placeholder: string;
  @Input() multiple: boolean;
  @Input() bindLabel: string;
  @Input() bindValue: string;
  @Input() disabled: boolean;
  @Input() dropdownPosition: string;
  @Input() selectedItems: string;
  @Input() closeOnSelect: boolean;
  @Input() searchFn: void;
  @Input() clearable: boolean = true;
  @Input() actionGet: string;
  @Input() actionCount: string;
  @Input() IsService: boolean = true;
  @Input() ListItem: any[];
  /* Custom input */
  @Input() suffixLabel: string;
  @Input() suffixValue: string;
  @Input() initValue: Entity;// @Input() initValue: Entity;
  @Input() initValues: Entity[];// @Input() initValues: Entity[];
  @Input() searchEntity: FilterEntity;// @Input() searchEntity: FilterEntity;
  @Input() disabledCondition: any;
  @Input() msgEmpty: string;
  @Input() canAdd: boolean;
  @Input() selectAll: boolean;
  @Input() export: boolean;
  @Input() ErrorEntity: any = null;
  @Input() isCell: boolean = true;
  @Input() labelNG: string;
  @Input() isEdit: boolean = true;

  @Output() changeModel: EventEmitter<any> = new EventEmitter();
  @Output() focus: EventEmitter<any> = new EventEmitter();
  @Output() addNew: EventEmitter<any> = new EventEmitter();
  @Output() removeModel: EventEmitter<any> = new EventEmitter();

  @ViewChild('inputRef', { read: NzSelectComponent }) selectComponent: NzSelectComponent;
  public count: number;
  public listBuffer: any[] = [];
  public isOpen: boolean = false;
  public checkFirst: number = 0;
  private userBufferSize: number = 20;
  public isLoading: boolean = false;
  listBuffer1: any[] = [];
  public subCountAndLoad: Subscription;

  public filterEntity: FilterEntity = new FilterEntity();
  private privateValue: any = '';
  get value(): Entity { return this.privateValue; }
  set value(v: Entity) {
    if (v !== this.privateValue) {
      this.privateValue = v;
      this.isOpen = true;
      this.onChange(v);
      this.changeModel.emit(v);
    }
    this.isEdit = true;
  }
  compareFn = (o1: any, o2: any) => (o1 && o2 ? o1[this.bindValue] === o2[this.bindValue] : o1 === o2);
  writeValue(value: any) {
    this.privateValue = value;
    this.onChange(value);
  }
  onChange = (_: any) => { this.isEdit = true; };

  onTouched = () => { };
  registerOnChange(fn: (_: any) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  constructor(
    public toastr: NzNotificationService
  ) {
    this.isOpen = false;
  }

  ngOnInit(): void {
    this.isOpen = false;
    if ((this.initValue === undefined || this.initValue === null) && (this.initValues === undefined || this.initValues === null)) { return; }
    if (this.initValue != undefined && this.initValue != null) {
      if (!this.listBuffer.includes(this.initValue)) {
        this.listBuffer = [this.initValue, ...this.listBuffer];
      }
      if (!this.value) { this.privateValue = this.initValue; this.value = this.initValue; }
    }
    if (this.initValues != undefined || this.initValues != null) {
      this.initValues.forEach(x => {
        if (!this.listBuffer.includes(x)) {
          this.listBuffer = [x, ...this.listBuffer];
        }
      });
    }
    if (!!this.searchEntity) {
      this.userBufferSize = this.searchEntity.Take ? this.searchEntity.Take : 20;
    }
  }
  ngOnChanges(): void {

    this.isOpen = false;//this.isEdit = false;
    if ((this.initValue === undefined || this.initValue === null) && (this.initValues === undefined || this.initValues === null)) { return; }
    if (this.initValue != undefined && this.initValue != null) {
      if (!this.listBuffer.includes(this.initValue)) {
        this.listBuffer = [this.initValue, ...this.listBuffer];
      }
      if (!this.value) { this.privateValue = this.initValue; this.value = this.initValue; }
    }
    if (this.initValues != undefined || this.initValues != null) {
      this.initValues.forEach(x => {
        if (!this.listBuffer.includes(x)) {
          this.listBuffer = [x, ...this.listBuffer];
        }
      });
    }
    this.isEdit = true;
  }

  enableEdit() {
    if (this.disabled) return;

    this.isEdit = false;
    this.onOpen();
  }

  onBlurSelect() {

    this.isEdit = true;
    // Đóng chế độ edit sau khi mất focus
    setTimeout(() => {
      this.isEdit = true;
    }, 0);
  }

  onOpenChange(v) {
    this.isEdit = true;
    this.isOpen = true; this.checkFirst = 1;
    this.onChange(v);
  }
  public onOpen() {

    if (this.isOpen) {
      this.isOpen = false;
      return;
    }
    else {
      this.isOpen = true;
      this.filterEntity = !this.searchEntity ? new FilterEntity() : Object.assign(new FilterEntity(), this.searchEntity);
      this.filterEntity.Skip = 0;
      this.filterEntity.Take = this.userBufferSize; this.filterEntity.IsCombo = true;
      this.loadAndCountUser(this.filterEntity, true);
      this.checkFirst = 1;
    }
  }

  public onScrollToEnd(): void {
    if (this.count === this.listBuffer.length) {
      return;
    }
    this.fetchMore();
  }
  private fetchMore(): void {

    const len = this.listBuffer.length;
    this.isLoading = true;
    this.filterEntity.IsCombo = true;
    this.filterEntity.Skip = len;
    this.filterEntity.Take = this.count - len < this.userBufferSize ? this.count - len : this.userBufferSize;
    this.service.get(this.filterEntity).subscribe((response: ApiResponse) => {
      this.disableOption(JSON.parse(JSON.stringify(response.Data)));
      this.isLoading = false;
      this.listBuffer = this.listBuffer.concat(JSON.parse(JSON.stringify(response.Data)));
    }, error => {
      this.toastr.error('', error.error);
    });

  }

  /**
   * Handle event when input search
   * @param event: event when input search
   */
  public onSearch(event: any): void {
    if (this.isOpen && this.checkFirst > 0) {
      if (event === '') {
        this.filterEntity = !this.searchEntity ? new FilterEntity() : Object.assign(new FilterEntity(), this.searchEntity);
        this.filterEntity.Skip = 0;
        this.filterEntity.Take = this.userBufferSize;
        this.filterEntity.IsCombo = true;
        this.loadAndCountUser(this.filterEntity);
      } else {
        this.filterEntity = !this.searchEntity ? new FilterEntity() : Object.assign(new FilterEntity(), this.searchEntity);
        this.filterEntity[this.bindLabel] = event;
        this.filterEntity.Skip = 0;
        this.filterEntity.Take = this.userBufferSize;
        this.filterEntity.IsCombo = true;
        this.loadAndCountUser(this.filterEntity);
      }
    } else this.checkFirst++;
  }

  /**
   * Load data and count data
   */
  private loadAndCountUser(searchEntity: FilterEntity, onOpen?: boolean): void {
    // Show spinner
    this.isLoading = true;
    //this.isOpen = false;
    // if (!!this.subCountAndLoad) {
    //     this.subCountAndLoad.unsubscribe();
    // }
    if (this.IsService === false) {
      this.listBuffer = this.ListItem; this.count = this.listBuffer.length;
      // this.disableOption(this.listBuffer);
      this.isLoading = false;
    } else {
      this.service.get(searchEntity).subscribe((response: ApiResponse) => {
        if (!response.IsError) {
          if (response.Data === null && !!this.msgEmpty && onOpen) {
            this.toastr.warning('', this.msgEmpty);
          }
          this.count = response.Count;
          //this.disableOption(JSON.parse(JSON.stringify(response.Data)));
          this.listBuffer = [...JSON.parse(JSON.stringify(response.Data))];
          this.isLoading = false;
        } else {
          this.listBuffer = []; this.count = 0;
          this.isLoading = false;
        }
      },
        error => {
          if (typeof (error.error) === 'string') {
            this.toastr.error('', error.error);
          } else {
            this.toastr.error('',
              error.error[this.bindLabel]
                ? error.error[this.bindLabel].reduce((a: string, b: string) => a + '. ' + b)
                : 'An error occurred'
            );
          }
        }
      );
    }
  }

  private disableOption(list: any[]) {
    const listDisabed = this.filterItems(list, this.disabledCondition);
    list.filter(x => listDisabed.some(y => y === x)).forEach(item => {
      item.disabled = true;
    });
  }

  private filterItems(data: any[], filters: any): any[] {
    let result = [];
    if (filters && data && data.length > 0) {
      const propertiesSearch = Object.keys(filters);
      for (const property of propertiesSearch) {
        result = data.filter(x => x[property] === filters[property]);
      }
    }
    return result;
  }
  /**
      * Handle event when clear input search
      */
  public onClear() {
    const event: any = {};
    event.term = '';
    this.onSearch(event);
  }

  public getLabel(item: any, label: string) {
    const labels = label.split('.');
    labels.forEach(l => {
      item = item[l];
    });
    return item;
  }

  public onBtnSelectAll(): void {
    const searchEntity = Object.assign(new FilterEntity(), JSON.parse(JSON.stringify(this.filterEntity)));
    searchEntity.Skip = 0; searchEntity.Take = 0;
    this.service.get(searchEntity).subscribe((response: ApiResponse) => {
      this.value = JSON.parse(JSON.stringify(response.Data));
    });
  }

  public copyToClipboard(value: any) {
    if (value == null || value === undefined || value.length === 0) {
      this.toastr.info('', 'No value to copy');
      return;
    }
    let strValue = '';
    if (typeof (value) === 'object') {
      if (Array.isArray(value)) {
        value.forEach(x => {
          strValue = strValue + `${strValue ? ('\n' + x[this.bindLabel]) : x[this.bindLabel]}`
            + `${this.suffixValue ? ('\t' + x[this.suffixValue]) : ''}`;
        });
      } else {
        strValue = `${strValue ? ('\n' + value[this.bindLabel]) : value[this.bindLabel]}`
          + `${this.suffixValue ? ('\t' + value[this.suffixValue]) : ''}`;
      }
    } else {
      strValue = value.toString();
    }

    const el = document.createElement('textarea');
    el.value = strValue;
    el.setAttribute('readonly', '');
    el.style.position = 'absolute';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    this.toastr.info('', 'Copied text to clipboard');
  }
}

@NgModule({
  declarations: [
    SelectTableComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    NzSelectModule,
    NzToolTipModule
  ],
  exports: [
    SelectTableComponent
  ],
  schemas: [
    NO_ERRORS_SCHEMA,
    CUSTOM_ELEMENTS_SCHEMA,
  ]
})

export class SelectTableModule { }
