import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { onValue, ref, runTransaction } from 'firebase/database';
import { db } from '../../../config/firebase.config';
import { getJobLink, Job, normalizeJobRecord } from '../../models/job.model';
import { Subscription } from 'rxjs';
import { shareJobMessage } from '../../utils/job-share';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { youtubeEmbedUrl } from '../../utils/youtube';
import { CompanyImageComponent } from '../shared/company-image/company-image.component';
import { PageLoaderComponent } from '../shared/page-loader/page-loader.component';
import { formatWalkInDate } from '../../utils/walk-in-date';
import { getExpiringJobs, getRecentWalkIns } from '../../utils/job-sidebar';

@Component({
  selector: 'app-job-full-information',
  standalone: true,
  imports: [CommonModule, RouterModule, CompanyImageComponent, PageLoaderComponent],
  templateUrl: './job-full-information.html',
  styleUrls: ['./job-full-information.css', '../shared/job-sidebar.css', '../shared/post-count.css']
})
export class JobFullInformation implements OnInit, OnDestroy {
  job: Job | null = null;
  recentJobs: Job[] = [];
  sidebarJobs: Job[] = [];
  popularCompanies: string[] = [];
  loading = true;
  shareMessage = '';
  readonly jobLink = getJobLink;
  readonly formatWalkInDate = formatWalkInDate;
  private routeSubscription: Subscription | null = null;
  private stopJob: (() => void) | null = null;
  private stopRecentJobs: (() => void) | null = null;

  constructor(private route: ActivatedRoute, private router: Router, private cdr: ChangeDetectorRef, private sanitizer: DomSanitizer) {}

  private cachedYoutubeUrl = '';
  private cachedVideoUrl: SafeResourceUrl | null = null;
  videoWatchUrl = '';

  get videoUrl(): SafeResourceUrl | null {
    const value = this.job?.youtubeUrl || '';
    if (value !== this.cachedYoutubeUrl) {
      this.cachedYoutubeUrl = value;
      const embedUrl = youtubeEmbedUrl(value);
      this.cachedVideoUrl = embedUrl ? this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl) : null;
      this.videoWatchUrl = embedUrl ? `https://www.youtube.com/watch?v=${embedUrl.split('/').pop()}` : '';
    }
    return this.cachedVideoUrl;
  }

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe((params) => {
      const jobId = params.get('id');
      if (jobId) this.loadJob(jobId);
      else {
        this.job = null;
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
    this.stopJob?.();
    this.stopRecentJobs?.();
  }

  private loadJob(jobId: string): void {
    this.loading = true;
    this.job = null;
    this.recentJobs = [];
    this.sidebarJobs = [];
    this.popularCompanies = [];
    window.scrollTo({ top: 0, behavior: 'auto' });
    this.cdr.detectChanges();

    this.stopJob?.();
    this.stopRecentJobs?.();

    this.stopJob = onValue(ref(db, `jobs/${jobId}`), (snapshot) => {
      this.job = snapshot.exists() ? normalizeJobRecord(jobId, snapshot.val() as object) : null;
      this.loading = false;
      this.cdr.detectChanges();
    }, () => {
      this.job = null;
      this.loading = false;
      this.cdr.detectChanges();
    });

    this.stopRecentJobs = onValue(ref(db, 'jobs'), (snapshot) => {
      const data = snapshot.val() as Record<string, object> | null;
      this.sidebarJobs = data ? Object.entries(data).map(([id, item]) => normalizeJobRecord(id, item)) : [];
      this.sidebarJobs.sort((first, second) => this.time(second.createdDate) - this.time(first.createdDate));
      this.recentJobs = this.sidebarJobs.filter((job) => job.id !== jobId).slice(0, 20);
      const companies = [...new Set(this.recentJobs.map((job) => job.company?.trim()).filter((value): value is string => Boolean(value)))];
      for (let index = companies.length - 1; index > 0; index--) {
        const selected = Math.floor(Math.random() * (index + 1));
        [companies[index], companies[selected]] = [companies[selected], companies[index]];
      }
      this.popularCompanies = companies.slice(0, 10);
      this.cdr.detectChanges();
    }, () => {
      this.recentJobs = [];
      this.sidebarJobs = [];
      this.popularCompanies = [];
      this.cdr.detectChanges();
    });

    void runTransaction(ref(db, 'stats/jobClicks'), (count) => (count || 0) + 1);
  }

  get detailRows(): Array<[string, string]> {
    if (!this.job) return [];
    const rows: Array<[string, string]> = [];
    for (const line of this.plainText(this.job.fullInformationTableFormat || '').split('\n')) {
      const divider = line.indexOf(':');
      if (divider > 0) {
        const label = line.slice(0, divider).trim();
        const value = line.slice(divider + 1).trim();
        if (label && value) rows.push([label, value]);
      }
    }
    return rows;
  }

  get descriptionText(): string {
    return this.plainText(this.job?.description || '');
  }

  get hasFullJobInformation(): boolean {
    return this.hasRichTextContent(this.job?.fullJobInformation);
  }

  get displayedFullJobInformation(): string {
    return this.job?.fullJobInformation || '';
  }

  get recentOpenings(): Job[] {
    return this.recentJobs.slice(0, 10);
  }

  get recentWalkIns(): Job[] {
    return getRecentWalkIns(this.sidebarJobs);
  }

  get expiringJobs(): Array<{ job: Job; closingOn: string }> {
    return getExpiringJobs(this.sidebarJobs);
  }

  get readAlsoJob(): Job | undefined {
    const currentJob = this.job;
    if (!currentJob) return undefined;
    const currentTitle = currentJob.title.trim().toLowerCase();
    return this.recentJobs.find((job) =>
      job.id !== currentJob.id && job.title.trim().toLowerCase() !== currentTitle
    );
  }

  plainText(value: string): string {
    return (value || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div|h[1-6])>/gi, '\n').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').trim();
  }

  displayDate(value?: string): string {
    if (!value) return 'Recently posted';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  async shareJob(): Promise<void> {
    if (!this.job) return;
    this.shareMessage = '';
    const url = window.location.href;
    this.shareMessage = await shareJobMessage(this.job, url);
    this.cdr.markForCheck();
  }

  filterByCompany(company: string): void {
    void this.router.navigate(['/'], { queryParams: { q: company } });
  }

  private time(value?: string): number {
    const time = new Date(value || '').getTime();
    return Number.isNaN(time) ? 0 : time;
  }

  private hasRichTextContent(value?: string | null): boolean {
    const content = value || '';
    const text = content.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;|&#xA0;/gi, ' ').trim();
    return Boolean(text || /<img\b/i.test(content));
  }
}