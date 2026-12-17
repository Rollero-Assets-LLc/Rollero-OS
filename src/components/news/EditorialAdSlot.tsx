import { useEffect, useRef } from 'react';
import { ArrowUpRight, Megaphone } from 'lucide-react';

export type EditorialAdVariant = 'leaderboard' | 'banner' | 'inline-reader';

interface EditorialAdSlotProps {
  variant: EditorialAdVariant;
  adClientId?: string;
  adSlotId?: string;
  onOpenSponsorModal: (defaultPlacement: string) => void;
}

interface AdUnitConfig {
  placementLabel: string;
  disclosure: string;
  sponsorName: string;
  headline: string;
  body: string;
  ctaLabel: string;
}

const AD_UNIT_CONFIG: Record<EditorialAdVariant, AdUnitConfig> = {
  leaderboard: {
    placementLabel: 'Top Issue Leaderboard ($4,500 / issue)',
    disclosure: 'Advertisement · Partner Spotlight',
    sponsorName: 'Davi Ecosystem',
    headline: 'Autonomous Property Accounting & Enterprise Vendor Ledgers',
    body: 'Eliminate manual dispatch bottlenecks across multi-site commercial portfolios with deterministic audit trails and automated maintenance workflows.',
    ctaLabel: 'Advertise in Rollero Magazine',
  },
  banner: {
    placementLabel: 'Mid-Issue Display Banner ($2,800 / issue)',
    disclosure: 'Advertisement · Infrastructure Partner',
    sponsorName: 'OmniFlow Automation Systems',
    headline: 'Machine-Speed Compliance & Process Routing for Asset Operators',
    body: 'Built for industrial operators, institutional treasuries, and technical founders scaling multi-jurisdiction execution.',
    ctaLabel: 'Sponsor an Issue',
  },
  'inline-reader': {
    placementLabel: 'Reader Essay Placement ($3,200 / issue)',
    disclosure: 'Sponsorship · Commercial Media Desk',
    sponsorName: 'Rollero Magazine Advertising',
    headline: 'Reach Institutional Allocators, Founders & AI Infrastructure Builders',
    body: 'Full digital dispatches are published free for all readers worldwide, underwritten by direct partner sponsorships and our Zurich print edition.',
    ctaLabel: 'Request Media Kit & Rates',
  },
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function EditorialAdSlot({
  variant,
  adClientId = '',
  adSlotId = '',
  onOpenSponsorModal,
}: EditorialAdSlotProps) {
  const config = AD_UNIT_CONFIG[variant];
  const resolvedClient = adClientId.trim();
  const resolvedSlot = adSlotId.trim();
  const isProgrammaticConfigured = Boolean(resolvedClient && resolvedSlot);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!isProgrammaticConfigured || pushedRef.current) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-adsbygoogle-client="${resolvedClient}"]`
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        resolvedClient
      )}`;
      script.crossOrigin = 'anonymous';
      script.setAttribute('data-adsbygoogle-client', resolvedClient);
      document.head.appendChild(script);
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore ad blocker errors
    }
  }, [resolvedClient, isProgrammaticConfigured]);

  if (isProgrammaticConfigured) {
    return (
      <aside aria-label="Advertisement" className="w-full">
        <div className="bg-[#FAFBF9] border border-[#D9E0D5] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[#D9E0D5]">
            <span className="text-[11px] font-medium tracking-wider uppercase text-[#525D54]">
              Advertisement
            </span>
            <button
              type="button"
              onClick={() => onOpenSponsorModal(config.placementLabel)}
              className="text-[11px] font-medium text-[#14532D] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Advertise with us
            </button>
          </div>
          <ins
            className="adsbygoogle block w-full min-h-[90px]"
            data-ad-client={resolvedClient}
            data-ad-slot={resolvedSlot}
            data-ad-format={variant === 'leaderboard' ? 'horizontal' : 'auto'}
            data-full-width-responsive="true"
          />
        </div>
      </aside>
    );
  }

  return (
    <aside aria-label={`Sponsored placement: ${config.sponsorName}`} className="w-full">
      <div className="bg-[#FAFBF9] border border-[#D9E0D5] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#D9E0D5]">
          <span className="text-[11px] font-medium tracking-wider uppercase text-[#525D54]">
            {config.disclosure}
          </span>
          <span className="font-mono text-[11px] text-[#525D54]">{config.sponsorName}</span>
        </div>

        <div className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="max-w-3xl">
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#171D18] leading-snug">
              {config.headline}
            </h3>
            <p className="mt-1.5 text-sm text-[#4E5950] leading-relaxed">{config.body}</p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenSponsorModal(config.placementLabel)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#EAEEE7] text-[#171D18] border border-[#C8D1C3] hover:border-[#14532D] hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{config.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
