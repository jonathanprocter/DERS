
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

export function setSession(key: string, data: SessionData): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(`session_${key}`, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving session:', error);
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
