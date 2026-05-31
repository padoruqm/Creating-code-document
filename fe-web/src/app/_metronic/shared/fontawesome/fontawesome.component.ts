import { Component, HostBinding, Input } from '@angular/core';

@Component({
  selector: 'app-fontawesome',
  templateUrl: './fontawesome.component.html',
  styleUrl: './fontawesome.component.scss'
})
export class FontawesomeComponent {
  @Input() name: string;
  @Input() class: string;
  @Input() type: "solid" | "regular" | "light" | "thin" | "duotone" | "brands" = "solid";
  @Input() color: string;
  @Input() background: string;
  // Mode: any = "solid" | "regular" | "light" | "thin" | "duotone";
  constructor() {
    // if (this.type === 'duotone') {
    //   // @ts-ignore
    //   this.pathsNumber = icons[ this.type + '-paths' ][ this.name ] ?? 0;
    // }
  }

  @HostBinding('style.display')
  get styleDisplay() {
    return 'contents';
  }
}
