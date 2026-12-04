import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { JobFullInformation } from './job-full-information';

describe('Job detail video', () => {
  beforeEach(async () => {
    vi.spyOn(JobFullInformation.prototype, 'ngOnInit').mockImplementation(() => {});
    await TestBed.configureTestingModule({
      imports: [JobFullInformation], providers: [provideRouter([])]
    }).compileComponents();
  });

  afterEach(() => vi.restoreAllMocks());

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

  it('toggles full job information between English and Telugu when Telugu content exists', () => {
    const fixture = TestBed.createComponent(JobFullInformation);
    const component = fixture.componentInstance;
    component.loading = false;
    component.job = {
      id: 'translated-job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
      fullJobInformation: '<p>English details</p>',
      teluguJobFullInformation: '<p>తెలుగు ఉద్యోగ వివరాలు</p>'
    };
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const toggle = element.querySelector<HTMLButtonElement>('.language-toggle-button')!;
    const information = element.querySelector<HTMLElement>('.full-job-information')!;
    expect(toggle.textContent).toContain('View in Telugu');
    expect(information.textContent).toBe('English details');

    toggle.click();
    fixture.detectChanges();
    expect(toggle.textContent).toContain('View in English');
    expect(information.textContent).toBe('తెలుగు ఉద్యోగ వివరాలు');

    toggle.click();
    fixture.detectChanges();
    expect(information.textContent).toBe('English details');
  });

  it.each([null, '', '   ', '<p></p>', '<p><br></p>'])(
    'hides the Telugu toggle when Telugu full information is empty (%s)',
    (teluguJobFullInformation) => {
      const fixture = TestBed.createComponent(JobFullInformation);
      const component = fixture.componentInstance;
      component.loading = false;
      component.job = {
        id: 'english-only-job', title: 'Analyst', company: 'Bank', description: '', createdDate: '',
        fullJobInformation: '<p>English details</p>',
        teluguJobFullInformation
      };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.language-toggle-button')).toBeNull();
      expect(fixture.nativeElement.querySelector('.full-job-information')?.textContent).toBe('English details');
    }
  );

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
