import { Component, Input, OnInit } from "@angular/core";


@Component({
  selector: 'app-stats-widget6',
  templateUrl: './stats-widget6.component.html',
})
export class StatsWidget6Component implements OnInit {
  @Input() progress = '';
  @Input() color = '';
  @Input() title = '';
  @Input() count: number = 0;

  constructor() { 
  }

  ngOnInit() {
  }

}
