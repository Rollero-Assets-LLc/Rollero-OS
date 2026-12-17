import { UserAccessLevel } from '../types/governance';

export const CORPORATE_DOMAIN = 'rolleroassets.com';
export const BELINDA_BETA_EMAIL = 'belinda@rolleroassets.com';
export const OWNER_BOOTSTRAP_EMAIL = 'crisis80215@gmail.com';
export const OWNER_BOOTSTRAP_EMAILS = ['crisis80215@gmail.com', 'cristian80207@gmail.com'];

export type AuthFormMode = 'sign-in' | 'activate' | 'reset';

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
  if (!normalized || !normalized.includes('@') || !normalized.split('@')[1]?.includes('.')) {
    return {
      valid: false,
      normalized,
      reason: 'Enter a valid client corporate email address.',
    };
  }
  if (normalized.endsWith(`@${CORPORATE_DOMAIN}`) || OWNER_BOOTSTRAP_EMAILS.includes(normalized)) {
    return {
      valid: false,
      normalized,
      reason: `Client users belong in Level 2 with their own corporate email—not @${CORPORATE_DOMAIN}.`,
    };
  }
  return { valid: true, normalized };
}

export function validatePortalAuthInputs(params: {
  level: UserAccessLevel;
  mode: AuthFormMode;
  email: string;
  password?: string;
  confirmPassword?: string;
}): { valid: boolean; normalizedEmail: string; error?: string } {
  const normalized = normalizeEmail(params.email);
  const domainPart = normalized.split('@')[1] ?? '';
  if (!normalized || !normalized.includes('@') || !domainPart.includes('.')) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error:
        params.level === 'level-1-governing'
          ? `Enter a valid @${CORPORATE_DOMAIN} corporate email address.`
          : 'Enter the corporate email address provisioned for your client onboarding.',
    };
  }

  if (params.level === 'level-1-governing') {
    if (!isAuthorizedCorporateEmail(normalized)) {
      return {
        valid: false,
        normalizedEmail: normalized,
        error: `Rollero Staff login requires an @${CORPORATE_DOMAIN} email address. Clients should switch to Client Portal.`,
      };
    }
  } else {
    if (normalized.endsWith(`@${CORPORATE_DOMAIN}`) || OWNER_BOOTSTRAP_EMAILS.includes(normalized)) {
      return {
        valid: false,
        normalizedEmail: normalized,
        error: `@${CORPORATE_DOMAIN} and staff accounts must sign in under Rollero Staff (Level 1).`,
      };
    }
  }

  if (params.mode === 'reset') {
    return { valid: true, normalizedEmail: normalized };
  }

  const password = params.password ?? '';
  if (!password) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: 'Enter your password.',
    };
  }

  if (params.mode === 'activate') {
    if (password.length < 8) {
      return {
        valid: false,
        normalizedEmail: normalized,
        error: 'Create a password with at least 8 characters.',
      };
    }
    if (password !== (params.confirmPassword ?? '')) {
      return {
        valid: false,
        normalizedEmail: normalized,
        error: 'Passwords do not match.',
      };
    }
  }

  return { valid: true, normalizedEmail: normalized };
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const message = error instanceof Error ? error.message : String(error ?? '');
  const combined = `${code} ${message}`;

  if (combined.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled yet in Firebase Authentication. Enable the Email/Password provider in Firebase Console under Authentication → Sign-in method.';
  }
  if (
    combined.includes('auth/invalid-credential') ||
    combined.includes('auth/wrong-password') ||
    combined.includes('auth/user-not-found')
  ) {
    return 'Incorrect email or password. If you are signing in for the first time, select "First-Time Activation" to set your password.';
  }
  if (combined.includes('auth/email-already-in-use')) {
    return 'An account already exists for this email. Switch to Sign In or use Forgot Password to set a new password.';
  }
  if (combined.includes('auth/weak-password')) {
    return 'Password must be at least 8 characters long.';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment before trying again or reset your password.';
  }
  if (combined.includes('auth/invalid-email')) {
    return 'Enter a valid corporate email address.';
  }

  return message || 'Unable to complete authentication.';
}

export interface NewsAccessPolicy {
  allowed: boolean;
  canEditEditorial: boolean;
  enabledModules: string[];
  roleLabel: string;
  blockReason?: string;
}

const DEFAULT_NEWS_MODULES = [
  'NEWS-CURRENT',
  'NEWS-AI',
  'NEWS-DISPATCH',
  'NEWS-ARCHIVE',
  'NEWS-EDITORIAL',
];

export function resolveNewsAccessPolicy(params: {
  userLevel: UserAccessLevel | null;
  clientStatus?: 'Onboarding' | 'Beta Testing' | 'Active' | 'Suspended';
  clientRoleKey?: string;
  clientModules?: string[];
  assetConnectionStatus?: 'Awaiting Project Access' | 'Connected' | 'Telemetry Active' | 'Paused';
  allowPublicFree?: boolean;
}): NewsAccessPolicy {
  if (!params.userLevel) {
    if (params.allowPublicFree) {
      return {
        allowed: true,
        canEditEditorial: false,
        enabledModules: DEFAULT_NEWS_MODULES,
        roleLabel: 'Free Public Edition',
      };
    }

    return {
      allowed: false,
      canEditEditorial: false,
      enabledModules: [],
      roleLabel: 'Unauthenticated',
      blockReason: 'Sign in through Rollero OS to access Rollero Magazine.',
    };
  }

  if (params.userLevel === 'level-1-governing') {
    return {
      allowed: true,
      canEditEditorial: true,
      enabledModules: DEFAULT_NEWS_MODULES,
      roleLabel: 'Rollero Staff · Full Editorial & Access Control',
    };
  }

  if (params.assetConnectionStatus === 'Paused') {
    return {
      allowed: false,
      canEditEditorial: false,
      enabledModules: [],
      roleLabel: 'Access Paused',
      blockReason: 'RolleroNews access is currently paused by ROLLERO Assets governance.',
    };
  }

  if (params.clientStatus === 'Suspended') {
    return {
      allowed: false,
      canEditEditorial: false,
      enabledModules: [],
      roleLabel: 'Suspended',
      blockReason: 'Your organization seat is suspended.',
    };
  }

  const isContributor = params.clientRoleKey === 'news-contributor';
  const enabledModules =
    params.clientModules && params.clientModules.length > 0
      ? params.clientModules
      : isContributor
        ? DEFAULT_NEWS_MODULES
        : ['NEWS-CURRENT', 'NEWS-AI', 'NEWS-DISPATCH', 'NEWS-ARCHIVE'];

  return {
    allowed: true,
    canEditEditorial: isContributor && enabledModules.includes('NEWS-EDITORIAL'),
    enabledModules,
    roleLabel: isContributor ? 'Editorial Contributor' : 'Subscriber / Reader',
  };
}

