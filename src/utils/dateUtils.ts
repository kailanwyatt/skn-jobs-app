/**
 * Date Utility Functions
 * Safe date formatting that handles invalid dates gracefully
 */

/**
 * Format a date string safely, returning null if invalid
 * @param dateString - The date string to format
 * @returns Formatted date string or null if invalid
 */
export const formatDateSafely = (dateString: string | null | undefined): string | null => {
  if (!dateString) return null;
  
  // Check if the string itself is "Invalid Date" or "invalid"
  const lowerDateString = String(dateString).toLowerCase().trim();
  if (lowerDateString === 'invalid date' || lowerDateString === 'invalid' || lowerDateString === '') {
    return null;
  }
  
  try {
    const date = new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return null;
    }
    
    const formattedDate = date.toLocaleDateString();
    // Double-check the formatted string doesn't contain "Invalid"
    if (formattedDate.toLowerCase().includes('invalid')) {
      return null;
    }
    
    return formattedDate;
  } catch (error) {
    return null;
  }
};

/**
 * Format a date string with a fallback text
 * @param dateString - The date string to format
 * @param fallback - Text to show if date is invalid (default: "N/A")
 * @returns Formatted date string or fallback
 */
export const formatDateWithFallback = (
  dateString: string | null | undefined,
  fallback: string = 'N/A'
): string => {
  const formatted = formatDateSafely(dateString);
  return formatted || fallback;
};

/**
 * Format a date string for "Joined" text
 * @param dateString - The date string to format
 * @returns "Joined [date]" or "Member" if invalid
 */
export const formatJoinedDate = (dateString: string | null | undefined): string => {
  const formatted = formatDateSafely(dateString);
  return formatted ? `Joined ${formatted}` : 'Member';
};

/**
 * Format a date string for "Created" text
 * @param dateString - The date string to format
 * @returns "Created [date]" or "Unknown" if invalid
 */
export const formatCreatedDate = (dateString: string | null | undefined): string => {
  const formatted = formatDateSafely(dateString);
  return formatted ? `Created ${formatted}` : 'Unknown';
};

/**
 * Format a time string safely
 * @param timestamp - The timestamp to format
 * @returns Formatted time string or null if invalid
 */
export const formatTimeSafely = (timestamp: string | number | null | undefined): string | null => {
  if (!timestamp) return null;
  
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) {
      return null;
    }
    
    const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (formattedTime.toLowerCase().includes('invalid')) {
      return null;
    }
    
    return formattedTime;
  } catch (error) {
    return null;
  }
};

/**
 * Format a date string for relative time (e.g., "2 days ago")
 * @param dateString - The date string to format
 * @returns Relative time string or fallback
 */
export const formatRelativeTime = (dateString: string | null | undefined): string => {
  const formatted = formatDateSafely(dateString);
  if (!formatted) return 'Unknown';
  
  try {
    const date = new Date(dateString!);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInWeeks = Math.floor(diffInDays / 7);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);
    
    if (diffInYears > 0) {
      return `${diffInYears} ${diffInYears === 1 ? 'year' : 'years'} ago`;
    } else if (diffInMonths > 0) {
      return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
    } else if (diffInWeeks > 0) {
      return `${diffInWeeks} ${diffInWeeks === 1 ? 'week' : 'weeks'} ago`;
    } else if (diffInDays > 0) {
      return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    } else if (diffInHours > 0) {
      return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    } else if (diffInMinutes > 0) {
      return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
    } else {
      return 'Just now';
    }
  } catch (error) {
    return formatted;
  }
};

