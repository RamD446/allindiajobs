import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { JobFullInformation } from './job-full-information';
import { Job } from '../../models/job.model';

const listeners = vi.hoisted(() => new Map<string, (snapshot: { val: () => unknown; exists: () => boolean }) => void>());

vi.mock('firebase/database', () => ({
  getDatabase: () => ({}),
  ref: (_db: unknown, path: string) => ({ path }),
  onValue: (reference: { path: string }, callback: (snapshot: { val: () => unknown; exists: () => boolean }) => void) => {
    listeners.set(reference.path, callback);
    return () => listeners.delete(reference.path);
  },
  runTransaction: async () => ({})
}));

describe('Job detail video', () => {
  beforeEach(async () => {
    listeners.clear();
    vi.spyOn(JobFullInformation.prototype, 'ngOnInit').mockImplementation(() => {});
    await TestBed.configureTestingModule({
      imports: [JobFullInformation], providers: [provideRouter([])]
    }).compileComponents();
  });

  afterEach(() => vi.restoreAllMocks());

  it('shows up to 10 randomly selected unique recent companies without reshuffling on render', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(Math, 'random').mockReturnValue(0);
    component['loadJob']('current');
    component.job = { id: 'current', title: 'Current', company: 'Bank', description: '', createdDate: '' };
    component.loading = false;
    const records: Record<string, object> = {};
    for (let index = 0; index < 15; index++) {
      records[`job-${index}`] = { title: `Job ${index}`, company: `Company ${index}`, description: '', createdDate: '' };
    }
    listeners.get('jobs')!({ val: () => records, exists: () => true });
    fixture.detectChanges();
    const selected = [...component.popularCompanies];
    expect(selected).toHaveLength(10);
    expect(new Set(selected).size).toBe(10);
    expect(selected[0]).toBe('Company 1');
    expect(fixture.nativeElement.querySelectorAll('.company-chip')).toHaveLength(10);
    fixture.detectChanges();
    expect(component.popularCompanies).toEqual(selected);

    listeners.get('jobs')!({ val: () => ({ a: records['job-0'], b: records['job-0'], c: records['job-1'] }), exists: () => true });
    expect(component.popularCompanies).toHaveLength(2);
  });

  it('shows creation date and author with icons above the share actions', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'job', title: 'Analyst', company: 'Bank', description: '', createdDate: '2026-12-06',
      createdBy: 'FreeJobUpdates - Team', walkInDate: '2026-12-10', totalPosts: 5
    };
    fixture.detectChanges();
    const heading: HTMLElement = fixture.nativeElement.querySelector('.detail-heading');
    const company = heading.querySelector('.detail-company-line');
    const facts = heading.querySelector('.detail-facts');
    expect(company?.textContent).toContain('Bank');
    expect(company?.textContent).toContain('Walk-in date:');
    expect(company?.textContent).toContain('5 jobs');
    expect(company?.querySelector('.post-count .bi-fire')?.getAttribute('aria-hidden')).toBe('true');
    expect(facts?.nextElementSibling?.classList.contains('detail-heading-actions')).toBe(true);
    expect(facts?.querySelector('.bi-calendar3[aria-hidden="true"]')).not.toBeNull();
    expect(facts?.querySelector('.visually-hidden')?.textContent).toBe('Created date:');
    expect(facts?.textContent).toContain('6 December 2026');
    expect(facts?.querySelector('.bi-person[aria-hidden="true"]')).not.toBeNull();
    expect(facts?.querySelectorAll('.visually-hidden')[1]?.textContent).toBe('Created by:');
    expect(facts?.textContent).toContain('FreeJobUpdates - Team');
    expect(heading.textContent).not.toContain('Posted:');
    component.job.createdBy = '';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(heading.querySelector('.detail-facts .bi-person')).toBeNull();
  });

  it('shows active walk-ins and upcoming deadlines from all jobs in separate sidebar cards', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    component['loadJob']('current');
    component.job = { id: 'current', title: 'Current', company: 'Bank', description: '', createdDate: '' };
    component.loading = false;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const records: Record<string, object> = {};
    for (let index = 0; index < 25; index++) {
      records[`new-${index}`] = { title: `New ${index}`, company: 'Bank', description: '', createdDate: '2099-01-01' };
    }
    records['walk-in'] = { title: 'Walk-in', company: 'Bank', description: '', createdDate: '2020-01-01', jobType: 'Recent Walk-ins', walkInDate: today };
    records['inactive'] = { title: 'Inactive', company: 'Bank', description: '', createdDate: '2020-01-01', jobType: 'Recent Walk-ins', walkInDate: today, status: 'Inactive' };
    listeners.get('jobs')!({ val: () => records, exists: () => true });
    fixture.detectChanges();

    const sidebar = fixture.nativeElement.querySelector('.detail-sidebar') as HTMLElement;
    const walkIns = sidebar.querySelector('#walk-ins');
    const expiring = sidebar.querySelector('#expiring-jobs');
    expect(sidebar.firstElementChild).toBe(expiring);
    expect(expiring?.nextElementSibling?.classList.contains('related-sidebar')).toBe(true);
    expect(walkIns?.previousElementSibling?.classList.contains('related-sidebar')).toBe(true);
    expect(walkIns?.querySelectorAll('.sidebar-job')).toHaveLength(1);
    expect(walkIns?.querySelector('.sidebar-job')?.getAttribute('href')).toBe('/job/walk-in/walk-in');
    expect(walkIns?.querySelector('footer a')?.getAttribute('href')).toBe('/jobcategories/recent-walk-ins');
    expect(expiring?.querySelectorAll('.sidebar-job')).toHaveLength(1);
    expect(expiring?.querySelector('.closing-date')?.textContent).toContain('Closes:');
    expect(sidebar.textContent).not.toContain('Inactive');
    component.sidebarJobs = [];
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(sidebar.querySelector('#walk-ins')).toBeNull();
    expect(expiring?.nextElementSibling?.classList.contains('related-sidebar')).toBe(true);
  });

  it('shows a walk-in date range and retains single-date display', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    fixture.componentInstance.loading = false;
    fixture.componentInstance.job = {
      id: 'walk-in', title: 'Role', company: 'Bank', description: '', createdDate: '',
      walkInDate: '2026-06-12', walkInEndDate: '2026-07-13'
    };
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.detail-walkin-date')?.textContent).toContain('12/06/2026 to 13/07/2026');
    fixture.componentInstance.job.walkInEndDate = '';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.detail-walkin-date')?.textContent).toContain('12 June 2026');
  });

  it('binds the company image and falls back to the selected icon or globe', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    fixture.componentInstance.loading = false;
    fixture.componentInstance.job = {
      id: 'job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
      companyImage: 'https://example.test/logo.png', jobIcon: 'bi-bank'
    };
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('.detail-heading .company-badge') as HTMLElement;
    expect(badge.querySelector('img')?.getAttribute('src')).toBe('https://example.test/logo.png');
    fixture.componentInstance.job.companyImage = '';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(badge.querySelector('.bi-bank')).not.toBeNull();
    fixture.componentInstance.job.jobIcon = '';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(badge.querySelector('.bi-globe')).not.toBeNull();
  });

  it.each([null, '', '   ', '<p></p>', '<p><br></p>'])(
    'hides the opportunity section when the description is empty (%s)',
    (description) => {
      const fixture = TestBed.createComponent(JobFullInformation);
      const component = fixture.componentInstance;
      component.loading = false;
      component.job = {
        id: 'empty-description-job', title: 'Analyst', company: 'Bank', description, createdDate: ''
      };
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).not.toContain('THE OPPORTUNITY');
      expect(fixture.nativeElement.querySelector('.detail-main > .detail-section')).toBeNull();
    }
  );

  it('shows the opportunity section when a description has content', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'described-job', title: 'Analyst', company: 'Bank', description: '<p>Role details</p>', createdDate: ''
    };
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('THE OPPORTUNITY');
    expect(fixture.nativeElement.querySelector('.detail-main > .detail-section .rich-text')?.textContent).toBe('Role details');
  });

  it('shows job information without the glance label', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    fixture.componentInstance.loading = false;
    fixture.componentInstance.job = {
      id: 'job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
      fullInformationTableFormat: 'Location: Hyderabad'
    };
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('table[aria-label="Job information"]')?.textContent).toContain('Hyderabad');
    expect(element.textContent).not.toContain('JOB GLANCE');
  });

  it('omits comments and recent-opening Apply links', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'current', title: 'Current job', company: 'Bank', description: '', createdDate: ''
    };
    component.recentJobs = [{
      id: 'recent', title: 'Recent opening', company: 'Bank', description: '', createdDate: '',
      otherLink: 'https://bank.test/apply'
    }];
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.comments-section')).toBeNull();
    expect(element.textContent).not.toContain('JOIN THE CONVERSATION');
    expect(element.textContent).not.toContain('KEEP EXPLORING');
    expect(element.querySelector('.related-sidebar h2')?.textContent).toBe('Recent openings');
    expect(element.querySelector('.related-job-link')?.textContent).toContain('Recent opening');
    expect(element.querySelector('.related-sidebar > .related-sidebar-body .related-job-link')?.getAttribute('href')).toBe('/job/recent/recent-opening');
    expect(element.querySelector('.related-sidebar > footer .all-jobs-link')?.getAttribute('href')).toBe('/');
    expect(element.querySelector('.related-apply-link')).toBeNull();
  });

  it('links to the latest other job above the full information when available', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'current', title: 'Current job', company: 'Bank', description: '', createdDate: '',
      fullJobInformation: 'More details'
    };
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.notification-heading')).toBeNull();

    component.recentJobs = [
      { id: 'current', title: 'Current job', company: 'Bank', description: '', createdDate: '' },
      { id: 'duplicate', title: '  CURRENT JOB  ', company: 'Bank', description: '', createdDate: '' },
      { id: 'latest', title: 'Latest opening', company: 'Bank', description: '', createdDate: '' },
      { id: 'older', title: 'Older opening', company: 'Bank', description: '', createdDate: '' }
    ];
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const heading = element.querySelector('.notification-heading');
    expect(heading?.querySelector('.read-also-label')?.textContent?.trim()).toBe('READ ALSO');
    expect(heading?.querySelector('.read-also-title')?.textContent?.trim()).toBe('Latest opening');
    expect(heading?.querySelector('a')?.getAttribute('href')).toBe('/job/latest/latest-opening');
    expect(heading?.nextElementSibling?.querySelector('.eyebrow')?.textContent).toBe('MORE INFORMATION:');
    component.job.fullJobInformation = '';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(element.querySelector('.notification-heading .read-also-title')?.textContent).toBe('Latest opening');
    component.recentJobs = component.recentJobs.slice(0, 2);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(element.querySelector('.notification-heading')).toBeNull();
  });

  it('renders formatted full job information', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'formatted-job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
      fullJobInformation: '<p>Read the <strong>full notification</strong>.</p>'
    };
    fixture.detectChanges();

    const notification = [...fixture.nativeElement.querySelectorAll('.detail-section')]
      .find((section: Element) => section.querySelector('.eyebrow')?.textContent?.includes('MORE INFORMATION'))
      ?.querySelector('.rich-text');
    expect(notification.querySelector('strong')?.textContent).toBe('full notification');
  });

  it('does not display legacy Telugu full notification content', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'translated-job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
      teluguJobFullInformation: '<p>తెలుగు ఉద్యోగ వివరాలు</p>'
    } as Job;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.language-toggle-button')).toBeNull();
    expect(fixture.nativeElement.querySelector('.full-job-information')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('తెలుగు ఉద్యోగ వివరాలు');
  });

  it('renders all three important links below the full information', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'links-job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
      fullJobInformation: 'More details',
      companyOfficialUrl: 'https://bank.test/careers',
      otherLink: 'https://bank.test/apply',
      applyPdfLink: 'https://bank.test/notice.pdf'
    };
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const moreInformation = [...element.querySelectorAll('.detail-section')]
      .find((section) => section.textContent?.includes('MORE INFORMATION'));
    const linksSection = element.querySelector('.important-links-section');
    expect(moreInformation?.nextElementSibling).toBe(linksSection);
    const table = element.querySelector('.important-links-table');
    expect(table?.querySelector('thead tr:first-child th')?.textContent?.trim()).toBe('IMPORTANT LINKS');
    expect(table?.querySelectorAll('thead tr').length).toBe(1);
    expect([...table!.querySelectorAll('tbody th')].map((cell) => cell.textContent?.trim()))
      .toEqual(['Official URL', 'Apply URL', 'PDF URL']);
    expect([...table!.querySelectorAll('tbody a')].map((link) => link.getAttribute('href')))
      .toEqual(['https://bank.test/careers', 'https://bank.test/apply', 'https://bank.test/notice.pdf']);
  });

  it('renders the saved video and removes the player when no video is set', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
      youtubeUrl: 'https://www.youtube.com/watch?v=8Tr_JiktpBk&list=playlist&index=2'
    };
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('iframe')?.getAttribute('src'))
      .toBe('https://www.youtube-nocookie.com/embed/8Tr_JiktpBk');
    expect(element.querySelector('.video-help a')?.getAttribute('href'))
      .toBe('https://www.youtube.com/watch?v=8Tr_JiktpBk');
    component.job.youtubeUrl = '';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(element.querySelector('iframe')).toBeNull();
    expect(element.querySelector('.video-help a')).toBeNull();
    component.job.youtubeUrl = 'https://example.test/video';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(element.querySelector('iframe')).toBeNull();
    expect(element.textContent).toContain("This job's video link is invalid.");
  });
});
