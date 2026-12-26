import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;
export const VERIFICATION_TTL_MS = 1000 * 60 * 60 * 24;
export const RESET_TTL_MS = 1000 * 60 * 30;
export const OTP_TTL_MS = 1000 * 60 * 10;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, digest] = stored.split(":");
  if (!salt || !digest) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(digest, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}
export function createRawToken(bytes = 32): string { return randomBytes(bytes).toString("hex"); }
export function hashToken(token: string): string { return createHash("sha256").update(token).digest("hex"); }
export function createOtpCode(): string { return String(Math.floor(100000 + Math.random() * 900000)); }
export function isExpired(value: Date | string | null | undefined): boolean { return !value || new Date(value).getTime() <= Date.now(); }
