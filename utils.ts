
// Server-side utility functions

export function toEasternTime(date: Date): string {
  return date.toLocaleString("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

export function formatDateForDatabase(date: Date): string {
  return date.toISOString();
}

export function parseAnswers(answers: string): Record<string, number> {
  try {
    return JSON.parse(answers);
  } catch {
    return {};
  }
}

export function parseScores(scores: string): Record<string, number> {
  try {
    return JSON.parse(scores);
  } catch {
    return {};
  }
}
