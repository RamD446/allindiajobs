import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';
import { HeaderComponent } from './components/header/header.component';
import { LayoutComponent } from './components/layout/layout.component';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the shared site shell', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-layout')).toBeTruthy();
    expect(compiled.querySelector('.whatsapp-float-button')?.textContent).toContain('Join job group');
  });

  it('swaps the WhatsApp group button for a pink scroll-to-top arrow by scroll direction', async () => {
    const layout = new LayoutComponent();
    const scrollYDescriptor = Object.getOwnPropertyDescriptor(window, 'scrollY');
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    try {
      Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
      layout.onWindowScroll();
      expect(layout.showWhatsAppButton).toBe(true);
      expect(layout.showScrollTopButton).toBe(false);

      Object.defineProperty(window, 'scrollY', { configurable: true, value: 250 });
      layout.onWindowScroll();
      expect(layout.showWhatsAppButton).toBe(false);
      expect(layout.showScrollTopButton).toBe(true);

      layout.scrollToTop();
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

      Object.defineProperty(window, 'scrollY', { configurable: true, value: 150 });
      layout.onWindowScroll();
      expect(layout.showWhatsAppButton).toBe(true);
      expect(layout.showScrollTopButton).toBe(false);
    } finally {
      if (scrollYDescriptor) Object.defineProperty(window, 'scrollY', scrollYDescriptor);
      else Reflect.deleteProperty(window, 'scrollY');
      scrollTo.mockRestore();
    }
  });

  it('includes every expanded menu link in the footer Quick links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const headerElement = fixture.debugElement.query(By.directive(HeaderComponent));
    const header: HeaderComponent = headerElement.componentInstance;
    header.categoriesOpen = true;
    header.governmentOpen = true;
    header.experienceOpen = true;
    headerElement.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();

    const compiled: HTMLElement = fixture.nativeElement;
    const menuLinks = [...compiled.querySelectorAll('.category-drawer nav a')]
      .map((link) => link.getAttribute('href'));
    const footerLinks = [...compiled.querySelectorAll('.footer-quick-links a')]
      .map((link) => link.getAttribute('href'));
    expect(menuLinks.length).toBeGreaterThan(2);
    expect(footerLinks).toEqual(expect.arrayContaining(menuLinks));
    const footerGroups = [...compiled.querySelectorAll('.footer-category-group')];
    expect(footerGroups.map((group) => group.querySelector('summary span')?.textContent))
      .toEqual(['All government jobs', 'Fresher & experienced jobs']);
    expect(footerGroups.map((group) => group.querySelectorAll('a').length)).toEqual([4, 3]);
    expect(compiled.querySelector('.footer-quick-links > a')?.textContent).toBe('All latest notifications');
    expect(compiled.querySelector('.footer-quick-links a[href="/jobcategories/walk-ins"]')?.textContent).toBe('All walk-in jobs');
  });
});
