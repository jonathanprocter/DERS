export const SESSION_KEY = "assessmentSessionId";
export function ensureSession(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(SESSION_KEY);
  if (!id) { id = crypto.randomUUID(); window.localStorage.setItem(SESSION_KEY, id); }
  return id;
}
