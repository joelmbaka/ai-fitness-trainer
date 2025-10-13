/**
 * Utility functions for date formatting and day name generation
 */

/**
 * Parse a YYYY-MM-DD string as a local Date (no timezone shift)
 */
function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const dt = new Date(y, mo - 1, d);
    return isNaN(dt.getTime()) ? null : dt;
  }
  const dt = new Date(dateStr);
  return isNaN(dt.getTime()) ? null : dt;
}

/**
 * Convert a date string (YYYY-MM-DD) to a human-readable day name
 * @param dateStr - Date string in YYYY-MM-DD format
 * @param workoutType - Type of workout (strength, cardio, flexibility, rest)
 * @param dayNumber - Day number in the plan
 * @returns Human-readable day name
 */
export function generateDayName(dateStr?: string, workoutType?: string, dayNumber?: number): string {
  // If date is provided, return its weekday name (parsed in local time)
  if (dateStr) {
    const localDate = parseLocalDate(dateStr);
    if (localDate) {
      return localDate.toLocaleDateString('en-US', { weekday: 'long' });
    }
  }

  // Fallback: generate a semantic name based on workout type/day
  if (!workoutType || typeof dayNumber !== 'number') {
    return 'Workout Day';
  }
  const workoutTypeNames: Record<string, string[]> = {
    strength: [
      'Upper Body Strength',
      'Lower Body Power',
      'Full Body Strength',
      'Push Day',
      'Pull Day',
      'Leg Day',
      'Core & Strength'
    ],
    cardio: [
      'Cardio Blast',
      'Endurance Training',
      'HIIT Session',
      'Fat Burn Cardio',
      'Interval Training',
      'Cardio Power',
      'Heart Rate Training'
    ],
    flexibility: [
      'Flexibility & Mobility',
      'Yoga Flow',
      'Stretch & Restore',
      'Mobility Session',
      'Recovery Stretch',
      'Flexibility Training',
      'Active Recovery'
    ],
    rest: [
      'Rest Day',
      'Active Recovery',
      'Rest & Restore',
      'Recovery Day'
    ]
  };

  // Get appropriate names for the workout type
  const typeNames = workoutTypeNames[workoutType.toLowerCase()] || ['Workout Day'];
  
  // Use day number to select a consistent name (modulo to cycle through options)
  const nameIndex = (dayNumber - 1) % typeNames.length;
  const baseName = typeNames[nameIndex];
  
  // For rest days, just return the name
  if (workoutType.toLowerCase() === 'rest') {
    return baseName;
  }
  
  // For workout days, optionally include day of week for context
  return baseName;
}

/**
 * Format date for display
 * @param dateStr - Date string in YYYY-MM-DD format
 * @returns Formatted date string
 */
export function formatDateForDisplay(dateStr?: string): string {
  const date = parseLocalDate(dateStr);
  if (!date) return '';
  return date.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });
}

// Default export to satisfy Expo Router when this file is in the app/ directory.
// This is a no-op component and will not render anything or be navigated to.
export default function RoutePlaceholder() {
  return null;
}

/**
 * Check if a date is today
 * @param dateStr - Date string in YYYY-MM-DD format
 * @returns True if the date is today
 */
export function isToday(dateStr?: string): boolean {
  const date = parseLocalDate(dateStr);
  if (!date) return false;
  const today = new Date();
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

/**
 * Get the day of week name for a date
 * @param dateStr - Date string in YYYY-MM-DD format
 * @returns Day of week name (e.g., 'Monday', 'Tuesday')
 */
export function getDayOfWeek(dateStr?: string): string {
  const date = parseLocalDate(dateStr);
  return date ? date.toLocaleDateString('en-US', { weekday: 'long' }) : '';
}
