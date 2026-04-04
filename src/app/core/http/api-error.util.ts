/** Matches technical JWT / token messages we should not show to end users */
const TECHNICAL_AUTH_MESSAGE =
  /jwt|json\s*web\s*token|token\s*expired|expired\s*token|invalid\s*token|malformed|signature|bearer\s*token|access\s*token|refresh\s*token|unauthori[sz]ed|forbidden|401|403/i;

/**
 * Replaces noisy or security-sensitive API messages with neutral copy.
 */
export function sanitizeApiMessage(message: unknown): string {
  if (typeof message !== 'string') {
    return 'Something went wrong. Please try again.';
  }
  const s = message.trim();
  if (!s || s.length > 280) {
    return 'Something went wrong. Please try again.';
  }
  if (TECHNICAL_AUTH_MESSAGE.test(s)) {
    return 'Something went wrong. Please try again.';
  }
  return s;
}

export function friendlyHttpError(
  status: number,
  serverMessage: unknown,
): string {
  if (status === 401 || status === 403) {
    return 'Please sign in to continue.';
  }
  return sanitizeApiMessage(serverMessage);
}

/** Message after refresh fails — used in synthetic HttpErrorResponse */
export const SESSION_ENDED_MESSAGE =
  'Your session has ended. Please sign in again to continue.';
