import { ArrowRight, CheckCircle2, LogIn, Radio, ShieldAlert } from 'lucide-react';
import { MarketingPageId } from './LandingHeader';
import { MarketingImage } from './MarketingImage';

interface OmniFlowPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
  onOpenPortal?: () => void;
}

const GUARDRAILS = [
  {
    code: 'CRITICAL_SOS',
    title: 'Safety Beacon Immediate Freeze',
    detail: 'Any emergency beacon halts autonomous routing and hands control straight to a human supervisor.',
  },
  {
    code: 'HOS_BREACH_IMMINENT',
    title: 'DOT Hours-of-Service Gate (<45m)',
    detail: 'Blocks automated route extensions below 45 minutes remaining DOT drive window.',
  },
  {
    code: 'AXLE_OVERWEIGHT',
    title: 'Gross Weight Compliance Gate (>80,000 lbs)',
    detail: 'Requires manual scale verification and remediation before continuing corridor dispatch.',
  },
  {
    code: 'LOW_CONFIDENCE_GATE',
    title: '85% Model Confidence Floor',
    detail: 'Routes with model confidence below 85% freeze automatically for supervised 3PL or bypass sign-off.',
  },
];

export function OmniFlowPage({ onNavigatePage, onOpenPortal }: OmniFlowPageProps) {
  return (
    <div className="space-y-16 pb-20">
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ENT-004 · OmniFlow Dispatch · omniflow.rolleroassets.com</span>
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.25rem)', lineHeight: 1.08 }}
              >
                Autonomous dispatch orchestration bounded by deterministic safety barriers.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                OmniFlow Dispatch pairs multi-agent workflow automation with strict safety
                thresholds, zero-trust tenant isolation, and human-in-the-loop escalation queues—all
                governed centrally under Rollero OS.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {onOpenPortal && (
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Portal Sign In · OmniFlow Dispatch</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigatePage('overview', 'contact-briefing')}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>Request Dispatch Demo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/omniflow_orchestration_1796156559731.jpg"
                alt="OmniFlow multi-agent workflow orchestration architecture"
                fallbackTitle="OmniFlow Dispatch"
                fallbackSubtitle="Deterministic Safety Barriers & Agent Pipeline"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-amber-700 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Deterministic Safety Barriers</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                Guardrails that never get bypassed by AI autonomy
              </h2>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {GUARDRAILS.map((g) => (
              <div key={g.code} className="p-4 border border-slate-200 rounded-md space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-700">{g.code}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                </div>
                <div className="text-sm font-semibold text-slate-900">{g.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{g.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
