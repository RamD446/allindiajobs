import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { getJobLink, Job } from '../../../models/job.model';
import { getExpiringJobs, getRecentWalkIns } from '../../../utils/job-sidebar';

@Component({
  selector: 'app-job-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './job-sidebar.component.html',
  styleUrls: ['../job-sidebar.css', './job-sidebar.component.css']
})
export class JobSidebarComponent {
  @Input() jobs: Job[] = [];
  @Input() query = '';
  readonly jobLink = getJobLink;

  get expiringJobs(): Array<{ job: Job; closingOn: string }> {
    return getExpiringJobs(this.jobs);
  }

  get recentWalkIns(): Job[] {
    return getRecentWalkIns(this.jobs);
  }

  get recentGovernmentJobs(): Job[] {
    return this.jobs.filter((job) => job.status !== 'Inactive' && job.jobType === 'Current Openings').slice(0, 10);
  }

  postedDate(value?: string): string {
    if (!value) return 'Recently posted';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Recently posted' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  scrollToTop(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
