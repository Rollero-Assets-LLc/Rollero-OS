import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type MarketingPageId = 'overview' | 'davi-ecosystem' | 'rollero-os';

interface LandingHeaderProps {
  activePage: MarketingPageId;
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
  onOpenPortal: () => void;
  isSignedIn: boolean;
}

export function LandingHeader({
  activePage,
  onNavigatePage,
  onOpenPortal,
  isSignedIn,
}: LandingHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = (page: MarketingPageId, isContact = false) =>
    `text-sm transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 ${
      !isContact && activePage === page
        ? 'text-slate-900 font-semibold underline'
        : 'text-slate-600 hover:text-slate-900 hover:underline font-medium'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigatePage('overview');
            setMobileOpen(false);
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          ROLLERO Assets
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label="Primary promotional navigation"
        >
          <button
            type="button"
            onClick={() => onNavigatePage('overview')}
            className={linkClass('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('davi-ecosystem')}
            className={linkClass('davi-ecosystem')}
          >
            Davi AI Ecosystem
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('rollero-os')}
            className={linkClass('rollero-os')}
          >
            Rollero OS
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('overview', 'contact-briefing')}
            className={linkClass('overview', true)}
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex items-center px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {isSignedIn ? 'Open Partner Portal' : 'Partner Portal'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-slate-700 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => {
              onNavigatePage('overview');
              setMobileOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-medium text-slate-800"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigatePage('davi-ecosystem');
              setMobileOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-medium text-slate-800"
          >
            Davi AI Ecosystem
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigatePage('rollero-os');
              setMobileOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-medium text-slate-800"
          >
            Rollero OS
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigatePage('overview', 'contact-briefing');
              setMobileOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-medium text-slate-800"
          >
            Contact
          </button>
          <div className="pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPortal();
              }}
              className="w-full py-2.5 text-xs font-medium text-white bg-slate-900 rounded-md"
            >
              {isSignedIn ? 'Open Partner Portal' : 'Partner Portal'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
