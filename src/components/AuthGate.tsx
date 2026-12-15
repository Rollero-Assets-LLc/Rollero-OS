import { FormEvent, useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { BELINDA_BETA_EMAIL, CORPORATE_DOMAIN } from '../firebase';
import { UserAccessLevel } from '../types/governance';

interface AuthGateProps {
  onSignIn: (emailHint?: string, mode?: UserAccessLevel) => Promise<void>;
  error: string | null;
  onBackToSite?: () => void;
}

const STAFF_STEPS = [
  {
    step: '1.',
    title: 'Sign in with your @rolleroassets.com account',
    detail:
      'Use Google Sign-In with your corporate email or launch Belinda’s beta onboarding seat in one click.',
  },
  {
    step: '2.',
    title: 'Choose your role dashboard',
    detail:
      'Switch effortlessly between Managing Partner, Onboarding Lead, Engineering Ops, or Finance views.',
  },
  {
    step: '3.',
    title: 'Connect Davi & onboard clients',
    detail:
      'Link live product repositories and provision isolated Level 2 portals for client teams.',
  },
];

const CLIENT_STEPS = [
  {
    step: '1.',
    title: 'Use your own business email',
    detail:
      'Sign in with the email provisioned for you by your ROLLERO Assets onboarding specialist.',
  },
  {
    step: '2.',
    title: 'Open your tailored Davi dashboard',
    detail:
      'Your workspace loads only the tools and workflows mapped to your role and daily duties.',
  },
  {
    step: '3.',
    title: 'Track tasks & enabled modules',
    detail:
      'Work through daily operational checklists and launch your enabled Davi AI Ecosystem apps.',
  },
];

export function AuthGate({ onSignIn, error, onBackToSite }: AuthGateProps) {
  const [loginLevel, setLoginLevel] = useState<UserAccessLevel>('level-1-governing');
  const [emailInput, setEmailInput] = useState('');
  const [localValidation, setLocalValidation] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = emailInput.trim().toLowerCase();
    if (loginLevel === 'level-1-governing') {
      if (!trimmed || !trimmed.endsWith(`@${CORPORATE_DOMAIN}`)) {
        setLocalValidation(`Use a valid @${CORPORATE_DOMAIN} corporate email address.`);
        return;
      }
      setLocalValidation(null);
      await onSignIn(trimmed, 'level-1-governing');
      return;
    }

    if (!trimmed || !trimmed.includes('@')) {
      setLocalValidation('Enter your onboarded organization email address.');
      return;
    }
    setLocalValidation(null);
    await onSignIn(trimmed, 'level-2-client');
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
                <span>Back to ROLLERO Assets</span>
              </button>
            )}
            <div className="text-xs font-medium text-blue-700">
              {loginLevel === 'level-1-governing' ? 'Staff Access · Level 1' : 'Client Access · Level 2'}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
              {loginLevel === 'level-1-governing'
                ? 'Sign in to Rollero OS'
                : 'Sign in to your Client Portal'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mt-2">
              {loginLevel === 'level-1-governing'
                ? 'Manage portfolio assets, oversee Davi AI Portfolio Ecosystem, and onboard clients.'
                : 'Open your company’s role-based Davi AI Portfolio Ecosystem workspace.'}
            </p>

            {/* Level 1 vs Level 2 Toggle */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-md border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setLoginLevel('level-1-governing');
                  setLocalValidation(null);
                  setEmailInput('');
                }}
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
                onClick={() => {
                  setLoginLevel('level-2-client');
                  setLocalValidation(null);
                  setEmailInput('');
                }}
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
          </div>

          <div className="pt-5 border-t border-slate-200">
            {displayError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
                {displayError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="portal-email-input"
                    className="block text-xs font-medium text-slate-700 whitespace-nowrap"
                  >
                    {loginLevel === 'level-1-governing' ? 'Work Email' : 'Client Email'}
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
                      Use Belinda (Beta)
                    </button>
                  )}
                </div>
                <input
                  id="portal-email-input"
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (localValidation) setLocalValidation(null);
                  }}
                  placeholder={
                    loginLevel === 'level-1-governing'
                      ? BELINDA_BETA_EMAIL
                      : 'you@yourcompany.com'
                  }
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-700"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-700 whitespace-nowrap"
              >
                <span>
                  {loginLevel === 'level-1-governing'
                    ? 'Continue with Google'
                    : 'Sign in to Client Workspace'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {loginLevel === 'level-1-governing' ? (
              <button
                type="button"
                onClick={() => onSignIn(BELINDA_BETA_EMAIL, 'level-1-governing')}
                className="mt-2.5 w-full py-2.5 px-3 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
              >
                Quick Beta Sign-In ({BELINDA_BETA_EMAIL})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSignIn(undefined, 'level-2-client')}
                className="mt-2.5 w-full py-2.5 px-3 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
              >
                Choose Google Account
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 bg-slate-50/70 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              {loginLevel === 'level-1-governing' ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>How Rollero OS Staff Access Works</span>
                </>
              ) : (
                <>
                  <Building2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>What to Expect in Your Client Workspace</span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-2">
              {loginLevel === 'level-1-governing'
                ? 'Everything organized by your role'
                : 'Built around your daily workflow'}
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
                ? `Beta testing seat ${BELINDA_BETA_EMAIL} is pre-authorized alongside partner accounts.`
                : `Need access? Ask your ROLLERO onboarding lead (${BELINDA_BETA_EMAIL}) to enable your email.`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
