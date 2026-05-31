import { Component, Input, OnInit } from "@angular/core";


@Component({
  selector: 'app-stats-widget8',
  templateUrl: './stats-widget8.component.html',
})
export class StatsWidget8Component  implements OnInit {
  @Input() progress = '';
  @Input() color = '';
  @Input() title = '';
  @Input() count: number = 0;

  constructor() { 
  }

  ngOnInit() {
  }
}
