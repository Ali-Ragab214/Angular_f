/** JWT `exp` (seconds since epoch), or null if missing / not a JWT. */
export function decodeJwtExp(accessToken: string): number | null {
  try {
    const parts = accessToken.split('.');
    if (parts.length < 2) return null;
    let payload = parts[1];
    payload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const pad = payload.length % 4;
    if (pad) payload += '='.repeat(4 - pad);
    const json = JSON.parse(atob(payload)) as { exp?: unknown };
    return typeof json['exp'] === 'number' ? json['exp'] : null;
  } catch {
    return null;
  }
}
