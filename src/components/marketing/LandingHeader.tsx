import { MarketingPageId } from '../../utils/domainRouting';

export type { MarketingPageId };

interface LandingHeaderProps {
  activePage: MarketingPageId;
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
  onOpenPortal: () => void;
  isSignedIn: boolean;
}

const NAV_ITEMS: { id: MarketingPageId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'rollero-os', label: 'Rollero OS' },
  { id: 'davi-ecosystem', label: 'Davi Ecosystem' },
  { id: 'relay-studio', label: 'Relay Studio' },
  { id: 'rollero-news', label: 'Rollero Magazine' },
  { id: 'omni-flow', label: 'OmniFlow' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact Us' },
];

export function LandingHeader({
  activePage,
  onNavigatePage,
  onOpenPortal,
  isSignedIn,
}: LandingHeaderProps) {
  const isNavActive = (page: MarketingPageId) => activePage === page;

  const linkClass = (page: MarketingPageId) =>
    `text-[13px] transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 cursor-pointer ${
      isNavActive(page)
        ? 'text-slate-900 font-semibold underline'
        : 'text-slate-600 hover:text-slate-900 hover:underline font-medium'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => onNavigatePage('overview')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          ROLLERO Assets
        </button>

        {/* Zone 2: Horizontal navigation links across the top (Rollero OS before About Us + Contact Us) */}
        <nav
          className="hidden min-[1080px]:flex items-center gap-4 xl:gap-5"
          aria-label="Primary marketing navigation"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigatePage(item.id)}
              className={linkClass(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex items-center px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {isSignedIn ? 'Open Portal' : 'Portal Sign In'}
          </button>
        </div>
      </div>

      {/* Narrow-viewport horizontal strip across the top (no dropdown menu) */}
      <nav
        className="min-[1080px]:hidden border-t border-slate-200 bg-slate-50/90 px-4 sm:px-6"
        aria-label="Primary marketing links"
      >
        <div className="max-w-[1280px] mx-auto flex items-center md:justify-center gap-4 sm:gap-5 py-2.5 overflow-x-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigatePage(item.id)}
              className={linkClass(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
