import { NzInputModule } from 'ng-zorro-antd/input';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, Input, NgModule, OnChanges, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { noop } from 'rxjs';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzRadioModule } from 'ng-zorro-antd/radio';


@Component({
    selector: 'radio-custom',
    templateUrl: './radio-custom.component.html',
    styleUrls: ['./radio-custom.component.scss']
})
export class RadioCustomComponent implements OnInit, OnChanges {
    @Input() Name: string;
    @Input() ErrorEntity: any = null;
    @Input() Disabled: boolean;

    @Input() isMulti: boolean = false;
    @Input() ListItem: Array<any> = [];
    @Input() initValue: any = '';
    listBuffer: Array<any> = [];
    radioValue: any;
    @Output() changeModel: EventEmitter<any> = new EventEmitter();
    ngOnInit(): void {

    }
    ngOnChanges(): void {
        if (this.ListItem && this.ListItem.length > 0)
            this.listBuffer = [...this.ListItem];
        else this.listBuffer = [];
        if (this.initValue === undefined || this.initValue === null) { return; }
        if (this.initValue !== undefined && this.initValue !== null && this.initValue !== '' && this.ListItem && this.ListItem.length > 0) {

        }
    }
    //Set Change:
    onChange(value: any) {
        this.changeModel.emit(value);
    }
}
@NgModule({
    declarations: [
        RadioCustomComponent,
    ],
    imports: [
        FormsModule,
        CommonModule,
        NzInputModule,
        NzRadioModule,
        NzToolTipModule
    ],
    providers: [],
    exports: [
        RadioCustomComponent
    ]
})
export class RadioCustomModule { }