import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NewsHeaderProps {
  savedCount: number;
  allowFeatures: boolean;
  allowDispatches: boolean;
  allowArchive: boolean;
  stickyTopOffsetClass?: string;
  onNavigateHome: (sectionId?: string) => void;
  onOpenReadingList: () => void;
  onOpenSubscribe: () => void;
}

export function NewsHeader({
  savedCount,
  allowFeatures,
  allowDispatches,
  allowArchive,
  stickyTopOffsetClass = 'top-0',
  onNavigateHome,
  onOpenReadingList,
  onOpenSubscribe,
}: NewsHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header
      className={`sticky ${stickyTopOffsetClass} z-20 bg-[#F4F6F2]/95 backdrop-blur-sm border-b border-[#D9E0D5]`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleLinkClick()}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#171D18] hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          Rollero Magazine
        </button>

        <nav
          aria-label="Rollero Magazine navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525D54]"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('lead-story')}
            className="hover:text-[#171D18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Current Issue
          </button>
          {allowFeatures && (
            <button
              type="button"
              onClick={() => handleLinkClick('features')}
              className="hover:text-[#171D18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
            </button>
          )}
          {allowDispatches && (
            <button
              type="button"
              onClick={() => handleLinkClick('dispatches')}
              className="hover:text-[#171D18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Dispatches
            </button>
          )}
          {allowArchive && (
            <button
              type="button"
              onClick={() => handleLinkClick('archive')}
              className="hover:text-[#171D18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Archive
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenReadingList();
            }}
            className="hover:text-[#171D18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            Reading List ({savedCount})
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSubscribe}
            className="px-4 py-2 text-sm font-medium text-white bg-[#14532D] hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            Dispatch Prefs
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close magazine menu' : 'Open magazine menu'}
            className="md:hidden p-2 text-[#39423B] hover:text-[#171D18] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#D9E0D5] bg-[#F4F6F2] px-6 py-4 flex flex-col gap-3 text-sm font-medium text-[#39423B]">
          <button
            type="button"
            onClick={() => handleLinkClick('lead-story')}
            className="text-left py-2 hover:text-[#171D18]"
          >
            Current Issue
          </button>
          {allowFeatures && (
            <button
              type="button"
              onClick={() => handleLinkClick('features')}
              className="text-left py-2 hover:text-[#171D18]"
            >
              Features
            </button>
          )}
          {allowDispatches && (
            <button
              type="button"
              onClick={() => handleLinkClick('dispatches')}
              className="text-left py-2 hover:text-[#171D18]"
            >
              Dispatches
            </button>
          )}
          {allowArchive && (
            <button
              type="button"
              onClick={() => handleLinkClick('archive')}
              className="text-left py-2 hover:text-[#171D18]"
            >
              Archive
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenReadingList();
            }}
            className="text-left py-2 hover:text-[#171D18] tabular-nums"
          >
            Reading List ({savedCount})
          </button>
        </div>
      )}
    </header>
  );
}
