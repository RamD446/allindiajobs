import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { HomeComponent } from '../../home/home.component';
import { JobFullInformation } from '../../job-full-information/job-full-information';
import { CareerLinksComponent } from '../../career-links/career-links.component';
import { LoginComponent } from '../../login/login.component';

describe('Free Job Information card loading', () => {
  beforeEach(async () => {
    vi.spyOn(HomeComponent.prototype, 'ngOnInit').mockImplementation(() => {});
    vi.spyOn(JobFullInformation.prototype, 'ngOnInit').mockImplementation(() => {});
    vi.spyOn(CareerLinksComponent.prototype, 'ngOnInit').mockImplementation(() => {});
    vi.spyOn(LoginComponent.prototype, 'ngOnInit').mockImplementation(() => {});
    await TestBed.configureTestingModule({
      imports: [HomeComponent, JobFullInformation, CareerLinksComponent, LoginComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  afterEach(() => vi.restoreAllMocks());

  function update<T>(fixture: ComponentFixture<T>): HTMLElement {
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the home card only after loading ends', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    expect(update(fixture).querySelector('.about-free-job-card')).toBeNull();
    fixture.componentInstance.loading = false;
    const card = update(fixture).querySelector('.about-free-job-card');
    expect(card?.querySelector('h2')?.textContent).toBe('What is Free Job Information?');
    expect(card?.textContent).toContain('FreeJobAlert');
  });

  it('hides the job card again when another job starts loading', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    expect(update(fixture).querySelector('.about-free-job-card')).toBeNull();
    fixture.componentInstance.loading = false;
    expect(update(fixture).querySelector('.about-free-job-card')).not.toBeNull();
    fixture.componentInstance.loading = true;
    expect(update(fixture).querySelector('.about-free-job-card')).toBeNull();
  });

  it('shows the career card after loading ends, including on error', () => {
    const fixture = TestBed.createComponent(CareerLinksComponent);
    expect(update(fixture).querySelector('.about-free-job-card')).toBeNull();
    fixture.componentInstance.error = 'Career links are unavailable';
    fixture.componentInstance.loading = false;
    expect(update(fixture).querySelector('.about-free-job-card')).not.toBeNull();
  });

  it('waits for sign-in status and signed-in jobs before showing the login card', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    expect(update(fixture).querySelector('.about-free-job-card')).toBeNull();
    fixture.componentInstance.authLoading = false;
    expect(update(fixture).querySelector('.about-free-job-card')).not.toBeNull();
    fixture.componentInstance.user = { email: 'test@example.test' } as NonNullable<LoginComponent['user']>;
    fixture.componentInstance.isLoading = true;
    expect(update(fixture).querySelector('.about-free-job-card')).toBeNull();
    fixture.componentInstance.isLoading = false;
    expect(update(fixture).querySelector('.about-free-job-card')).not.toBeNull();
    fixture.componentInstance.user = null;
    fixture.componentInstance.isLoading = true;
    expect(update(fixture).querySelector('.about-free-job-card')).not.toBeNull();
  });
});
