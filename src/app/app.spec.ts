import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChangeDetectorRef, Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { HeaderComponent } from './components/header/header.component';
import { LayoutComponent } from './components/layout/layout.component';
import { PageLoaderComponent } from './components/shared/page-loader/page-loader.component';
import { App } from './app';
import { routes } from './app.routes';

@Component({
  standalone: true,
  imports: [LayoutComponent, PageLoaderComponent],
  template: '<app-layout>@if (loading) { <app-page-loader></app-page-loader> }</app-layout>'
})
class LoadingLayoutTestComponent {
  loading = true;
}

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
    expect(compiled.querySelector('.whatsapp-float-button')).toBeNull();
    expect(compiled.querySelector('[aria-label="Scroll to top"]')).toBeNull();
  });

  it('hides the footer while a page loader is present and restores it afterwards', () => {
    const fixture = TestBed.createComponent(LoadingLayoutTestComponent);
    fixture.detectChanges();
    const footer = fixture.nativeElement.querySelector('app-footer') as HTMLElement;
    expect(getComputedStyle(footer).display).toBe('none');

    fixture.componentInstance.loading = false;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(getComputedStyle(footer).display).not.toBe('none');
  });

  it('includes every expanded menu link in the footer Quick links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const headerElement = fixture.debugElement.query(By.directive(HeaderComponent));
    const header: HeaderComponent = headerElement.componentInstance;
    header.categoriesOpen = true;
    header.jobTypesOpen = true;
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
      .toEqual(['Job types', 'Fresher & experienced jobs']);
    expect(footerGroups.map((group) => group.querySelectorAll('a').length)).toEqual([6, 3]);
    expect(compiled.querySelector('.footer-quick-links > a')?.textContent).toBe('All latest notifications');
    expect(compiled.querySelector('.footer-quick-links a[href="/jobcategories/recent-walk-ins"]')?.textContent).toBe('Recent Walk-ins');
  });
});
