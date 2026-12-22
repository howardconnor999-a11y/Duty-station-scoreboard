import { isValidEmailFormat, normalizeEmail } from "@/lib/email";

export function cleanQaBody(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function cleanQaName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, 80);
  return trimmed || null;
}

export function cleanQaEmail(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const email = normalizeEmail(value);
  return isValidEmailFormat(email) ? email : null;
}

export function honeypotFilled(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}
