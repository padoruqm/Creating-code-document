import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-cards-widget20',
  templateUrl: './cards-widget20.component.html',
  styleUrl: './cards-widget20.component.scss',
})
export class CardsWidget20Component implements OnInit {
  @Input() cssClass: string = '';
  @Input() number: number = 0;
  @Input() description: string = '';
  @Input() color: string = '';
  constructor() { }

  ngOnInit(): void { }
}
