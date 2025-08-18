// Client-side utility functions that don't depend on server-only libraries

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

export function clearAnswers(assessmentSlug: string): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(`assessment_${assessmentSlug}`);
}

export function ensureSession(): string {
  if (typeof window === "undefined") return "";

  try {
    let sessionId = sessionStorage.getItem("session_id");
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem("session_id", sessionId);
    }
    return sessionId;
  } catch (error) {
    console.error('Session storage error:', error);
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export function getSession(assessmentSlug: string): any {
  if (typeof window === "undefined") return null;

  try {
    const data = localStorage.getItem(`assessment_${assessmentSlug}`);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting session data:', error);
    return null;
  }
}

export function setSession(assessmentSlug: string, data: any): void {
  if (typeof window === "undefined") return;

  try {
    if (data === null) {
      localStorage.removeItem(`assessment_${assessmentSlug}`);
    } else {
      localStorage.setItem(`assessment_${assessmentSlug}`, JSON.stringify(data));
    }
  } catch (error) {
    console.error('Error setting session data:', error);
  }
}

export async function saveAssessmentToDatabase(sessionId: string, slug: string, answers: any, results: any): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    const response = await fetch('/api/assessments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId,
        slug,
        answers,
        results,
        timestamp: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to save: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Database save failed:', error);
    throw error;
  }
}

export function formatDate(date: Date): string {
  return toEasternTime(date);
}

export function getCurrentEasternTime(): string {
  try {
    const now = new Date();
    const easternTime = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(now);

    return easternTime;
  } catch (error) {
    console.error('Error formatting date:', error);
    return new Date().toISOString();
  }
}

export function saveAnswers(assessmentSlug: string, answers: Answers): void {
  if (typeof window === "undefined") return;
  if (!assessmentSlug || !answers) return;

  try {
    localStorage.setItem(`assessment_${assessmentSlug}`, JSON.stringify(answers));
  } catch (error) {
    console.warn('Failed to save answers to localStorage:', error);
  }
}

export function loadAnswers(assessmentSlug: string): Answers {
  if (typeof window === "undefined") return {};
  if (!assessmentSlug) return {};

  try {
    const saved = localStorage.getItem(`assessment_${assessmentSlug}`);
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.warn('Failed to load answers from localStorage:', error);
    return {};
  }
}