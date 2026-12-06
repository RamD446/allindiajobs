import { Job } from '../models/job.model';
import { isIsoDate } from './walk-in-date';

export function getRecentWalkIns(jobs: Job[]): Job[] {
  return jobs.filter((job) => job.status !== 'Inactive' && job.jobType === 'Recent Walk-ins').slice(0, 10);
}

export function getExpiringJobs(jobs: Job[]): Array<{ job: Job; closingOn: string }> {
  const now = new Date();
  const dateKey = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const today = dateKey(now);
  const nextWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
  const end = dateKey(nextWeek);
  return jobs
    .filter((job) => job.status !== 'Inactive')
    .map((job) => ({ job, closingOn: job.walkInEndDate || job.walkInDate || job.lastDateToApply || '' }))
    .filter(({ closingOn }) => isIsoDate(closingOn) && closingOn >= today && closingOn < end)
    .sort((first, second) => first.closingOn.localeCompare(second.closingOn))
    .slice(0, 10);
}
