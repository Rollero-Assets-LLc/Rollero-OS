import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  FilePenLine,
  Lock,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  ARTICLES,
  Article,
  DEPARTMENTS,
  Department,
  EditorEssay,
  editorEssayToArticle,
  ISSUES,
} from '../../data/rolleroNewsData';
import { OverseenAsset } from '../../types/governance';
import { EditorialAdSlot } from './EditorialAdSlot';
import { EditorialImage } from './EditorialImage';
import { EssayReader } from './EssayReader';
import { NewsHeader } from './NewsHeader';
import {
  EditorEssayModal,
  ReadingListModal,
  SponsorInquiryModal,
  SponsorInquiryRecord,
  SubscribeModal,
  SubscriptionRecord,
} from './NewsModals';

const STORAGE_SAVED_KEY = 'rollero_magazine_saved_ids';
const STORAGE_SUB_KEY = 'rollero_magazine_subscription';
const STORAGE_EDITOR_ESSAYS_KEY = 'rollero_magazine_editor_essays';
const STORAGE_SPONSOR_INQUIRIES_KEY = 'rollero_magazine_sponsor_inquiries';

export interface RolleroNewsPortalProps {
  accessLevel: 'public-free' | 'level-1-staff' | 'level-2-client';
  userEmail: string;
  roleLabel: string;
  organizationName?: string;
  canEditEditorial: boolean;
  enabledModules: string[];
  connectionStatus?: OverseenAsset['connectionStatus'];
  provisionedReaderCount?: number;
  embedMode?: 'standalone' | 'workspace';
  stickyHeaderOffsetClass?: string;
  showAds?: boolean;
  onOpenOnboarding?: () => void;
}

export function RolleroNewsPortal({
  accessLevel,
  userEmail,
  roleLabel,
  organizationName,
  canEditEditorial,
  enabledModules,
  connectionStatus = 'Connected',
  provisionedReaderCount = 0,
  embedMode = 'standalone',
  stickyHeaderOffsetClass = 'top-0',
  showAds = true,
  onOpenOnboarding,
}: RolleroNewsPortalProps) {
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | 'All'>('All');
  const [selectedRegion, setSelectedRegion] = useState<
    'All' | 'Palo Alto' | 'Europe & Nordics' | 'Asia-Pacific' | 'Global'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIssueId, setSelectedIssueId] = useState<string>(ISSUES[0].id);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [subscription, setSubscription] = useState<SubscriptionRecord | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SUB_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [customEditorEssays, setCustomEditorEssays] = useState<Record<string, EditorEssay>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_EDITOR_ESSAYS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [readingListOpen, setReadingListOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [editorModalIssueId, setEditorModalIssueId] = useState<string | null>(null);
  const [sponsorModalPlacement, setSponsorModalPlacement] = useState<string | null>(null);

  const handleRecordSponsorInquiry = (record: SponsorInquiryRecord) => {
    try {
      const raw = localStorage.getItem(STORAGE_SPONSOR_INQUIRIES_KEY);
      const existing: SponsorInquiryRecord[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        STORAGE_SPONSOR_INQUIRIES_KEY,
        JSON.stringify([record, ...existing].slice(0, 25))
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      if (subscription) {
        localStorage.setItem(STORAGE_SUB_KEY, JSON.stringify(subscription));
      } else {
        localStorage.removeItem(STORAGE_SUB_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [subscription]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EDITOR_ESSAYS_KEY, JSON.stringify(customEditorEssays));
    } catch {
      // Ignore storage quota errors
    }
  }, [customEditorEssays]);

  const moduleSet = useMemo(() => new Set(enabledModules), [enabledModules]);
  const allowFeatures = moduleSet.has('NEWS-CURRENT');
  const allowAiDesk = moduleSet.has('NEWS-AI');
  const allowDispatches = moduleSet.has('NEWS-DISPATCH');
  const allowArchive = moduleSet.has('NEWS-ARCHIVE');
  const allowEditorial = moduleSet.has('NEWS-EDITORIAL');
  const effectiveCanEdit = canEditEditorial && allowEditorial;

  const editorEssayArticles = useMemo(
    () => ISSUES.map((issue) => editorEssayToArticle(issue, customEditorEssays[issue.id])),
    [customEditorEssays]
  );

  const allReadableArticles = useMemo(
    () => [...editorEssayArticles, ...ARTICLES],
    [editorEssayArticles]
  );

  const leadArticle = useMemo(
    () => ARTICLES.find((a) => a.tier === 'lead') || ARTICLES[0],
    []
  );

  const currentIssue = ISSUES[0];
  const currentIssueEditorEssay = useMemo(
    () => editorEssayToArticle(currentIssue, customEditorEssays[currentIssue.id]),
    [currentIssue, customEditorEssays]
  );

  const featureArticles = useMemo(() => ARTICLES.filter((a) => a.tier === 'feature'), []);

  const aiRegionalArticles = useMemo(
    () =>
      ARTICLES.filter(
        (a) =>
          a.department === 'AI & Computing' &&
          (selectedRegion === 'All' || a.region === selectedRegion)
      ),
    [selectedRegion]
  );

  const filteredDirectoryArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARTICLES.filter((article) => {
      const matchesDept = selectedDepartment === 'All' || article.department === selectedDepartment;
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.deck.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q) ||
        article.department.toLowerCase().includes(q) ||
        (article.region && article.region.toLowerCase().includes(q));
      return matchesDept && matchesQuery;
    });
  }, [selectedDepartment, searchQuery]);

  const activeArticle = useMemo(
    () => allReadableArticles.find((a) => a.id === activeArticleId) || null,
    [allReadableArticles, activeArticleId]
  );

  const activeIssue = useMemo(
    () => ISSUES.find((issue) => issue.id === selectedIssueId) || ISSUES[0],
    [selectedIssueId]
  );

  const activeIssueEditorArticle = useMemo(
    () => editorEssayToArticle(activeIssue, customEditorEssays[activeIssue.id]),
    [activeIssue, customEditorEssays]
  );

  const activeIssueArticles = useMemo(
    () => ARTICLES.filter((a) => a.issueId === activeIssue.id),
    [activeIssue.id]
  );

  const savedArticles = useMemo(
    () => allReadableArticles.filter((a) => savedIds.includes(a.id)),
    [allReadableArticles, savedIds]
  );

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleOpenArticle = (article: Article) => {
    setActiveArticleId(article.id);
  };

  const handleNavigateHome = (sectionId?: string) => {
    setActiveArticleId(null);
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const activeIndex = activeArticle
    ? allReadableArticles.findIndex((a) => a.id === activeArticle.id)
    : -1;
  const previousArticle = activeIndex > 0 ? allReadableArticles[activeIndex - 1] : undefined;
  const nextArticle =
    activeIndex >= 0 && activeIndex < allReadableArticles.length - 1
      ? allReadableArticles[activeIndex + 1]
      : undefined;

  if (connectionStatus === 'Paused' && accessLevel === 'level-2-client') {
    return (
      <div className="min-h-[60vh] bg-[#F4F6F2] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#FAFBF9] border border-[#D9E0D5] p-8 text-center space-y-3">
          <Lock className="w-6 h-6 text-[#14532D] mx-auto" />
          <h2 className="font-serif text-xl font-semibold text-[#171D18]">
            Rollero Magazine Access Paused
          </h2>
          <p className="text-xs text-[#4E5950] leading-relaxed">
            Distribution of RolleroNews is currently paused by ROLLERO Assets governance for your
            organization seat (<span className="font-mono">{userEmail}</span>). Contact your Rollero
            OS administrator to resume access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col bg-[#F4F6F2] text-[#171D18] ${
        embedMode === 'workspace' ? 'border border-slate-200 rounded-lg overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Rollero OS Access Control Governance Strip (authenticated workspace / staff / corporate seats only) */}
      {accessLevel !== 'public-free' && (
        <div className="bg-[#171D18] text-[#F4F6F2] border-b border-[#2D382F] px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="font-medium text-white">Rollero OS Protected Application</span>
              <span className="text-[#6B776D]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#C8D1C3]">
                {accessLevel === 'level-1-staff'
                  ? 'Level 1 Staff Oversight'
                  : `Level 2 Client (${organizationName})`}
              </span>
              <span className="text-[#6B776D]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-[#E2E8DF]">{roleLabel}</span>
              {connectionStatus === 'Paused' && (
                <span className="text-amber-300 font-medium ml-1">
                  (Client Access Currently Paused in Linked Assets)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {accessLevel === 'level-1-staff' && (
                <>
                  <span className="inline-flex items-center gap-1.5 text-[#C8D1C3]">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{provisionedReaderCount} provisioned seats</span>
                  </span>
                  {onOpenOnboarding && (
                    <button
                      type="button"
                      onClick={onOpenOnboarding}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#14532D] hover:bg-[#1B6B3B] text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Manage Client Access
                    </button>
                  )}
                </>
              )}
              {accessLevel === 'level-2-client' && (
                <span className="text-[#C8D1C3] font-mono">{userEmail}</span>
              )}
            </div>
          </div>
        </div>
      )}

      <NewsHeader
        savedCount={savedIds.length}
        allowFeatures={allowFeatures}
        allowDispatches={allowDispatches}
        allowArchive={allowArchive}
        stickyTopOffsetClass={stickyHeaderOffsetClass}
        onNavigateHome={handleNavigateHome}
        onOpenReadingList={() => setReadingListOpen(true)}
        onOpenSubscribe={() => setSubscribeOpen(true)}
      />

      {activeArticle ? (
        <main className="flex-1">
          <EssayReader
            article={activeArticle}
            isSaved={savedIds.includes(activeArticle.id)}
            previousArticle={previousArticle}
            nextArticle={nextArticle}
            showAds={showAds}
            onBack={() => handleNavigateHome()}
            onToggleSave={toggleSave}
            onSelectArticle={handleOpenArticle}
            onOpenSponsorModal={(placement) => setSponsorModalPlacement(placement)}
          />
        </main>
      ) : (
        <main className="flex-1">
          {/* Broadsheet Edition Strip */}
          <div className="border-b border-[#D9E0D5] bg-[#EAEEE7]">
            <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4E5950]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#171D18]">Rollero Magazine</span>
                <span aria-hidden="true">·</span>
                <span>A Subsidiary of Rollero Assets</span>
                <span aria-hidden="true">·</span>
                <span>Free Open Digital Edition</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 tabular-nums">
                <span className="font-mono">{ISSUES[0].volumeLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{ISSUES[0].seasonLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Denver · Zurich · New York</span>
                {showAds && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSponsorModalPlacement('Top Issue Leaderboard ($4,500 / issue)')
                      }
                      className="font-medium text-[#14532D] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Advertise
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Tier 1: Lead Feature Story */}
          <section
            id="lead-story"
            className="bg-gradient-to-b from-[#ECEFE9] to-[#F4F6F2] border-b border-[#D9E0D5]"
          >
            <div className="max-w-7xl mx-auto px-6 pt-10 pb-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                <div className="lg:col-span-7 flex flex-col">
                  <button
                    type="button"
                    onClick={() => handleOpenArticle(leadArticle)}
                    className="group block text-left w-full flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
                  >
                    <EditorialImage
                      src={leadArticle.image}
                      alt={leadArticle.imageAlt || leadArticle.title}
                      aspectClassName="aspect-[16/9] lg:h-full lg:min-h-[420px]"
                    />
                  </button>
                  {leadArticle.imageCaption && (
                    <p className="mt-3 text-xs font-serif italic text-[#525D54]">
                      {leadArticle.imageCaption}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525D54] mb-4">
                      <span className="font-medium text-[#14532D]">{leadArticle.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>Cover Essay</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{leadArticle.readTimeMinutes} min read</span>
                    </div>

                    <h1 className="font-serif text-[clamp(2.1rem,3.4vw,3.15rem)] font-semibold tracking-tight text-[#171D18] leading-[1.1]">
                      <button
                        type="button"
                        onClick={() => handleOpenArticle(leadArticle)}
                        className="text-left hover:text-[#14532D] transition-colors cursor-pointer"
                      >
                        {leadArticle.title}
                      </button>
                    </h1>

                    <p className="mt-5 text-base sm:text-lg text-[#424D44] leading-relaxed">
                      {leadArticle.deck}
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-[#D9E0D5]">
                    <div className="text-xs text-[#525D54] mb-4">
                      <span>By </span>
                      <span className="font-medium text-[#171D18]">{leadArticle.author}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{leadArticle.publishedDate}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenArticle(leadArticle)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Read Cover Essay</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSave(leadArticle.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          savedIds.includes(leadArticle.id)
                            ? 'border-[#14532D] text-[#14532D] bg-[#14532D]/5'
                            : 'bg-[#FAFBF9] border-[#C8D1C3] text-[#283029] hover:border-[#9CA897]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                        <span>{savedIds.includes(leadArticle.id) ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Opening Editor's Essay Band */}
          {allowEditorial && (
            <section id="editor-essay" className="bg-[#FAFBF9] border-b border-[#D9E0D5]">
              <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#525D54]">
                    <span className="font-medium text-[#14532D]">From the Editor</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{currentIssue.volumeLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {currentIssueEditorEssay.readTimeMinutes} min read
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171D18] leading-snug">
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(currentIssueEditorEssay)}
                      className="text-left hover:text-[#14532D] transition-colors cursor-pointer"
                    >
                      {currentIssueEditorEssay.title}
                    </button>
                  </h2>

                  <p className="text-sm text-[#4E5950] leading-relaxed">
                    {currentIssueEditorEssay.deck}
                  </p>

                  <p className="text-xs text-[#525D54] pt-1">
                    <span className="font-medium text-[#171D18]">
                      {currentIssueEditorEssay.author}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{currentIssueEditorEssay.authorRole}</span>
                  </p>
                </div>

                <div className="lg:col-span-8 lg:pl-8 lg:border-l lg:border-[#D9E0D5]">
                  <p className="text-[16px] leading-[1.8] text-[#283029] first-letter:text-4xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:leading-[0.9] first-letter:text-[#14532D]">
                    {currentIssueEditorEssay.sections[0]?.paragraphs[0]}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#D9E0D5] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenArticle(currentIssueEditorEssay)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Read Editor&apos;s Essay</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {effectiveCanEdit && (
                        <button
                          type="button"
                          onClick={() => setEditorModalIssueId(currentIssue.id)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-[#C8D1C3] text-[#283029] hover:border-[#9CA897] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <FilePenLine className="w-3.5 h-3.5" />
                          <span>Edit Essay for Issues</span>
                        </button>
                      )}
                    </div>

                    <span className="text-xs text-[#525D54]">
                      Included in {currentIssue.volumeLabel} ({currentIssue.seasonLabel})
                    </span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {showAds && (
            <div className="bg-[#EAEEE7] border-b border-[#D9E0D5]">
              <div className="max-w-7xl mx-auto px-6 py-8">
                <EditorialAdSlot
                  variant="leaderboard"
                  onOpenSponsorModal={(placement) => setSponsorModalPlacement(placement)}
                />
              </div>
            </div>
          )}

          {/* Tier 2: Featured Essays */}
          {allowFeatures && (
            <section id="features" className="max-w-7xl mx-auto px-6 py-14 border-b border-[#D9E0D5]">
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-9">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171D18]">
                    Winter Issue Features &amp; AI Technology
                  </h2>
                  <p className="text-sm text-[#4E5950] mt-1">
                    Field reporting across frontier AI computing, silicon photonics, robotics,
                    maritime trade, and natural capital.
                  </p>
                </div>
                <span className="font-mono text-xs text-[#525D54] tabular-nums">
                  {ISSUES[0].volumeLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-12">
                {featureArticles.map((article) => {
                  const isSaved = savedIds.includes(article.id);
                  return (
                    <article key={article.id} className="flex flex-col justify-between group">
                      <div>
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(article)}
                          className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
                        >
                          <EditorialImage
                            src={article.image}
                            alt={article.imageAlt || article.title}
                            aspectClassName="aspect-[4/3]"
                          />
                        </button>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#525D54]">
                          <span className="font-medium text-[#14532D]">{article.department}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{article.readTimeMinutes} min read</span>
                        </div>

                        <h3 className="mt-2 font-serif text-xl font-semibold text-[#171D18] leading-snug">
                          <button
                            type="button"
                            onClick={() => handleOpenArticle(article)}
                            className="text-left group-hover:text-[#14532D] transition-colors cursor-pointer"
                          >
                            {article.title}
                          </button>
                        </h3>

                        <p className="mt-2.5 text-sm text-[#4E5950] leading-relaxed">
                          {article.deck}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#D9E0D5] flex items-center justify-between gap-3">
                        <span className="text-xs text-[#4E5950]">{article.author}</span>
                        <button
                          type="button"
                          onClick={() => toggleSave(article.id)}
                          aria-label={
                            isSaved
                              ? `Remove ${article.title} from reading list`
                              : `Save ${article.title} to reading list`
                          }
                          className={`p-2 border transition-colors cursor-pointer ${
                            isSaved
                              ? 'border-[#14532D] text-[#14532D] bg-[#14532D]/5'
                              : 'bg-[#FAFBF9] border-[#D9E0D5] text-[#525D54] hover:text-[#171D18] hover:border-[#BFC9BA]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Palo Alto & Global AI Industry Desk */}
          {allowAiDesk && (
            <section id="ai-desk" className="bg-[#FAFBF9] border-b border-[#D9E0D5]">
              <div className="max-w-7xl mx-auto px-6 py-14">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                  <div>
                    <p className="text-xs font-medium text-[#14532D] mb-1.5">
                      Global AI Industry Briefing
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171D18]">
                      Palo Alto &amp; International AI Tech Dispatches
                    </h2>
                    <p className="text-sm text-[#4E5950] mt-1 max-w-2xl">
                      Reporting on enterprise AI consolidation and machine-speed defense out of Palo
                      Alto, Europe&apos;s €20B Gigafactory buildout, and East Asia&apos;s HBM and
                      robotic lab ecosystems.
                    </p>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Filter AI dispatches by region"
                    className="flex flex-wrap items-center gap-1 p-1 bg-[#EAEEE7] border border-[#D9E0D5]"
                  >
                    {(['All', 'Palo Alto', 'Europe & Nordics', 'Asia-Pacific', 'Global'] as const).map(
                      (regionOption) => (
                        <button
                          key={regionOption}
                          type="button"
                          role="tab"
                          aria-selected={selectedRegion === regionOption}
                          onClick={() => setSelectedRegion(regionOption)}
                          className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            selectedRegion === regionOption
                              ? 'bg-white text-[#14532D] border border-[#C8D1C3]'
                              : 'text-[#4E5950] hover:text-[#171D18]'
                          }`}
                        >
                          {regionOption === 'All' ? 'All Regions' : regionOption}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {aiRegionalArticles.map((article) => {
                    const isSaved = savedIds.includes(article.id);
                    return (
                      <article
                        key={article.id}
                        className="bg-[#F4F6F2] border border-[#D9E0D5] p-6 flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525D54] mb-3">
                            <span className="font-medium text-[#14532D]">
                              {article.region || 'Global'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{article.issueLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{article.readTimeMinutes} min read</span>
                          </div>

                          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#171D18] leading-snug">
                            <button
                              type="button"
                              onClick={() => handleOpenArticle(article)}
                              className="text-left group-hover:text-[#14532D] transition-colors cursor-pointer"
                            >
                              {article.title}
                            </button>
                          </h3>

                          <p className="mt-2.5 text-sm text-[#4E5950] leading-relaxed">
                            {article.deck}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#D9E0D5] flex items-center justify-between gap-3">
                          <span className="text-xs text-[#4E5950]">{article.author}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenArticle(article)}
                              className="text-xs font-medium text-[#14532D] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                            >
                              Read Briefing
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSave(article.id)}
                              aria-label={
                                isSaved
                                  ? `Remove ${article.title} from reading list`
                                  : `Save ${article.title} to reading list`
                              }
                              className={`p-1.5 border transition-colors cursor-pointer ${
                                isSaved
                                  ? 'border-[#14532D] text-[#14532D] bg-[#14532D]/5'
                                  : 'bg-white border-[#D9E0D5] text-[#525D54] hover:text-[#171D18]'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {showAds && (
            <div className="bg-[#EAEEE7] border-b border-[#D9E0D5]">
              <div className="max-w-7xl mx-auto px-6 py-8">
                <EditorialAdSlot
                  variant="banner"
                  onOpenSponsorModal={(placement) => setSponsorModalPlacement(placement)}
                />
              </div>
            </div>
          )}

          {/* Tier 3: Dispatches & Department Index */}
          {allowDispatches && (
            <section
              id="dispatches"
              className="max-w-7xl mx-auto px-6 py-14 border-b border-[#D9E0D5]"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171D18]">
                    Department Index &amp; Dispatches
                  </h2>
                  <p className="text-sm text-[#4E5950] mt-1">
                    Browse essays, AI compute briefs, and archival reports across Rollero Magazine
                    desks.
                  </p>
                </div>

                <div className="relative w-full lg:w-72">
                  <Search className="w-4 h-4 text-[#6B776D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search essays or authors..."
                    aria-label="Search essays or authors"
                    className="w-full pl-10 pr-9 py-2 text-sm border border-[#C8D1C3] bg-[#FAFBF9] text-[#171D18] focus:outline-none focus:border-[#14532D]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search query"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B776D] hover:text-[#171D18] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Filter essays by department"
                className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EAEEE7] border border-[#D9E0D5] mb-8"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedDepartment === 'All'}
                  onClick={() => setSelectedDepartment('All')}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDepartment === 'All'
                      ? 'bg-[#FAFBF9] text-[#171D18] border border-[#C8D1C3]'
                      : 'text-[#4E5950] hover:text-[#171D18]'
                  }`}
                >
                  All Departments
                </button>
                {DEPARTMENTS.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    role="tab"
                    aria-selected={selectedDepartment === dept}
                    onClick={() => setSelectedDepartment(dept)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedDepartment === dept
                        ? 'bg-[#FAFBF9] text-[#14532D] border border-[#C8D1C3]'
                        : 'text-[#4E5950] hover:text-[#171D18]'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>

              {filteredDirectoryArticles.length === 0 ? (
                <div className="py-12 px-6 border border-[#D9E0D5] bg-[#EAEEE7] text-center">
                  <p className="font-serif text-lg text-[#171D18]">
                    No essays match your current filter.
                  </p>
                  <p className="text-sm text-[#4E5950] mt-1">
                    Adjust the department selection or clear your search term to view the full
                    index.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDepartment('All');
                      setSearchQuery('');
                    }}
                    className="mt-4 px-4 py-2 text-xs font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#D9E0D5] border-y border-[#D9E0D5]">
                  {filteredDirectoryArticles.map((article) => {
                    const isSaved = savedIds.includes(article.id);
                    return (
                      <div
                        key={article.id}
                        className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center"
                      >
                        <div className="lg:col-span-3 flex flex-wrap items-center gap-2 text-xs text-[#525D54]">
                          <span className="font-medium text-[#14532D]">{article.department}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{article.issueLabel}</span>
                        </div>

                        <div className="lg:col-span-6">
                          <button
                            type="button"
                            onClick={() => handleOpenArticle(article)}
                            className="text-left group cursor-pointer block"
                          >
                            <h3 className="font-serif text-lg sm:text-xl font-medium text-[#171D18] group-hover:text-[#14532D] transition-colors">
                              {article.title}
                            </h3>
                            <p className="text-sm text-[#4E5950] mt-1 line-clamp-1">
                              {article.deck}
                            </p>
                          </button>
                        </div>

                        <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-4">
                          <span className="text-xs text-[#525D54] tabular-nums whitespace-nowrap">
                            {article.author} · {article.readTimeMinutes} min
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSave(article.id)}
                            aria-label={
                              isSaved
                                ? `Remove ${article.title} from reading list`
                                : `Save ${article.title} to reading list`
                            }
                            className={`p-2 border transition-colors shrink-0 cursor-pointer ${
                              isSaved
                                ? 'border-[#14532D] text-[#14532D] bg-[#14532D]/5'
                                : 'bg-[#FAFBF9] border-[#D9E0D5] text-[#525D54] hover:text-[#171D18] hover:border-[#BFC9BA]'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Print Editions & Quarterly Archive */}
          {allowArchive && (
            <section id="archive" className="bg-[#EAEEE7] border-b border-[#D9E0D5]">
              <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                  <div className="lg:col-span-5">
                    <EditorialImage
                      src="/assets/rollero-news/issue_print_edition_1797395278283.jpg"
                      alt="Rollero Magazine print monograph and linen-bound archival volume on honed limestone"
                      aspectClassName="aspect-[3/4]"
                    />
                    <p className="mt-3 text-xs font-serif italic text-[#525D54]">
                      Fig. 8 — Smyth-sewn quarterly print edition distributed to Rollero Assets
                      partners and library subscribers.
                    </p>
                  </div>

                  <div className="lg:col-span-7">
                    <p className="text-xs font-medium text-[#14532D]">
                      Quarterly Print &amp; Monograph Archive
                    </p>
                    <h2 className="font-serif text-3xl font-semibold text-[#171D18] mt-2">
                      Back Issues &amp; Editorial Editions
                    </h2>
                    <p className="text-sm text-[#4E5950] mt-2 leading-relaxed max-w-2xl">
                      Every quarterly volume of Rollero Magazine opens with a dedicated
                      Editor&apos;s Essay and is archived in full digital prose alongside our Zurich
                      print edition.
                    </p>

                    <div className="mt-7 flex flex-wrap gap-2">
                      {ISSUES.map((issue) => {
                        const isSelected = issue.id === activeIssue.id;
                        return (
                          <button
                            key={issue.id}
                            type="button"
                            onClick={() => setSelectedIssueId(issue.id)}
                            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                              isSelected
                                ? 'bg-[#171D18] text-white border-[#171D18]'
                                : 'bg-[#FAFBF9] text-[#39423B] border-[#C8D1C3] hover:border-[#9CA897]'
                            }`}
                          >
                            {issue.volumeLabel} · {issue.seasonLabel}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 bg-[#FAFBF9] border border-[#D9E0D5] p-6 sm:p-8">
                      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-[#D9E0D5]">
                        <div>
                          <span className="font-mono text-xs text-[#525D54] tabular-nums">
                            {activeIssue.volumeLabel} · {activeIssue.seasonLabel}
                          </span>
                          <h3 className="font-serif text-2xl font-semibold text-[#171D18] mt-1">
                            {activeIssue.title}
                          </h3>
                        </div>
                        <span className="font-mono text-xs text-[#4E5950] tabular-nums">
                          {activeIssue.pageCount} Pages
                        </span>
                      </div>

                      <p className="mt-4 text-sm text-[#39423B] leading-relaxed">
                        {activeIssue.editorNote}
                      </p>

                      <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#D9E0D5] text-xs">
                        <div>
                          <dt className="text-[#525D54]">Primary Inquiry</dt>
                          <dd className="font-medium text-[#171D18] mt-0.5">
                            {activeIssue.featuredTheme}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#525D54]">Print Production</dt>
                          <dd className="font-medium text-[#171D18] mt-0.5">
                            {activeIssue.printSpec}
                          </dd>
                        </div>
                      </dl>

                      {allowEditorial && (
                        <div className="mt-5 p-4 bg-[#F4F6F2] border border-[#D9E0D5]">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-medium text-[#14532D]">
                              Editor&apos;s Essay · Opening Letter
                            </span>
                            {effectiveCanEdit && (
                              <button
                                type="button"
                                onClick={() => setEditorModalIssueId(activeIssue.id)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#39423B] hover:text-[#14532D] cursor-pointer"
                              >
                                <FilePenLine className="w-3.5 h-3.5" />
                                <span>Edit Essay</span>
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenArticle(activeIssueEditorArticle)}
                            className="text-left group cursor-pointer block w-full"
                          >
                            <p className="font-serif text-lg font-medium text-[#171D18] group-hover:text-[#14532D] transition-colors">
                              {activeIssueEditorArticle.title}
                            </p>
                            <p className="text-xs text-[#4E5950] mt-1">
                              {activeIssueEditorArticle.author} ·{' '}
                              <span className="tabular-nums">
                                {activeIssueEditorArticle.readTimeMinutes} min read
                              </span>
                            </p>
                          </button>
                        </div>
                      )}

                      <div className="mt-5">
                        <h4 className="text-xs font-semibold text-[#525D54] mb-3">
                          Essays &amp; Dispatches in this Edition
                        </h4>
                        <ul className="divide-y divide-[#D9E0D5]">
                          {activeIssueArticles.map((item) => (
                            <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                              <button
                                type="button"
                                onClick={() => handleOpenArticle(item)}
                                className="w-full text-left flex items-baseline justify-between gap-4 group cursor-pointer"
                              >
                                <div>
                                  <span className="font-serif text-base font-medium text-[#171D18] group-hover:text-[#14532D] transition-colors">
                                    {item.title}
                                  </span>
                                  <span className="block text-xs text-[#525D54] mt-0.5">
                                    {item.author} · {item.department}
                                  </span>
                                </div>
                                <span className="text-xs font-mono text-[#525D54] tabular-nums shrink-0">
                                  {item.readTimeMinutes} min
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-5 border-t border-[#D9E0D5] flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xs text-[#525D54]">
                          Print subscriptions include full digital archive access.
                        </span>
                        <button
                          type="button"
                          onClick={() => setSubscribeOpen(true)}
                          className="px-4 py-2 text-xs font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Request Print Edition
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </main>
      )}

      {/* Institutional Colophon & Footer */}
      <footer className="bg-[#F4F6F2] border-t border-[#D9E0D5]">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <p className="font-serif text-xl font-semibold text-[#171D18]">Rollero Magazine</p>
            <p className="text-xs font-medium text-[#525D54] mt-1">
              An Independent Editorial Subsidiary of Rollero Assets
            </p>
            <p className="mt-4 text-sm text-[#4E5950] leading-relaxed max-w-md">
              Published quarterly by Rollero Assets in Denver, Colorado with bureaus in Zurich and
              New York, Rollero Magazine documents enterprise AI automation, capital stewardship,
              and physical infrastructure.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs text-[#4E5950]">
            <p className="font-semibold text-[#171D18] mb-3">Editorial Masthead</p>
            <p>
              <span className="text-[#6B776D]">Parent Institution:</span> Rollero Assets (Denver, CO)
            </p>
            <p>
              <span className="text-[#6B776D]">Software Division:</span> OmniFlow Automation Systems
            </p>
            <p>
              <span className="text-[#6B776D]">Editor:</span> Pedro Cristian Guerrero Davidson
            </p>
            <p>
              <span className="text-[#6B776D]">Bureaus:</span> Denver · Zurich · New York
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col items-start gap-2.5 text-xs font-medium text-[#4E5950]">
            <p className="font-semibold text-[#171D18] mb-1">Navigation</p>
            <button
              type="button"
              onClick={() => handleNavigateHome('lead-story')}
              className="hover:text-[#171D18] hover:underline underline-offset-4 cursor-pointer"
            >
              Current Issue
            </button>
            {allowEditorial && (
              <button
                type="button"
                onClick={() => handleNavigateHome('editor-essay')}
                className="hover:text-[#171D18] hover:underline underline-offset-4 cursor-pointer"
              >
                Editor&apos;s Essay
              </button>
            )}
            {allowFeatures && (
              <button
                type="button"
                onClick={() => handleNavigateHome('features')}
                className="hover:text-[#171D18] hover:underline underline-offset-4 cursor-pointer"
              >
                Winter Features &amp; AI
              </button>
            )}
            {allowDispatches && (
              <button
                type="button"
                onClick={() => handleNavigateHome('dispatches')}
                className="hover:text-[#171D18] hover:underline underline-offset-4 cursor-pointer"
              >
                Department Index
              </button>
            )}
            {allowArchive && (
              <button
                type="button"
                onClick={() => handleNavigateHome('archive')}
                className="hover:text-[#171D18] hover:underline underline-offset-4 cursor-pointer"
              >
                Quarterly Archive
              </button>
            )}
            <button
              type="button"
              onClick={() => setSubscribeOpen(true)}
              className="text-[#14532D] hover:underline underline-offset-4 cursor-pointer"
            >
              Dispatch Preferences
            </button>
            {showAds && (
              <button
                type="button"
                onClick={() =>
                  setSponsorModalPlacement('Top Issue Leaderboard ($4,500 / issue)')
                }
                className="hover:text-[#171D18] hover:underline underline-offset-4 cursor-pointer"
              >
                Advertise &amp; Sponsor
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-[#D9E0D5] bg-[#EAEEE7]">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#525D54]">
            <span>© 2026 Rollero Magazine · A subsidiary of Rollero Assets.</span>
            <span>ISSN 2813-4490 · Printed in Switzerland</span>
          </div>
        </div>
      </footer>

      <ReadingListModal
        isOpen={readingListOpen}
        savedArticles={savedArticles}
        onClose={() => setReadingListOpen(false)}
        onSelectArticle={handleOpenArticle}
        onRemoveArticle={toggleSave}
      />

      <SubscribeModal
        isOpen={subscribeOpen}
        defaultEmail={userEmail}
        existingSubscription={subscription}
        onClose={() => setSubscribeOpen(false)}
        onSubscribe={(record) => setSubscription(record)}
        onUnsubscribe={() => setSubscription(null)}
      />

      <SponsorInquiryModal
        isOpen={sponsorModalPlacement !== null}
        initialPlacement={sponsorModalPlacement || ''}
        onClose={() => setSponsorModalPlacement(null)}
        onSubmitInquiry={handleRecordSponsorInquiry}
      />

      {effectiveCanEdit && (
        <EditorEssayModal
          isOpen={editorModalIssueId !== null}
          initialIssueId={editorModalIssueId || currentIssue.id}
          customEssays={customEditorEssays}
          onClose={() => setEditorModalIssueId(null)}
          onSaveEssay={(issueId, essay) =>
            setCustomEditorEssays((prev) => ({ ...prev, [issueId]: essay }))
          }
          onResetEssay={(issueId) =>
            setCustomEditorEssays((prev) => {
              const copy = { ...prev };
              delete copy[issueId];
              return copy;
            })
          }
        />
      )}
    </div>
  );
}
