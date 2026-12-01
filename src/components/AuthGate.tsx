import { FormEvent, useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { GOVERNANCE_MODULE_SPECS } from '../data/rolleroPortfolio';
import { CORPORATE_DOMAIN } from '../firebase';

interface AuthGateProps {
  onSignIn: (corporateEmailHint?: string) => Promise<void>;
  error: string | null;
  onBackToSite?: () => void;
}

export function AuthGate({ onSignIn, error, onBackToSite }: AuthGateProps) {
  const [corporateEmail, setCorporateEmail] = useState('');
  const [localValidation, setLocalValidation] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = corporateEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.endsWith(`@${CORPORATE_DOMAIN}`)) {
      setLocalValidation(`Use a valid @${CORPORATE_DOMAIN} corporate email address.`);
      return;
    }
    setLocalValidation(null);
    await onSignIn(trimmed);
  }

  const displayError = localValidation || error;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 lg:p-12">
      <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
          <div>
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-4"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Public Site</span>
              </button>
            )}
            <div className="text-xs font-medium text-slate-500">
              ROLLERO Assets LLC · Corporate Governance Portal
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-3 text-balance">
              Portfolio Governance & Lifecycle Oversight
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mt-4">
              Centralized executive control across all twenty operating LLCs (ENT-001 through
              ENT-020), shared OmniFlow AI orchestration, the six-module Davi Ecosystem, and
              external pre-release engineering platforms.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-600 mb-4">
              <ShieldCheck className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
              <span>Restricted to @{CORPORATE_DOMAIN} Corporate Identity</span>
            </div>

            {displayError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
                {displayError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="corporate-email-input"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Corporate Email (@{CORPORATE_DOMAIN})
                </label>
                <input
                  id="corporate-email-input"
                  type="email"
                  value={corporateEmail}
                  onChange={(e) => {
                    setCorporateEmail(e.target.value);
                    if (localValidation) setLocalValidation(null);
                  }}
                  placeholder={`partner@${CORPORATE_DOMAIN}`}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-700"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-700 whitespace-nowrap"
              >
                <span>Sign in with @{CORPORATE_DOMAIN}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => onSignIn()}
              className="mt-2.5 w-full py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-md transition-colors"
            >
              Use Google Workspace Account Selector
            </button>

            <p className="text-xs text-slate-500 mt-3">
              Managing Partners: Pedro Guerrero-Davidson (CEO) · Belinda Nanez (Project Manager)
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 lg:p-10 bg-slate-50/60">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Included Governance Modules
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Structured oversight for software divisions across Seed, Alpha, Beta, Production, and
            Maintenance stages.
          </p>

          <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
            {GOVERNANCE_MODULE_SPECS.map((mod) => (
              <div key={mod.id} className="py-3">
                <div className="text-sm font-medium text-slate-900">{mod.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{mod.outcome}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
