export const SESSION_KEY = "assessmentSessionId";

export interface SessionData {
  [key: string]: any;
}

export function getSession(key: string): SessionData | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(`session_${key}`);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error reading session:', error);
    return null;
  }
}

export function setSession(key: string, data: SessionData | null): void {
  if (typeof window === 'undefined') return;

  try {
    if (data === null) {
      localStorage.removeItem(`session_${key}`);
    } else {
      localStorage.setItem(`session_${key}`, JSON.stringify(data));
    }
  } catch (error) {
    console.error('Error saving session:', error);
  }
}

// Save assessment results to database
export async function saveAssessmentToDatabase(
  sessionId: string,
  assessmentSlug: string,
  answers: Record<string, number>,
  scores: Record<string, number>,
  userInfo?: Record<string, any>
): Promise<void> {
  try {
    const response = await fetch('/api/assessments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId,
        assessmentSlug,
        answers,
        scores,
        userInfo
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('Assessment saved to database:', result);
  } catch (error) {
    console.error('Error saving assessment to database:', error);
    // Fall back to localStorage if database save fails
    setSession(`${assessmentSlug}_result`, { answers, scores, userInfo });
  }
}

// Load assessment results from database
export async function loadAssessmentFromDatabase(
  sessionId: string,
  assessmentSlug: string
): Promise<{ answers: Record<string, number>; scores: Record<string, number>; userInfo?: Record<string, any> } | null> {
  try {
    const response = await fetch(`/api/assessments?sessionId=${sessionId}&slug=${assessmentSlug}`);

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result ? {
      answers: result.answers,
      scores: result.scores,
      userInfo: result.user_info
    } : null;
  } catch (error) {
    console.error('Error loading assessment from database:', error);
    // Fall back to localStorage if database load fails
    return getSession(`${assessmentSlug}_result`);
  }
}

export function clearSession(key: string): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(`session_${key}`);
  } catch (error) {
    console.error('Error clearing session:', error);
  }
}

export function getAllSessions(): Record<string, SessionData> {
  if (typeof window === 'undefined') return {};

  const sessions: Record<string, SessionData> = {};

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('session_')) {
        const sessionKey = key.replace('session_', '');
        const data = getSession(sessionKey);
        if (data) {
          sessions[sessionKey] = data;
        }
      }
    }
  } catch (error) {
    console.error('Error reading all sessions:', error);
  }

  return sessions;
}
export function ensureSession(): SessionData {
  const existing = getSession('current');
  if (existing) return existing;
  
  const newSession: SessionData = {
    answers: {},
    startTime: Date.now(),
    lastModified: Date.now()
  };
  
  setSession('current', newSession);
  return newSession;
}

export async function saveAssessmentToDatabase(data: any): Promise<boolean> {
  try {
    // TODO: Implement database saving
    console.log('Saving to database:', data);
    return true;
  } catch (error) {
    console.error('Error saving to database:', error);
    return false;
  }
}
