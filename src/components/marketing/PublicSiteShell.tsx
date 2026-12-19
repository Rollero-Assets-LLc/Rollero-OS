import { useEffect, useState } from 'react';
import { ClientAccount, OverseenAsset, UserAccessLevel } from '../../types/governance';
import { getPortalProjectFromPage, PortalProjectTarget } from '../../utils/domainRouting';
import { AboutUsPage } from './AboutUsPage';
import { ContactUsPage } from './ContactUsPage';
import { DaviEcosystemPage } from './DaviEcosystemPage';
import { HomeLandingPage } from './HomeLandingPage';
import { LandingHeader, MarketingPageId } from './LandingHeader';
import { OmniFlowPage } from './OmniFlowPage';
import { RelayStudioPage } from './RelayStudioPage';
import { RolleroNewsPublicView } from './RolleroNewsPublicView';
import { RolleroOsPage } from './RolleroOsPage';
import { SupportChatWidget } from '../SupportChatWidget';

interface PublicSiteShellProps {
  activePage: MarketingPageId;
  onNavigatePage: (page: MarketingPageId) => void;
  onOpenPortal: (targetProject?: PortalProjectTarget | null) => void;
  onOpenOnboarding?: () => void;
  isSignedIn: boolean;
  userEmail?: string;
  userLevel?: UserAccessLevel | null;
  overseenAssets?: OverseenAsset[];
  clientAccounts?: ClientAccount[];
  clientEntitlements?: ClientAccount[];
  onSignOut?: () => Promise<void>;
}

export function PublicSiteShell({
  activePage,
  onNavigatePage,
  onOpenPortal,
  onOpenOnboarding,
  isSignedIn,
  userEmail = '',
  userLevel = null,
  overseenAssets = [],
  clientAccounts = [],
  clientEntitlements = [],
  onSignOut,
}: PublicSiteShellProps) {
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
    onNavigatePage(page);
    setPendingSectionId(sectionId ?? null);
  }

  const currentPortalProject = getPortalProjectFromPage(activePage);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <LandingHeader
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenPortal={() => onOpenPortal(currentPortalProject)}
        isSignedIn={isSignedIn}
      />

      <main className="flex-1">
        {activePage === 'overview' && (
          <HomeLandingPage
            onNavigatePage={handleNavigatePage}
            onOpenProjectPortal={(project) => onOpenPortal(project)}
          />
        )}
        {activePage === 'about' && <AboutUsPage onNavigatePage={handleNavigatePage} />}
        {activePage === 'davi-ecosystem' && (
          <DaviEcosystemPage
            onNavigatePage={handleNavigatePage}
            onOpenPortal={() => onOpenPortal('davi-ecosystem')}
          />
        )}
        {activePage === 'omni-flow' && (
          <OmniFlowPage
            onNavigatePage={handleNavigatePage}
            onOpenPortal={() => onOpenPortal('omni-flow')}
          />
        )}
        {activePage === 'relay-studio' && (
          <RelayStudioPage
            onNavigatePage={handleNavigatePage}
            onOpenPortal={() => onOpenPortal('relay-studio')}
          />
        )}
        {activePage === 'rollero-os' && (
          <RolleroOsPage
            onNavigatePage={handleNavigatePage}
            onOpenPortal={() => onOpenPortal('rollero-os')}
          />
        )}
        {activePage === 'rollero-news' && (
          <RolleroNewsPublicView
            isSignedIn={isSignedIn}
            userEmail={userEmail}
            userLevel={userLevel}
            overseenAssets={overseenAssets}
            clientAccounts={clientAccounts}
            clientEntitlements={clientEntitlements}
            onOpenPortalForNews={() => onOpenPortal('rollero-news')}
            onOpenPortal={() => onOpenPortal('rollero-news')}
            onOpenOnboarding={onOpenOnboarding ?? (() => onOpenPortal('rollero-news'))}
          />
        )}
        {activePage === 'contact' && <ContactUsPage onNavigatePage={handleNavigatePage} />}
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="font-display text-sm font-bold text-slate-900">ROLLERO Assets</div>
            <div className="text-xs text-slate-500 mt-1">
              Applied AI Process Automation &amp; Enterprise Operating Software · www.rolleroassets.com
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
              onClick={() => handleNavigatePage('rollero-os')}
              className="hover:text-slate-900"
            >
              Rollero OS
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
              onClick={() => handleNavigatePage('relay-studio')}
              className="hover:text-slate-900"
            >
              Relay Studio
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePage('rollero-news')}
              className="hover:text-slate-900"
            >
              Rollero Magazine
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePage('omni-flow')}
              className="hover:text-slate-900"
            >
              OmniFlow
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
              onClick={() => handleNavigatePage('contact')}
              className="hover:text-slate-900"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => onOpenPortal(currentPortalProject)}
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

      <SupportChatWidget
        surfaceLabel={
          activePage === 'overview'
            ? 'ROLLERO Assets Website'
            : activePage === 'davi-ecosystem'
              ? 'Davi Ecosystem Preview'
              : activePage === 'omni-flow'
                ? 'OmniFlow Preview'
                : activePage === 'relay-studio'
                  ? 'Relay Studio Preview'
                  : activePage === 'rollero-os'
                    ? 'Rollero OS Preview'
                    : activePage === 'rollero-news'
                      ? 'Rollero Magazine'
                      : activePage === 'about'
                        ? 'About Us'
                        : 'Contact Us'
        }
        userEmail={userEmail}
        userRole={isSignedIn ? 'staff' : 'public'}
        onNavigateContact={() => handleNavigatePage('contact')}
      />
    </div>
  );
}
