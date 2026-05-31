import { Component, Input, OnInit } from "@angular/core";


@Component({
  selector: 'app-stats-widget9',
  templateUrl: './stats-widget9.component.html',
})
export class StatsWidget9Component implements OnInit {
  @Input() progress = '';
  @Input() color = '';
  @Input() title = '';
  @Input() count: number = 0;

  constructor() { 
  }

  ngOnInit() {
  }
}
