/**
 * Get the "effective display date" based on the 6 PM cutoff rule.
 * - If current time is AFTER 6 PM → return tomorrow's date
 * - If current time is BEFORE 6 PM → return today's date
 * All dates in 'YYYY-MM-DD' format (Bangladesh local time: UTC+6)
 */
export const getEffectiveDate = () => {
  const now = new Date();
  // Convert to Bangladesh timezone (UTC+6)
  const bdOffset = 6 * 60; // minutes
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const bdMinutes = (utcMinutes + bdOffset) % (24 * 60);
  const bdHour = Math.floor(bdMinutes / 60);

  const bdDate = new Date(now.getTime() + bdOffset * 60 * 1000);

  // If after 6 PM (18:00), show tomorrow's date
  if (bdHour >= 18) {
    bdDate.setUTCDate(bdDate.getUTCDate() + 1);
  }

  return formatDate(bdDate);
};

/**
 * Format a Date object to 'YYYY-MM-DD' string (UTC-based)
 */
export const formatDate = (date) => {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Get today's date string in BD timezone (UTC+6)
 */
export const getTodayBD = () => {
  const now = new Date();
  const bdOffset = 6 * 60 * 60 * 1000; // 6 hours in ms
  const bdDate = new Date(now.getTime() + bdOffset);
  return formatDate(bdDate);
};

/**
 * Get tomorrow's date string in BD timezone (UTC+6)
 */
export const getTomorrowBD = () => {
  const now = new Date();
  const bdOffset = 6 * 60 * 60 * 1000;
  const bdDate = new Date(now.getTime() + bdOffset);
  bdDate.setUTCDate(bdDate.getUTCDate() + 1);
  return formatDate(bdDate);
};
