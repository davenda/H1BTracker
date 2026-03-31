/**
 * lib/utils.ts
 * ─────────────────────────────────────────────────────────────
 * Shared utility helpers used across the app.
 * ─────────────────────────────────────────────────────────────
 */

/** Generate a v4-style UUID (browser-safe). */
export function genUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** Return a consistent error message string from any thrown value. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** Clamp a number between min and max. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

