import { FormEvent, useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, RotateCcw, Trash2, X } from 'lucide-react';
import { Article, EditorEssay, ISSUES, Issue } from '../../data/rolleroNewsData';

interface ReadingListModalProps {
  isOpen: boolean;
  savedArticles: Article[];
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
  onRemoveArticle: (id: string) => void;
}

export function ReadingListModal({
  isOpen,
  savedArticles,
  onClose,
  onSelectArticle,
  onRemoveArticle,
}: ReadingListModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111812]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Reading List"
    >
      <div className="w-full max-w-md bg-[#FAFBF9] h-full border-l border-[#D9E0D5] flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="px-6 py-5 border-b border-[#D9E0D5] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#171D18]">Reading List</h2>
              <p className="text-xs text-[#525D54] mt-0.5 tabular-nums">
                {savedArticles.length} saved {savedArticles.length === 1 ? 'essay' : 'essays'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Reading List"
              className="p-2 text-[#525D54] hover:text-[#171D18] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6">
            {savedArticles.length === 0 ? (
              <div className="py-12 text-center border border-[#D9E0D5] bg-[#F4F6F2] px-6">
                <Bookmark className="w-6 h-6 text-[#525D54] mx-auto mb-3" strokeWidth={1.5} />
                <p className="font-serif text-base font-medium text-[#171D18]">
                  Your reading list is empty
                </p>
                <p className="text-xs text-[#4E5950] mt-2 leading-relaxed">
                  Bookmark any feature essay or dispatch across Rollero Magazine to keep it ready
                  for uninterrupted reading.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#D9E0D5]">
                {savedArticles.map((item) => (
                  <li key={item.id} className="py-4 first:pt-0">
                    <div className="flex items-start justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectArticle(item);
                          onClose();
                        }}
                        className="text-left group cursor-pointer"
                      >
                        <div className="text-xs text-[#525D54] mb-1">
                          <span>{item.department}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">{item.readTimeMinutes} min read</span>
                        </div>
                        <p className="font-serif text-base font-medium text-[#171D18] group-hover:text-[#14532D] transition-colors">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#525D54] mt-1">{item.author}</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveArticle(item.id)}
                        aria-label={`Remove ${item.title} from reading list`}
                        className="p-2 text-[#6B776D] hover:text-[#171D18] shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#D9E0D5] bg-[#EAEEE7] text-xs text-[#525D54]">
          Rollero Magazine · Governed by Rollero OS Access Control
        </div>
      </div>
    </div>
  );
}

export interface SubscriptionRecord {
  email: string;
  edition: 'print-digital' | 'digital-only';
  focus: string;
  subscribedAt: string;
}

interface SubscribeModalProps {
  isOpen: boolean;
  defaultEmail: string;
  existingSubscription: SubscriptionRecord | null;
  onClose: () => void;
  onSubscribe: (record: SubscriptionRecord) => void;
  onUnsubscribe: () => void;
}

export function SubscribeModal({
  isOpen,
  defaultEmail,
  existingSubscription,
  onClose,
  onSubscribe,
  onUnsubscribe,
}: SubscribeModalProps) {
  const [email, setEmail] = useState(existingSubscription?.email || defaultEmail || '');
  const [edition, setEdition] = useState<'print-digital' | 'digital-only'>(
    existingSubscription?.edition || 'print-digital'
  );
  const [focus, setFocus] = useState(existingSubscription?.focus || 'All Departments');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && !existingSubscription && !email && defaultEmail) {
      setEmail(defaultEmail);
    }
  }, [isOpen, existingSubscription, defaultEmail, email]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    onSubscribe({
      email: trimmed,
      edition,
      focus,
      subscribedAt: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111812]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Dispatch Preferences for Rollero Magazine"
    >
      <div className="w-full max-w-lg bg-[#FAFBF9] border border-[#D9E0D5] p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D9E0D5]">
          <div>
            <p className="text-xs font-medium text-[#14532D]">
              Rollero Magazine · Subsidiary of Rollero Assets
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#171D18] mt-1">
              Quarterly Print &amp; Digital Dispatch
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close subscription dialog"
            className="p-2 text-[#525D54] hover:text-[#171D18] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {existingSubscription ? (
          <div className="pt-6 space-y-5">
            <div className="flex items-start gap-3 p-4 bg-[#F4F6F2] border border-[#D9E0D5]">
              <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-[#171D18]">Dispatch preference active</p>
                <p className="text-xs text-[#4E5950] mt-1 leading-relaxed">
                  Dispatches for{' '}
                  <span className="font-medium text-[#171D18]">{existingSubscription.email}</span>{' '}
                  are active (
                  {existingSubscription.edition === 'print-digital'
                    ? 'Print Quarterly + Digital'
                    : 'Digital Dispatches'}{' '}
                  · {existingSubscription.focus}).
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onUnsubscribe}
                className="text-xs text-[#525D54] hover:text-[#171D18] underline underline-offset-4 cursor-pointer"
              >
                Update or pause preference
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Return to Magazine
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-6 space-y-5">
            <div>
              <label
                htmlFor="subscribe-email"
                className="block text-xs font-semibold text-[#39423B] mb-2"
              >
                Institutional or Provisioned Email
              </label>
              <input
                id="subscribe-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@institution.com"
                className="w-full px-3.5 py-2.5 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
              />
              {error && (
                <p className="mt-1.5 text-xs text-red-700" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#39423B] mb-2">
                Edition Format
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setEdition('print-digital')}
                  className={`p-3.5 text-left border transition-colors cursor-pointer ${
                    edition === 'print-digital'
                      ? 'border-[#14532D] bg-[#14532D]/5'
                      : 'border-[#D9E0D5] bg-white hover:border-[#BFC9BA]'
                  }`}
                >
                  <p className="text-sm font-medium text-[#171D18]">Print + Digital</p>
                  <p className="text-xs text-[#525D54] mt-0.5">Quarterly 120gsm monograph</p>
                </button>
                <button
                  type="button"
                  onClick={() => setEdition('digital-only')}
                  className={`p-3.5 text-left border transition-colors cursor-pointer ${
                    edition === 'digital-only'
                      ? 'border-[#14532D] bg-[#14532D]/5'
                      : 'border-[#D9E0D5] bg-white hover:border-[#BFC9BA]'
                  }`}
                >
                  <p className="text-sm font-medium text-[#171D18]">Digital Dispatches</p>
                  <p className="text-xs text-[#525D54] mt-0.5">Bi-weekly field briefs</p>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="subscribe-focus"
                className="block text-xs font-semibold text-[#39423B] mb-2"
              >
                Editorial Desk Focus
              </label>
              <select
                id="subscribe-focus"
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
              >
                <option value="All Departments">All Departments</option>
                <option value="AI & Computing">AI &amp; Computing</option>
                <option value="Capital & Infrastructure">Capital &amp; Infrastructure</option>
                <option value="Architecture & Patronage">Architecture &amp; Patronage</option>
                <option value="Land & Forestry">Land &amp; Forestry</option>
                <option value="Industrial Policy">Industrial Policy</option>
                <option value="Culture & Patronage">Culture &amp; Patronage</option>
              </select>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#4E5950] hover:text-[#171D18] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Save Preference
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface EditorEssayModalProps {
  isOpen: boolean;
  initialIssueId: string;
  customEssays: Record<string, EditorEssay>;
  onClose: () => void;
  onSaveEssay: (issueId: string, essay: EditorEssay) => void;
  onResetEssay: (issueId: string) => void;
}

export function EditorEssayModal({
  isOpen,
  initialIssueId,
  customEssays,
  onClose,
  onSaveEssay,
  onResetEssay,
}: EditorEssayModalProps) {
  const [issueId, setIssueId] = useState(initialIssueId);
  const [title, setTitle] = useState('');
  const [deck, setDeck] = useState('');
  const [author, setAuthor] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [pullQuote, setPullQuote] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setIssueId(initialIssueId);
    }
  }, [isOpen, initialIssueId]);

  useEffect(() => {
    const issue: Issue = ISSUES.find((item) => item.id === issueId) || ISSUES[0];
    const sourceEssay = customEssays[issue.id] || issue.editorEssay;
    setTitle(sourceEssay.title);
    setDeck(sourceEssay.deck);
    setAuthor(sourceEssay.author);
    setAuthorRole(sourceEssay.authorRole);
    setPullQuote(sourceEssay.pullQuote);
    setBodyText(sourceEssay.paragraphs.join('\n\n'));
    setError('');
  }, [issueId, customEssays, isOpen]);

  if (!isOpen) return null;

  const isCustomized = Boolean(customEssays[issueId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const paragraphs = bodyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (!title.trim() || paragraphs.length === 0) {
      setError('Please include both a title and at least one essay paragraph.');
      return;
    }

    onSaveEssay(issueId, {
      title: title.trim(),
      deck: deck.trim() || 'Opening editorial note for this quarterly issue.',
      author: author.trim() || 'Pedro Cristian Guerrero Davidson',
      authorRole: authorRole.trim() || 'Editor, Rollero Magazine',
      publishedDate: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      pullQuote: pullQuote.trim() || paragraphs[0],
      paragraphs,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111812]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Compose or Edit Issue Editor Essay"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAFBF9] border border-[#D9E0D5] p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D9E0D5]">
          <div>
            <p className="text-xs font-medium text-[#14532D]">
              Editorial Desk · Issue Assignment
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#171D18] mt-1">
              Editor&apos;s Essay for Quarterly Issues
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Editor Essay composer"
            className="p-2 text-[#525D54] hover:text-[#171D18] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="editor-issue-select"
                className="block text-xs font-semibold text-[#39423B] mb-1.5"
              >
                Include in Issue
              </label>
              <select
                id="editor-issue-select"
                value={issueId}
                onChange={(e) => setIssueId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
              >
                {ISSUES.map((issue) => (
                  <option key={issue.id} value={issue.id}>
                    {issue.volumeLabel} · {issue.seasonLabel} — {issue.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="editor-author"
                className="block text-xs font-semibold text-[#39423B] mb-1.5"
              >
                Editor / Byline
              </label>
              <input
                id="editor-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="editor-title"
              className="block text-xs font-semibold text-[#39423B] mb-1.5"
            >
              Essay Title
            </label>
            <input
              id="editor-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div>
            <label
              htmlFor="editor-deck"
              className="block text-xs font-semibold text-[#39423B] mb-1.5"
            >
              Subtitle / Deck
            </label>
            <input
              id="editor-deck"
              type="text"
              value={deck}
              onChange={(e) => setDeck(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div>
            <label
              htmlFor="editor-pullquote"
              className="block text-xs font-semibold text-[#39423B] mb-1.5"
            >
              Pull Quote
            </label>
            <input
              id="editor-pullquote"
              type="text"
              value={pullQuote}
              onChange={(e) => setPullQuote(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div>
            <label
              htmlFor="editor-body"
              className="block text-xs font-semibold text-[#39423B] mb-1.5"
            >
              Essay Body (separate paragraphs with a blank line)
            </label>
            <textarea
              id="editor-body"
              rows={7}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm leading-relaxed border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="pt-3 border-t border-[#D9E0D5] flex flex-wrap items-center justify-between gap-3">
            <div>
              {isCustomized && (
                <button
                  type="button"
                  onClick={() => onResetEssay(issueId)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#525D54] hover:text-[#171D18] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Default Essay</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#4E5950] hover:text-[#171D18] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Include in Issue
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export interface SponsorInquiryRecord {
  contactName: string;
  organization: string;
  email: string;
  placement: string;
  notes: string;
  submittedAt: string;
}

interface SponsorInquiryModalProps {
  isOpen: boolean;
  initialPlacement: string;
  onClose: () => void;
  onSubmitInquiry: (record: SponsorInquiryRecord) => void;
}

const SPONSOR_PLACEMENT_OPTIONS = [
  'Top Issue Leaderboard ($4,500 / issue)',
  'Mid-Issue Display Banner ($2,800 / issue)',
  'Reader Essay Placement ($3,200 / issue)',
  'Quarterly Print Monograph + Digital Package ($9,500 / quarter)',
];

export function SponsorInquiryModal({
  isOpen,
  initialPlacement,
  onClose,
  onSubmitInquiry,
}: SponsorInquiryModalProps) {
  const [contactName, setContactName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [placement, setPlacement] = useState(
    initialPlacement || SPONSOR_PLACEMENT_OPTIONS[0]
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<SponsorInquiryRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPlacement(initialPlacement || SPONSOR_PLACEMENT_OPTIONS[0]);
      setError('');
      setSubmittedRecord(null);
    }
  }, [isOpen, initialPlacement]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!contactName.trim() || !organization.trim()) {
      setError('Please enter your name and organization.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError('');
    const record: SponsorInquiryRecord = {
      contactName: contactName.trim(),
      organization: organization.trim(),
      email: trimmedEmail,
      placement,
      notes: notes.trim(),
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    onSubmitInquiry(record);
    setSubmittedRecord(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111812]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Advertise in Rollero Magazine"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FAFBF9] border border-[#D9E0D5] p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D9E0D5]">
          <div>
            <p className="text-xs font-medium text-[#14532D]">
              Rollero Magazine · Commercial Sponsorship Desk
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#171D18] mt-1">
              Advertise &amp; Sponsor an Edition
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sponsorship dialog"
            className="p-2 text-[#525D54] hover:text-[#171D18] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedRecord ? (
          <div className="pt-6 space-y-5">
            <div className="flex items-start gap-3 p-4 bg-[#F4F6F2] border border-[#D9E0D5]">
              <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-[#171D18]">
                  Sponsorship reservation request logged
                </p>
                <p className="text-xs text-[#4E5950] mt-1 leading-relaxed">
                  Our commercial desk in Denver has logged{' '}
                  <span className="font-medium text-[#171D18]">{submittedRecord.organization}</span>{' '}
                  for <span className="font-medium text-[#171D18]">{submittedRecord.placement}</span>.
                  Media kit specifications and insertion dates will be sent to{' '}
                  <span className="font-mono text-[#171D18]">{submittedRecord.email}</span>.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-sm font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Return to Magazine
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-6 space-y-4">
            <p className="text-xs text-[#4E5950] leading-relaxed">
              Rollero Magazine is published free online across all digital dispatches and sustained
              by institutional sponsor placements and quarterly print monographs.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sponsor-contact-name"
                  className="block text-xs font-semibold text-[#39423B] mb-1.5"
                >
                  Contact Name
                </label>
                <input
                  id="sponsor-contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label
                  htmlFor="sponsor-organization"
                  className="block text-xs font-semibold text-[#39423B] mb-1.5"
                >
                  Organization
                </label>
                <input
                  id="sponsor-organization"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Northstar Compute"
                  className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sponsor-email"
                className="block text-xs font-semibold text-[#39423B] mb-1.5"
              >
                Work Email
              </label>
              <input
                id="sponsor-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partnerships@company.com"
                className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <div>
              <label
                htmlFor="sponsor-placement"
                className="block text-xs font-semibold text-[#39423B] mb-1.5"
              >
                Placement Format
              </label>
              <select
                id="sponsor-placement"
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
              >
                {SPONSOR_PLACEMENT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sponsor-notes"
                className="block text-xs font-semibold text-[#39423B] mb-1.5"
              >
                Campaign Window / Notes (Optional)
              </label>
              <textarea
                id="sponsor-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred edition volume, department alignment, or custom creative specs..."
                className="w-full px-3.5 py-2 text-sm border border-[#C8D1C3] bg-white text-[#171D18] focus:outline-none focus:border-[#14532D]"
              />
            </div>

            {error && (
              <p className="text-xs text-red-700" role="alert">
                {error}
              </p>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#4E5950] hover:text-[#171D18] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium bg-[#14532D] text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Request Placement
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

