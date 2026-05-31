import { Component, HostBinding, Input } from '@angular/core';

@Component({
  selector: 'app-bootstrap',
  templateUrl: './bootstrap.component.html',
  styleUrl: './bootstrap.component.scss'
})
export class BootstrapComponent {
  @Input() name: string;
  @Input() class: string;
  @Input() type: string;

  constructor() { }

  @HostBinding('style.display')
  get styleDisplay() {
    return 'contents';
  }
}
