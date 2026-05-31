import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-portal-footer',
  templateUrl: './portal-footer.component.html',
  styleUrl: './portal-footer.component.scss'
})
export class PortalFooterComponent implements OnInit {
  config: any = {};
  currentYear = new Date().getFullYear();

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get('assets/configuration.json').subscribe((cfg: any) => {
      this.config = cfg;
    });
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }
}
