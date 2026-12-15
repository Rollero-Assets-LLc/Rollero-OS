import { useEffect, useState } from 'react';
import { AboutUsPage } from './AboutUsPage';
import { DaviEcosystemPage } from './DaviEcosystemPage';
import { HomeLandingPage } from './HomeLandingPage';
import { LandingHeader, MarketingPageId } from './LandingHeader';
import { RolleroOsPage } from './RolleroOsPage';

interface PublicSiteShellProps {
  onOpenPortal: () => void;
  isSignedIn: boolean;
  onSignOut?: () => Promise<void>;
}

export function PublicSiteShell({ onOpenPortal, isSignedIn, onSignOut }: PublicSiteShellProps) {
  const [activePage, setActivePage] = useState<MarketingPageId>('overview');
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);

  useEffect(() => {
    if (pendingSectionId) {
      const el = document.getElementById(pendingSectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      setPendingSectionId(null);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activePage, pendingSectionId]);

  function handleNavigatePage(page: MarketingPageId, sectionId?: string) {
    setActivePage(page);
    setPendingSectionId(sectionId ?? null);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <LandingHeader
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenPortal={onOpenPortal}
        isSignedIn={isSignedIn}
      />

      <main className="flex-1">
        {activePage === 'overview' && <HomeLandingPage onNavigatePage={handleNavigatePage} />}
        {activePage === 'about' && <AboutUsPage onNavigatePage={handleNavigatePage} />}
        {activePage === 'davi-ecosystem' && (
          <DaviEcosystemPage onNavigatePage={handleNavigatePage} />
        )}
        {activePage === 'rollero-os' && <RolleroOsPage onNavigatePage={handleNavigatePage} />}
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="font-display text-sm font-bold text-slate-900">ROLLERO Assets</div>
            <div className="text-xs text-slate-500 mt-1">
              Applied AI Process Automation &amp; Enterprise Operating Software
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleNavigatePage('overview')}
              className="hover:text-slate-900"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePage('about')}
              className="hover:text-slate-900"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePage('davi-ecosystem')}
              className="hover:text-slate-900"
            >
              Davi Ecosystem
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePage('rollero-os')}
              className="hover:text-slate-900"
            >
              Rollero OS
            </button>
            <button
              type="button"
              onClick={onOpenPortal}
              className="text-slate-900 hover:text-blue-700"
            >
              {isSignedIn ? 'Open Portal' : 'Portal Sign In'}
            </button>
            {isSignedIn && onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="text-slate-500 hover:text-slate-900 underline underline-offset-2"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
