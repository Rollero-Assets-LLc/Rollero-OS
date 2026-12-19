import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MailCheck,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BELINDA_BETA_EMAIL, CORPORATE_DOMAIN } from '../firebase';
import { UserAccessLevel } from '../types/governance';
import { AuthFormMode, validatePortalAuthInputs } from '../utils/accessControl';
import { PortalProjectTarget, PROJECT_DOMAIN_CONFIGS } from '../utils/domainRouting';

interface AuthGateProps {
  onSignIn: (email: string, password: string, mode: UserAccessLevel) => Promise<void>;
  onSignInWithGoogle?: (mode: UserAccessLevel) => Promise<void>;
  onActivateAccount: (
    email: string,
    password: string,
    mode: UserAccessLevel
  ) => Promise<boolean>;
  onResetPassword: (email: string) => Promise<boolean>;
  onResendVerification?: () => Promise<boolean>;
  onRefreshVerification?: () => Promise<boolean>;
  onSignOutUnverified?: () => Promise<void>;
  onClearMessages?: () => void;
  needsEmailVerification?: boolean;
  pendingUserEmail?: string | null;
  error: string | null;
  notice?: string | null;
  portalProject?: PortalProjectTarget | null;
  onBackToSite?: () => void;
}

const STAFF_STEPS = [
  {
    step: '1.',
    title: `Sign in with your @${CORPORATE_DOMAIN} email & password`,
    detail:
      'Staff access is restricted to verified @rolleroassets.com corporate credentials. First-time staff can set their password right here.',
  },
  {
    step: '2.',
    title: 'Choose your role dashboard',
    detail:
      'Switch between Managing Partner, Onboarding Lead, Engineering Ops, or Finance views.',
  },
  {
    step: '3.',
    title: 'Connect assets & onboard clients',
    detail:
      'Link live product repositories and provision isolated Level 2 portals for client corporate emails.',
  },
];

const CLIENT_STEPS = [
  {
    step: '1.',
    title: 'Use your onboarded corporate email & password',
    detail:
      'Enter the company email provisioned for your seat during ROLLERO Assets client onboarding. First-time users can create a password below.',
  },
  {
    step: '2.',
    title: 'Open your tailored project dashboard',
    detail:
      'Your Level 2 portal loads only the tools, modules, and workflows assigned to your role.',
  },
  {
    step: '3.',
    title: 'Track duties & launch your workspace',
    detail:
      'Work through daily operational checklists and launch your assigned workspace (Davi Ecosystem, OmniFlow Dispatch, Relay Studio, or Rollero Magazine).',
  },
];

export function AuthGate({
  onSignIn,
  onSignInWithGoogle,
  onActivateAccount,
  onResetPassword,
  onResendVerification,
  onRefreshVerification,
  onSignOutUnverified,
  onClearMessages,
  needsEmailVerification = false,
  pendingUserEmail,
  error,
  notice,
  portalProject = null,
  onBackToSite,
}: AuthGateProps) {
  const projectConfig = PROJECT_DOMAIN_CONFIGS[portalProject ?? 'landing'];
  const [loginLevel, setLoginLevel] = useState<UserAccessLevel>('level-1-governing');
  const [authMode, setAuthMode] = useState<AuthFormMode>('sign-in');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localValidation, setLocalValidation] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogleClick() {
    if (!onSignInWithGoogle) return;
    setLocalValidation(null);
    setGoogleLoading(true);
    try {
      await onSignInWithGoogle(loginLevel);
    } finally {
      setGoogleLoading(false);
    }
  }

  function switchLevel(nextLevel: UserAccessLevel) {
    setLoginLevel(nextLevel);
    setLocalValidation(null);
    setPasswordInput('');
    setConfirmPasswordInput('');
    onClearMessages?.();
  }

  function switchAuthMode(nextMode: AuthFormMode) {
    setAuthMode(nextMode);
    setLocalValidation(null);
    setPasswordInput('');
    setConfirmPasswordInput('');
    onClearMessages?.();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const check = validatePortalAuthInputs({
      level: loginLevel,
      mode: authMode,
      email: emailInput,
      password: passwordInput,
      confirmPassword: confirmPasswordInput,
    });

    if (!check.valid) {
      setLocalValidation(check.error ?? 'Check your credentials and try again.');
      return;
    }

    setLocalValidation(null);
    setSubmitting(true);
    try {
      if (authMode === 'sign-in') {
        await onSignIn(check.normalizedEmail, passwordInput, loginLevel);
      } else if (authMode === 'activate') {
        await onActivateAccount(check.normalizedEmail, passwordInput, loginLevel);
      } else {
        await onResetPassword(check.normalizedEmail);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const displayError = localValidation || error;
  const steps = loginLevel === 'level-1-governing' ? STAFF_STEPS : CLIENT_STEPS;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-8 lg:p-12">
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col gap-6">
          <div>
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-4"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to {portalProject ? projectConfig.label : 'ROLLERO Assets'}</span>
              </button>
            )}
            <div className="text-xs font-medium text-blue-700">
              {needsEmailVerification
                ? 'Email Verification Required'
                : loginLevel === 'level-1-governing'
                  ? `${projectConfig.hostname} · Staff Access (@${CORPORATE_DOMAIN})`
                  : `${projectConfig.hostname} · Client Software Portal`}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
              {needsEmailVerification
                ? 'Verify your corporate email'
                : loginLevel === 'level-1-governing'
                  ? `Sign in to ${projectConfig.softwareTitle}`
                  : `Sign in to ${projectConfig.clientSoftwareTitle}`}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mt-2">
              {needsEmailVerification
                ? 'Confirm your email address once to unlock your assigned workspace.'
                : loginLevel === 'level-1-governing'
                  ? projectConfig.softwareDescription
                  : projectConfig.clientSoftwareDescription}
            </p>

            {!needsEmailVerification && (
              <div className="mt-5 grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-md border border-slate-200">
                <button
                  type="button"
                  onClick={() => switchLevel('level-1-governing')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    loginLevel === 'level-1-governing'
                      ? 'bg-white text-slate-900 border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Rollero Staff</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchLevel('level-2-client')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    loginLevel === 'level-2-client'
                      ? 'bg-white text-slate-900 border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Client Portal</span>
                </button>
              </div>
            )}
          </div>

          <div className="pt-5 border-t border-slate-200">
            {displayError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700 leading-relaxed">
                {displayError}
              </div>
            )}

            {notice && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-800 leading-relaxed">
                {notice}
              </div>
            )}

            {needsEmailVerification ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <MailCheck className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                    <span>Verification link sent</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Open the verification email sent to{' '}
                    <span className="font-mono font-medium text-slate-900">
                      {pendingUserEmail}
                    </span>{' '}
                    and click the confirmation link before continuing.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void onRefreshVerification?.()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                >
                  <span>I’ve Verified — Continue</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void onResendVerification?.()}
                    className="text-xs font-medium text-blue-700 hover:text-blue-800"
                  >
                    Resend verification email
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOutUnverified?.()}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Sign out / Switch email
                  </button>
                </div>
              </div>
            ) : (
              <>
                {onSignInWithGoogle && authMode !== 'reset' && (
                  <div className="mb-4 space-y-3">
                    <button
                      type="button"
                      disabled={googleLoading || submitting}
                      onClick={() => void handleGoogleClick()}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
                    >
                      <svg
                        className="w-4 h-4 shrink-0"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          fill="#4285F4"
                          d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11A12 12 0 0 0 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4-3.11z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.11C6.22 6.87 8.87 4.76 12 4.76z"
                        />
                      </svg>
                      <span>{googleLoading ? 'Opening Google...' : 'Continue with Google'}</span>
                    </button>

                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex-1 border-t border-slate-200" />
                      <span>or continue with email</span>
                      <span className="flex-1 border-t border-slate-200" />
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor="portal-email-input"
                        className="block text-xs font-medium text-slate-700 whitespace-nowrap"
                      >
                        {loginLevel === 'level-1-governing'
                          ? `Staff Email (@${CORPORATE_DOMAIN})`
                          : 'Client Corporate Email'}
                      </label>
                      {loginLevel === 'level-1-governing' && (
                        <button
                          type="button"
                          onClick={() => {
                            setEmailInput(BELINDA_BETA_EMAIL);
                            setLocalValidation(null);
                          }}
                          className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                        >
                          Fill Belinda Seat
                        </button>
                      )}
                    </div>
                    <input
                      id="portal-email-input"
                      type="email"
                      autoComplete="email"
                      required
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (localValidation) setLocalValidation(null);
                      }}
                      placeholder={
                        loginLevel === 'level-1-governing'
                          ? BELINDA_BETA_EMAIL
                          : 'operations@yourcompany.com'
                      }
                      className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-700"
                    />
                  </div>

                  {authMode !== 'reset' && (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label
                          htmlFor="portal-password-input"
                          className="block text-xs font-medium text-slate-700 whitespace-nowrap"
                        >
                          {authMode === 'activate' ? 'Create Password' : 'Password'}
                        </label>
                        {authMode === 'sign-in' && (
                          <button
                            type="button"
                            onClick={() => switchAuthMode('reset')}
                            className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          id="portal-password-input"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={
                            authMode === 'activate' ? 'new-password' : 'current-password'
                          }
                          required
                          value={passwordInput}
                          onChange={(e) => {
                            setPasswordInput(e.target.value);
                            if (localValidation) setLocalValidation(null);
                          }}
                          placeholder={
                            authMode === 'activate' ? 'At least 8 characters' : 'Enter password'
                          }
                          className="w-full pl-3 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-700"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {authMode === 'activate' && (
                    <div>
                      <label
                        htmlFor="portal-confirm-password-input"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="portal-confirm-password-input"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={confirmPasswordInput}
                        onChange={(e) => {
                          setConfirmPasswordInput(e.target.value);
                          if (localValidation) setLocalValidation(null);
                        }}
                        placeholder="Re-enter password"
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-700"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-700 whitespace-nowrap"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {submitting
                        ? 'Please wait...'
                        : authMode === 'activate'
                          ? 'Set Password & Verify Email'
                          : authMode === 'reset'
                            ? 'Send Password Reset Email'
                            : loginLevel === 'level-1-governing'
                              ? `Sign in to ${projectConfig.softwareTitle}`
                              : `Sign in to ${projectConfig.clientSoftwareTitle}`}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>

                <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {authMode === 'sign-in' ? (
                    <>
                      <span className="text-slate-500">First time logging in?</span>
                      <button
                        type="button"
                        onClick={() => switchAuthMode('activate')}
                        className="font-medium text-blue-700 hover:text-blue-800"
                      >
                        Create Password (First-Time Activation)
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-500">Already have a password?</span>
                      <button
                        type="button"
                        onClick={() => switchAuthMode('sign-in')}
                        className="font-medium text-blue-700 hover:text-blue-800"
                      >
                        Back to Email &amp; Password Sign In
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 bg-slate-50/70 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              {loginLevel === 'level-1-governing' ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>Level 1 · Rollero Assets Staff Access</span>
                </>
              ) : (
                <>
                  <Building2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>Level 2 · Onboarded Client Access</span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-2">
              {loginLevel === 'level-1-governing'
                ? 'Corporate email & password governance'
                : 'Built around your onboarded project'}
            </h2>

            <div className="mt-5 divide-y divide-slate-200 border-t border-b border-slate-200">
              {steps.map((item) => (
                <div key={item.step} className="py-4 flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-slate-900">{item.title}</div>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {loginLevel === 'level-1-governing'
                ? `Restricted to @${CORPORATE_DOMAIN} corporate credentials. Staff seats are managed in Onboarding & Assets.`
                : `Client accounts use the corporate email configured during onboarding. Need access? Contact ${BELINDA_BETA_EMAIL}.`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
