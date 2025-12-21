/**
 * Strict, whitelist-based sanitizers and validators for user input.
 * Principle: accept known good. Everything else is removed.
 */

// Common allowlists
// Allow ASCII quotes ' and " plus curly quotes \u2018 \u2019 \u201C \u201D, and colon
const COMMON_TEXT_ALLOWED = /[^A-Za-z0-9 .,!?;:'":\-\u2018\u2019\u201C\u201D]/g; // spaces and punctuation only
const COMMON_TEXTAREA_ALLOWED =
  /[^A-Za-z0-9 .,?;:'":\-\u2018\u2019\u201C\u201D\n]/g; // includes newlines
const EMAIL_ALLOWED_CHARS = /[^A-Za-z0-9._%+\-@]/g; // RFC-like basic set

export function sanitizeText(input: string): string {
  if (!input) return "";
  let sanitized = input.replace(COMMON_TEXT_ALLOWED, "");
  // Collapse multiple spaces
  sanitized = sanitized.replace(/\s{2,}/g, " ");
  // Trim
  return sanitized.trimStart();
}

export function sanitizeNumber(input: string): string {
  if (!input) return "";
  return input.replace(/\D+/g, "");
}

export function sanitizeTextarea(input: string): string {
  if (!input) return "";
  let sanitized = input.replace(COMMON_TEXTAREA_ALLOWED, "");
  // Prevent line-break abuse: limit to max 2 consecutive new lines
  sanitized = sanitized.replace(/\n{3,}/g, "\n\n");
  // Normalize CRLF to LF
  sanitized = sanitized.replace(/\r\n?/g, "\n");
  return sanitized;
}

export function sanitizeEmail(input: string): string {
  if (!input) return "";
  let sanitized = input.replace(/\s+/g, ""); // remove all whitespace
  sanitized = sanitized.replace(EMAIL_ALLOWED_CHARS, "");
  // Only keep first '@'
  const atIndex = sanitized.indexOf("@");
  if (atIndex !== -1) {
    const before = sanitized.slice(0, atIndex + 1);
    const after = sanitized.slice(atIndex + 1).replace(/@+/g, ""); // remove any subsequent '@'
    sanitized = before + after;
  }
  return sanitized;
}

export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export type InputSemanticType = "text" | "number" | "email" | "textarea";

export function sanitizeByType(type: InputSemanticType, value: string): string {
  switch (type) {
    case "number":
      return sanitizeNumber(value);
    case "email":
      return sanitizeEmail(value);
    case "textarea":
      return sanitizeTextarea(value);
    case "text":
    default:
      return sanitizeText(value);
  }
}

export function isValidByType(type: InputSemanticType, value: string): boolean {
  if (!value) return true; // empty allowed; required validation is separate
  switch (type) {
    case "email":
      return EMAIL_REGEX.test(value);
    case "number":
      return /^\d+$/.test(value);
    case "textarea":
    case "text":
      // Already sanitized; consider always valid post-sanitization
      return true;
    default:
      return true;
  }
}
