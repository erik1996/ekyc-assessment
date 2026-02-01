/**
 * Date utilities
 */

/**
 * Format date input with automatic dashes (YYYY-MM-DD)
 * Only allows numeric input and automatically inserts dashes
 */
export function formatDateInput(text: string): string {
  // Remove all non-numeric characters
  const numbers = text.replace(/\D/g, '');

  // Limit to 8 digits (YYYYMMDD)
  const limited = numbers.slice(0, 8);

  // Add dashes at appropriate positions
  if (limited.length <= 4) {
    return limited;
  } else if (limited.length <= 6) {
    return `${limited.slice(0, 4)}-${limited.slice(4)}`;
  } else {
    return `${limited.slice(0, 4)}-${limited.slice(4, 6)}-${limited.slice(6)}`;
  }
}

/**
 * Validate date with month and day validation
 */
export function isValidDate(dateString: string): { valid: boolean; error?: string } {
  if (dateString?.length !== 10) {
    return { valid: false, error: 'Date must be in YYYY-MM-DD format' };
  }

  const parts = dateString.split('-');
  if (parts.length !== 3) {
    return { valid: false, error: 'Invalid date format' };
  }

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  // Validate year
  if (isNaN(year) || year < 1900 || year > new Date().getFullYear()) {
    return { valid: false, error: 'Please enter a valid year' };
  }

  // Validate month (01-12)
  if (isNaN(month) || month < 1 || month > 12) {
    return { valid: false, error: 'Month must be between 01 and 12' };
  }

  // Validate day based on month
  const daysInMonth = new Date(year, month, 0).getDate();
  if (isNaN(day) || day < 1 || day > daysInMonth) {
    return {
      valid: false,
      error: `Day must be between 01 and ${daysInMonth} for the selected month`,
    };
  }

  // Validate the complete date
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return { valid: false, error: 'Please enter a valid date' };
  }

  return { valid: true };
}
