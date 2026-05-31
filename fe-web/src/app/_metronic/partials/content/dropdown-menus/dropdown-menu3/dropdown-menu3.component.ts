import { Component, EventEmitter, HostBinding, Input, OnInit, Output } from "@angular/core";


@Component({
  selector: 'app-dropdown-menu3',
  templateUrl: './dropdown-menu3.component.html',
})
export class DropdownMenu3Component implements OnInit {
  
  @HostBinding('class') class =
    'menu menu-sub menu-sub-dropdown w-250px w-md-300px';
  @HostBinding('attr.data-kt-menu') dataKtMenu = 'true';
  

  constructor(
  ) { }

  ngOnInit(): void { }

  
}
