
// Utility function to convert any date to Eastern Time
export function toEasternTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short'
  }).format(date);
}

// Get current time in Eastern timezone
export function getEasternTime(): Date {
  return new Date();
}
