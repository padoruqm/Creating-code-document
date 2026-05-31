
import { Component, OnInit } from '@angular/core';
import { SpinnerHandlerService } from '../../../../services/spinner-handler.service';

@Component({
  selector: 'spinner',
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.scss'
})
export class SpinnerComponent implements OnInit {

  spinnerActive: boolean = true;

  constructor(public spinnerHandler: SpinnerHandlerService) {
    this.spinnerHandler.showSpinner.subscribe(this.showSpinner.bind(this));
  }

  ngOnInit(): void {
  }
  showSpinner = (state: boolean): void => {
    this.spinnerActive = state;
  };
}
