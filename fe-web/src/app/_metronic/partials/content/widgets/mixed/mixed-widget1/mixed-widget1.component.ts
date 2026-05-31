import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-mixed-widget1',
  templateUrl: './mixed-widget1.component.html',
})
export class MixedWidget1Component {
  @Input() icon: string = '';
  @Input() name: string = '';
  @Input() color: string = '';
  constructor() { }
}
