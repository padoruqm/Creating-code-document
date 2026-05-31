import { Component, Input, OnInit } from "@angular/core";


@Component({
  selector: 'app-stats-widget7',
  templateUrl: './stats-widget7.component.html',
})
export class StatsWidget7Component implements OnInit {
  @Input() progress = '';
  @Input() color = '';
  @Input() title = '';
  @Input() count: number = 0;

  constructor() { 
  }

  ngOnInit() {
  }

}
