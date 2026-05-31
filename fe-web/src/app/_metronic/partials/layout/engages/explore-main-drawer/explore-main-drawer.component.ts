import { environment } from '@/environments/environment';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-explore-main-drawer',
  templateUrl: './explore-main-drawer.component.html',
})
export class ExploreMainDrawerComponent implements OnInit {
  appThemeName: string = environment.appThemeName;
  // appPurchaseUrl: string = environment.appPurchaseUrl;
  // appPreviewUrl: string = environment.appPreviewUrl;
  // appDemos = environment.appDemos;

  constructor() {
  }

  ngOnInit(): void {
  }
}
