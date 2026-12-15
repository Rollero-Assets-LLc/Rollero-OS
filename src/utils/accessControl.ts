import { UserAccessLevel } from '../types/governance';

export const CORPORATE_DOMAIN = 'rolleroassets.com';
export const BELINDA_BETA_EMAIL = 'belinda@rolleroassets.com';
export const OWNER_BOOTSTRAP_EMAIL = 'crisis80215@gmail.com';
export const OWNER_BOOTSTRAP_EMAILS = ['crisis80215@gmail.com', 'cristian80207@gmail.com'];

export function normalizeEmail(email?: string | null): string {
  return (email ?? '').trim().toLowerCase();
}

export function isAuthorizedCorporateEmail(email?: string | null): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  return (
    normalized.endsWith(`@${CORPORATE_DOMAIN}`) ||
    OWNER_BOOTSTRAP_EMAILS.includes(normalized)
  );
}

export function resolveAccessLevel(email?: string | null): UserAccessLevel | null {
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes('@')) return null;
  return isAuthorizedCorporateEmail(normalized) ? 'level-1-governing' : 'level-2-client';
}

export function validateClientOnboardingEmail(email?: string | null): {
  valid: boolean;
  normalized: string;
  reason?: string;
} {
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes('@')) {
    return {
      valid: false,
      normalized,
      reason: 'Enter a valid client email address.',
    };
  }
  if (normalized.endsWith(`@${CORPORATE_DOMAIN}`)) {
    return {
      valid: false,
      normalized,
      reason: `Client users belong in Level 2 with their own email—not @${CORPORATE_DOMAIN}.`,
    };
  }
  return { valid: true, normalized };
}
