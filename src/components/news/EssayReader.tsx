import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, Share2 } from 'lucide-react';
import { Article } from '../../data/rolleroNewsData';
import { EditorialAdSlot } from './EditorialAdSlot';
import { EditorialImage } from './EditorialImage';

interface EssayReaderProps {
  article: Article;
  isSaved: boolean;
  previousArticle?: Article;
  nextArticle?: Article;
  showAds?: boolean;
  onBack: () => void;
  onToggleSave: (id: string) => void;
  onSelectArticle: (article: Article) => void;
  onOpenSponsorModal?: (placement: string) => void;
}

export function EssayReader({
  article,
  isSaved,
  previousArticle,
  nextArticle,
  showAds = true,
  onBack,
  onToggleSave,
  onSelectArticle,
  onOpenSponsorModal,
}: EssayReaderProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      setScrollProgress(progress);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article.id]);

  const handleCopyShare = async () => {
    try {
      const shareUrl = `${window.location.origin}/#essay-${article.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article className="bg-[#F4F6F2]">
      <div aria-hidden="true" className="sticky top-0 h-[2px] bg-[#D9E0D5] z-20">
        <div
          className="h-full bg-[#14532D] origin-left transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>

      <div className="border-b border-[#D9E0D5] bg-[#EAEEE7]">
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#39423B] hover:text-[#171D18] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Front Page</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleSave(article.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-[#FAFBF9] text-[#171D18] border-[#C8D1C3] hover:border-[#9CA897]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isSaved ? 'Saved' : 'Save Essay'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#FAFBF9] text-[#171D18] border border-[#C8D1C3] hover:border-[#9CA897] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#14532D]" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <header className="max-w-5xl mx-auto px-6 pt-12 pb-10 border-b border-[#D9E0D5]">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#525D54] mb-5">
          <span className="font-medium text-[#14532D]">{article.department}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-xs tabular-nums">{article.issueLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{article.publishedDate}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{article.readTimeMinutes} min read</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#171D18] leading-[1.12] max-w-4xl">
          {article.title}
        </h1>

        <p className="mt-5 text-lg sm:text-xl text-[#424D44] leading-relaxed max-w-3xl">
          {article.deck}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#D9E0D5]">
          <div>
            <p className="text-sm font-semibold text-[#171D18]">{article.author}</p>
            <p className="text-xs text-[#525D54] mt-0.5">{article.authorRole}</p>
          </div>
          <p className="text-xs text-[#525D54]">Rollero Magazine · Published by Rollero Assets</p>
        </div>
      </header>

      {article.image && (
        <figure className="max-w-5xl mx-auto px-6 pt-10">
          <EditorialImage
            src={article.image}
            alt={article.imageAlt || article.title}
            aspectClassName="aspect-[16/9]"
          />
          {article.imageCaption && (
            <figcaption className="mt-3 text-xs font-serif italic text-[#525D54]">
              {article.imageCaption}
            </figcaption>
          )}
        </figure>
      )}

      <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-8 max-w-prose">
          {article.sections.map((section, sectionIdx) => (
            <section key={sectionIdx} className={sectionIdx > 0 ? 'mt-10' : ''}>
              {section.heading && (
                <h2 className="font-serif text-2xl font-semibold text-[#171D18] mb-4">
                  {section.heading}
                </h2>
              )}

              {section.paragraphs.map((paragraph, pIdx) => {
                const isOpening = sectionIdx === 0 && pIdx === 0;
                return (
                  <p
                    key={pIdx}
                    className={`text-[17px] leading-[1.82] text-[#283029] ${
                      pIdx > 0 ? 'mt-5' : ''
                    } ${
                      isOpening
                        ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.88] first-letter:text-[#14532D]'
                        : ''
                    }`}
                  >
                    {paragraph}
                  </p>
                );
              })}

              {sectionIdx === 0 && (
                <blockquote className="my-10 py-8 border-y border-[#D9E0D5]">
                  <p className="font-serif italic text-2xl sm:text-[26px] leading-snug text-[#171D18]">
                    “{article.pullQuote}”
                  </p>
                </blockquote>
              )}
            </section>
          ))}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-8 pt-2">
          <div className="border-t border-[#BFC9BA] pt-4">
            <h3 className="text-xs font-semibold tracking-wide text-[#171D18] mb-4">
              Archival Notes &amp; Citations
            </h3>
            <dl className="space-y-5">
              {article.marginNotes.map((note) => (
                <div key={note.refNumber} className="pb-4 border-b border-[#D9E0D5] last:border-b-0">
                  <dt className="flex items-baseline gap-2 text-xs font-medium text-[#171D18] mb-1">
                    <span className="font-mono text-[#14532D] tabular-nums">
                      [{note.refNumber}]
                    </span>
                    <span>{note.label}</span>
                  </dt>
                  <dd className="text-xs leading-relaxed text-[#4E5950]">{note.text}</dd>
                </div>
              ))}
            </dl>
          </div>

          {article.assetBenchmark && (
            <div className="bg-[#FAFBF9] border border-[#D9E0D5] p-5">
              <h3 className="text-xs font-semibold text-[#171D18] mb-4">
                {article.assetBenchmark.title}
              </h3>
              <dl className="divide-y divide-[#D9E0D5]">
                {article.assetBenchmark.rows.map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex items-baseline justify-between gap-4 text-xs"
                  >
                    <dt className="text-[#4E5950]">{row.label}</dt>
                    <dd className="font-mono font-medium text-[#171D18] tabular-nums whitespace-nowrap">
                      {row.value} <span className="text-[#525D54]">{row.unit}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[11px] text-[#525D54] leading-relaxed">
                Source: Rollero Assets Stewardship Research Desk.
              </p>
            </div>
          )}
        </aside>
      </div>

      {showAds && onOpenSponsorModal && (
        <div className="border-t border-[#D9E0D5] bg-[#EAEEE7]">
          <div className="max-w-5xl mx-auto px-6 py-8">
            <EditorialAdSlot variant="inline-reader" onOpenSponsorModal={onOpenSponsorModal} />
          </div>
        </div>
      )}

      <nav aria-label="Essay pagination" className="border-t border-[#D9E0D5] bg-[#EAEEE7]">
        <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div>
            {previousArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(previousArticle)}
                className="group text-left cursor-pointer block w-full"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[#525D54] mb-2">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous Essay</span>
                </span>
                <p className="font-serif text-lg font-medium text-[#171D18] group-hover:text-[#14532D] transition-colors">
                  {previousArticle.title}
                </p>
              </button>
            )}
          </div>
          <div className="sm:text-right">
            {nextArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(nextArticle)}
                className="group text-left sm:text-right cursor-pointer block w-full"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[#525D54] mb-2 sm:justify-end">
                  <span>Next Essay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <p className="font-serif text-lg font-medium text-[#171D18] group-hover:text-[#14532D] transition-colors">
                  {nextArticle.title}
                </p>
              </button>
            )}
          </div>
        </div>
      </nav>
    </article>
  );
}
