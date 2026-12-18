import { ArrowRight, Bot, CalendarDays, FolderKanban, LogIn, Sparkles } from 'lucide-react';
import { MarketingPageId } from './LandingHeader';

interface RelayStudioPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
  onOpenPortal?: () => void;
}

const STUDIO_PILLARS = [
  {
    icon: Bot,
    title: 'Autonomous Strategy Agent',
    detail:
      'Turns your brand voice and weekly cadence into structured multi-channel campaigns synced to your publishing schedule.',
  },
  {
    icon: FolderKanban,
    title: 'Evergreen Category Queues',
    detail:
      'FIFO and Shuffle content loops keep flagship insights and product spotlights rotating across LinkedIn, X, Instagram, and Threads.',
  },
  {
    icon: CalendarDays,
    title: 'Cross-Platform Post Studio & Calendar',
    detail:
      'Tailor platform variants, review scheduled release slots, and approve drafts directly under Rollero OS governance.',
  },
];

export function RelayStudioPage({ onNavigatePage, onOpenPortal }: RelayStudioPageProps) {
  return (
    <div className="space-y-16 pb-20">
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ENT-003 · Relay Studio (HivePilot) · relaystudio.rolleroassets.com</span>
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.25rem)', lineHeight: 1.08 }}
              >
                Autonomous AI social media strategy, evergreen queues, and multi-channel publishing.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                Relay Studio powers HivePilot inside the ROLLERO Assets portfolio—coordinating
                brand voice Autopilot agents, weekly scheduling calendars, and role-governed team
                approvals through Rollero OS.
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
                  <span>Portal Sign In · Relay Studio</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigatePage('overview', 'contact-briefing')}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>Request Brand Walkthrough</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src="/assets/relaystudio/post_visual_strategy_1797069681502.jpg"
                alt="Relay Studio creative strategy and campaign planning session"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STUDIO_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5"
              >
                <Icon className="w-5 h-5 text-blue-700" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {pillar.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">{pillar.detail}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
