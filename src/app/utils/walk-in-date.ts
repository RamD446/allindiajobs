export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validWalkInRange(start: string, end: string): boolean {
  return !end || (isIsoDate(start) && isIsoDate(end) && start <= end);
}

export function formatWalkInDate(start: string, end: string | undefined, singleDate: (value: string) => string): string {
  if (!end || end === start) return singleDate(start);
  if (!isIsoDate(start) || !isIsoDate(end)) return `${singleDate(start)} to ${singleDate(end)}`;
  const [startYear, startMonth, startDay] = start.split('-');
  const [endYear, endMonth, endDay] = end.split('-');
  const startLabel = startYear === endYear && startMonth === endMonth
    ? startDay
    : `${startDay}/${startMonth}/${startYear}`;
  return `${startLabel} to ${endDay}/${endMonth}/${endYear}`;
}
