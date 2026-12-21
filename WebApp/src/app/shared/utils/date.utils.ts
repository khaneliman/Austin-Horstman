/**
 * Utility functions for date formatting and manipulation
 */

/** Format a calendar date without shifting it to the viewer's time zone.
 * @throws RangeError for malformed or nonexistent YYYY-MM-DD dates.
 */
export function formatIsoDate(dateString: string, style: 'long' | 'short' = 'long'): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    throw new RangeError(`Invalid ISO calendar date: ${dateString}`);
  }

  const date = new Date(`${dateString}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateString) {
    throw new RangeError(`Invalid ISO calendar date: ${dateString}`);
  }

  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: style === 'long' ? 'numeric' : undefined,
    month: style,
    day: 'numeric',
  });
}

// A bare ISO month parses at UTC midnight, which is the previous day west of UTC.
export function parseEmploymentDate(value: string): Date {
  const [year, month, day = '1'] = value.split('-');
  return new Date(Number(year), Number(month) - 1, Number(day));
}

export function formatEmploymentMonth(value: string): string {
  return parseEmploymentDate(value).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
}

/**
 * Format a date range from start/end date strings
 * @param dateStart Start date in 'YYYY-MM' or 'YYYY-MM-DD' format
 * @param dateEnd End date in 'YYYY-MM' or 'YYYY-MM-DD' format, undefined means current
 * @returns Formatted date range string (e.g., "Jan 2021 - Current" or "May 2015 - Oct 2017")
 */
export function formatDateRange(dateStart: string, dateEnd?: string): string {
  const formatDate = (date: string) =>
    parseEmploymentDate(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });

  const startFormatted = formatDate(dateStart);
  const endFormatted = dateEnd ? formatDate(dateEnd) : 'Current';

  return `${startFormatted} - ${endFormatted}`;
}

function monthsBetweenDates(dateStart: string, dateEnd?: string): number {
  const start = parseEmploymentDate(dateStart);
  const end = dateEnd ? parseEmploymentDate(dateEnd) : new Date();
  return (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
}

export function formatEmploymentDuration(dateStart: string, dateEnd?: string): string {
  const totalMonths = monthsBetweenDates(dateStart, dateEnd);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years) parts.push(`${years} year${years === 1 ? '' : 's'}`);
  if (months || !years) parts.push(`${months} month${months === 1 ? '' : 's'}`);
  return parts.join(' ');
}

/**
 * Calculate years of experience between two dates
 * @param dateStart Start date in 'YYYY-MM' or 'YYYY-MM-DD' format
 * @param dateEnd End date in 'YYYY-MM' or 'YYYY-MM-DD' format, undefined means current date
 * @returns Formatted years string (e.g., "2.5" or "5+")
 */
export function calculateYearsBetweenDates(dateStart: string, dateEnd?: string): string {
  const years = monthsBetweenDates(dateStart, dateEnd) / 12;
  const roundedYears = Math.round(years * 10) / 10;
  return dateEnd ? roundedYears.toString() : `${roundedYears}+`;
}
