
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
