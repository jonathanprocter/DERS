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

  let sessionId = localStorage.getItem("session_id");

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("session_id", sessionId);
  }

  return sessionId;
}

export function getSession(assessmentSlug: string): any {
  if (typeof window === "undefined") return null;
  
  const data = localStorage.getItem(`assessment_${assessmentSlug}`);
  return data ? JSON.parse(data) : null;
}

export function setSession(assessmentSlug: string, data: any): void {
  if (typeof window === "undefined") return;
  
  localStorage.setItem(`assessment_${assessmentSlug}`, JSON.stringify(data));
}

export async function saveAssessmentToDatabase(data: any): Promise<void> {
  try {
    const response = await fetch('/api/assessments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Failed to save assessment');
    }
  } catch (error) {
    console.error('Error saving assessment:', error);
    // Fail silently in client-side context
  }
}

export function getSession(assessmentSlug: string): any {
  if (typeof window === "undefined") return {};

  try {
    const data = localStorage.getItem(`assessment_${assessmentSlug}`);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error getting session data:', error);
    return {};
  }
}

export function setSession(assessmentSlug: string, data: any): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(`assessment_${assessmentSlug}`, JSON.stringify(data));
  } catch (error) {
    console.error('Error setting session data:', error);
  }
}

export function formatDate(date: Date): string {
  return toEasternTime(date);
}

export function getCurrentEasternTime(): string {
  return toEasternTime(new Date());
}

export function getSession(slug: string): any {
  if (typeof window === "undefined") return null;
  
  try {
    const data = localStorage.getItem(`assessment_${slug}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function setSession(slug: string, data: any): void {
  if (typeof window === "undefined") return;
  
  if (data === null) {
    localStorage.removeItem(`assessment_${slug}`);
  } else {
    localStorage.setItem(`assessment_${slug}`, JSON.stringify(data));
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