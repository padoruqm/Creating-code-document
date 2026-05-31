import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-portal-scroll-top',
  templateUrl: './portal-scroll-top.component.html',
  styleUrl: './portal-scroll-top.component.scss'
})
export class PortalScrollTopComponent {
  isVisible = false;
  private readonly showOffset = 320;

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.isVisible = window.scrollY > this.showOffset;
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }
}
