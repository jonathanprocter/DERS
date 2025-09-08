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

export function ensureSession(): string {
  if (typeof window === "undefined") {
    throw new Error("ensureSession can only be called on the client side");
  }

  let sessionId = sessionStorage.getItem("session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("session_id", sessionId);
  }
  return sessionId;
}

export function formatDate(date: Date): string {
  return toEasternTime(date);
}

export function getCurrentEasternTime(): string {
  return toEasternTime(new Date());
}

export function generateSessionId(): string {
  return crypto.randomUUID();
}

export function getStoredAnswers(assessmentSlug: string): Record<string, number> | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem(`assessment_${assessmentSlug}`);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

export function saveAnswers(assessmentSlug: string, answers: Record<string, number>): void {
  if (typeof window === "undefined") return;
  if (!assessmentSlug || !answers) return;

  try {
    localStorage.setItem(`assessment_${assessmentSlug}`, JSON.stringify(answers));
  } catch (error) {
    console.warn('Failed to save answers to localStorage:', error);
  }
}

export function loadAnswers(assessmentSlug: string): Record<string, number> {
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

// Session management functions
export function getSession(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("session_id");
}

export function setSession(sessionId: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem("session_id", sessionId);
}

// Database saving function
export async function saveAssessmentToDatabase(data: {
  sessionId: string;
  assessmentSlug: string;
  answers: Record<string, number>;
  scores: any;
  completedAt: string;
}): Promise<boolean> {
  try {
    const response = await fetch('/api/assessments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error('Failed to save assessment to database:', error);
    return false;
  }
}

export function clearAnswers(assessmentSlug: string): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(`assessment_${assessmentSlug}`);
}