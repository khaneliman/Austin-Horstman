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

/**
 * Calculate years of experience between two dates
 * @param dateStart Start date in 'YYYY-MM' or 'YYYY-MM-DD' format
 * @param dateEnd End date in 'YYYY-MM' or 'YYYY-MM-DD' format, undefined means current date
 * @returns Formatted years string (e.g., "2.5" or "5+")
 */
export function calculateYearsBetweenDates(dateStart: string, dateEnd?: string): string {
  const startDate = parseEmploymentDate(dateStart);
  const endDate = dateEnd ? parseEmploymentDate(dateEnd) : new Date();

  // Calculate difference in months
  const monthsDiff =
    (endDate.getFullYear() - startDate.getFullYear()) * 12 + (endDate.getMonth() - startDate.getMonth());

  // Convert to years with one decimal place
  const years = monthsDiff / 12;

  // Round to one decimal place
  const roundedYears = Math.round(years * 10) / 10;

  // For current positions (no end date), add a "+" suffix
  if (!dateEnd) {
    return `${roundedYears}+`;
  }

  return roundedYears.toString();
}
