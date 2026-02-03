/**
 * Format a date string (YYYY-MM-DD) to a readable format
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format a date to short format (Mon, Jan 1)
 */
export function formatDateShort(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get today's date as YYYY-MM-DD
 */
export function getTodayString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

/**
 * Get the start of the week (Sunday) for a given date
 */
export function getWeekStart(dateString: string): Date {
  const date = new Date(dateString + 'T00:00:00');
  const day = date.getDay();
  const diff = date.getDate() - day;
  return new Date(date.setDate(diff));
}

/**
 * Get an array of dates for the week containing the given date
 */
export function getWeekDays(dateString: string): string[] {
  const weekStart = getWeekStart(dateString);
  const days: string[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    days.push(date.toISOString().split('T')[0]);
  }

  return days;
}

/**
 * Check if two date strings represent the same day
 */
export function isSameDay(date1: string, date2: string): boolean {
  return date1 === date2;
}

/**
 * Check if a date is today
 */
export function isToday(dateString: string): boolean {
  return dateString === getTodayString();
}

/**
 * Check if a date is in the past
 */
export function isPastDate(dateString: string): boolean {
  return dateString < getTodayString();
}

/**
 * Check if a date is in the future
 */
export function isFutureDate(dateString: string): boolean {
  return dateString > getTodayString();
}

/**
 * Add days to a date string
 */
export function addDays(dateString: string, days: number): string {
  const date = new Date(dateString + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

/**
 * Get day name from date string
 */
export function getDayName(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Get day number from date string
 */
export function getDayNumber(dateString: string): number {
  const date = new Date(dateString + 'T00:00:00');
  return date.getDate();
}
