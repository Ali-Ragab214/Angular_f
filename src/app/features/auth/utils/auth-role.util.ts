import type { AuthUser } from '../models/auth-response.model';

/**
 * Extra emails that count as admin (case-insensitive), in addition to role `admin`
 * and addresses whose local part is exactly `admin` (e.g. admin@company.com).
 */
export const ADMIN_EMAILS: readonly string[] = [];

export function isAdminRole(role?: string | null): boolean {
  return (role ?? '').trim().toLowerCase() === 'admin';
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** True if the address is listed in {@link ADMIN_EMAILS}. */
export function isListedAdminEmail(email?: string | null): boolean {
  const e = normalizeEmail(email ?? '');
  if (!e) return false;
  return ADMIN_EMAILS.some((a) => normalizeEmail(a) === e);
}

/** True if the local part (before @) is exactly `admin`. */
export function isAdminLocalPartEmail(email?: string | null): boolean {
  const e = normalizeEmail(email ?? '');
  if (!e || !e.includes('@')) return false;
  const local = e.split('@')[0] ?? '';
  return local === 'admin';
}

export function isAdminEmail(email?: string | null): boolean {
  return isListedAdminEmail(email) || isAdminLocalPartEmail(email);
}

export function isAdminUser(user: Pick<AuthUser, 'role' | 'email'> | null | undefined): boolean {
  if (!user) return false;
  return isAdminRole(user.role) || isAdminEmail(user.email);
}

export function isAuthorRole(role?: string | null): boolean {
  return (role ?? '').trim().toLowerCase() === 'author';
}

export function isAuthorUser(user: Pick<AuthUser, 'role'> | null | undefined): boolean {
  if (!user) return false;
  return isAuthorRole(user.role);
}
