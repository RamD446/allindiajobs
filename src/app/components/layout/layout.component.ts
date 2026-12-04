import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent {
  showWhatsAppButton = true;
  showScrollTopButton = false;
  private lastScrollY = 0;

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const scrollY = Math.max(0, window.scrollY);
    if (scrollY === 0) {
      this.showWhatsAppButton = true;
      this.showScrollTopButton = false;
    } else if (scrollY > this.lastScrollY) {
      this.showWhatsAppButton = false;
      this.showScrollTopButton = true;
    } else if (scrollY < this.lastScrollY) {
      this.showWhatsAppButton = true;
      this.showScrollTopButton = false;
    }
    this.lastScrollY = scrollY;
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}