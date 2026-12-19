import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import { sendDaviTenantMessage } from '../services/daviLiveStore';
import {
  DAVI_TENANT_DEMO_EMAIL,
  DAVI_TENANT_DEMO_NAME,
} from '../data/daviHistoricalData';
import {
  answerSupportQuestion,
  savePublicSupportMessage,
  SUPPORT_QUICK_TOPICS,
  SupportRoleContext,
} from '../utils/supportAgent';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user' | 'system';
  text: string;
  category?: string;
}

interface SupportChatWidgetProps {
  surfaceLabel: string;
  userEmail?: string;
  userName?: string;
  userRole?: SupportRoleContext;
  /** True only for signed-in Harborview tenant or operator accounts that have Firestore permissions on daviTenantMessages. */
  canRouteToHarborviewLive?: boolean;
  harborviewTenantEmail?: string;
  onNavigateContact?: () => void;
}

export function SupportChatWidget({
  surfaceLabel,
  userEmail = '',
  userName = '',
  userRole = 'public',
  canRouteToHarborviewLive = false,
  harborviewTenantEmail = DAVI_TENANT_DEMO_EMAIL,
  onNavigateContact,
}: SupportChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'escalate'>('chat');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text:
        userRole === 'tenant'
          ? `Hi ${userName || DAVI_TENANT_DEMO_NAME}. Ask about rent payments, lease details, or maintenance — or use "Send to Team" to post a live message to property management.`
          : userRole === 'manager'
            ? `Hi ${userName || 'Team'}. Ask about Harborview workflows, live queue updates, or sign-in help — or message Mr. Pedro Guerrero live via "Send to Team."`
            : 'Hi — welcome to ROLLERO Assets preview support. Our products are in active testing (pricing is not finalized yet). Ask a question below or leave feedback for our team.',
    },
  ]);

  // Escalation form state
  const [escName, setEscName] = useState(userName);
  const [escEmail, setEscEmail] = useState(userEmail);
  const [escBody, setEscBody] = useState('');
  const [escSubmitting, setEscSubmitting] = useState(false);
  const [escError, setEscError] = useState<string | null>(null);
  const [escConfirmation, setEscConfirmation] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setEscName(userName);
    setEscEmail(userEmail);
  }, [userName, userEmail]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open && mode === 'chat') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, mode]);

  function askQuestion(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const answer = answerSupportQuestion(trimmed, userRole);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: answer.reply,
      category: answer.category,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setDraft('');
  }

  function handleChatSubmit(e: FormEvent) {
    e.preventDefault();
    askQuestion(draft);
  }

  async function handleEscalationSubmit(e: FormEvent) {
    e.preventDefault();
    const body = escBody.trim();
    if (!body) {
      setEscError('Please write a short message or question before sending.');
      return;
    }

    if (!canRouteToHarborviewLive && !escEmail.trim()) {
      setEscError('Please include your email so we can follow up when ready.');
      return;
    }

    setEscSubmitting(true);
    setEscError(null);
    setEscConfirmation(null);

    try {
      if (canRouteToHarborviewLive && userEmail) {
        const senderRole = userRole === 'tenant' ? 'tenant' : 'manager';
        await sendDaviTenantMessage({
          tenantEmail: harborviewTenantEmail,
          senderEmail: userEmail,
          senderName:
            escName.trim() ||
            userName ||
            (senderRole === 'tenant' ? DAVI_TENANT_DEMO_NAME : 'Harborview Operations'),
          senderRole,
          body: `[Support · ${surfaceLabel}] ${body}`,
        });
        setEscConfirmation(
          senderRole === 'tenant'
            ? 'Sent live to Harborview property management. You can also view replies in your Messages tab.'
            : 'Sent live to the Harborview Unit 304 message thread.'
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            sender: 'system',
            text: 'Your message was posted live to the Harborview message thread.',
          },
        ]);
      } else {
        const saved = savePublicSupportMessage({
          name: escName,
          email: escEmail,
          surface: surfaceLabel,
          role: userRole,
          message: body,
        });
        setEscConfirmation(
          `Saved in this browser session (Ref: ${saved.id}). Direct corporate inbox and SMS notifications will connect once testing wraps up.`
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            sender: 'system',
            text: `Note saved locally (${saved.id}). Thanks for sharing feedback during testing.`,
          },
        ]);
      }
      setEscBody('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message right now.';
      setEscError(msg);
    } finally {
      setEscSubmitting(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Support drawer"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg shadow-md transition-colors cursor-pointer whitespace-nowrap"
        >
          <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Support</span>
        </button>
      ) : (
        <section
          role="dialog"
          aria-label="Support and early-access feedback"
          className="w-[calc(100vw-2rem)] sm:w-[376px] max-h-[min(560px,calc(100vh-5rem))] bg-white border border-slate-200 rounded-lg shadow-lg flex flex-col overflow-hidden"
        >
          {/* Header */}
          <header className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold leading-tight truncate">
                ROLLERO Support
              </div>
              <div className="text-[11px] text-slate-300 truncate mt-0.5">
                {canRouteToHarborviewLive
                  ? `${surfaceLabel} · Live thread connected`
                  : `${surfaceLabel} · Preview & feedback`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Support drawer"
              className="p-1 text-slate-300 hover:text-white rounded cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          {/* Mode tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 shrink-0 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`py-2.5 transition-colors cursor-pointer ${
                mode === 'chat'
                  ? 'bg-white text-slate-900 border-b-2 border-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quick Answers
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('escalate');
                setEscError(null);
              }}
              className={`py-2.5 transition-colors cursor-pointer ${
                mode === 'escalate'
                  ? 'bg-white text-slate-900 border-b-2 border-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Send to Team
            </button>
          </div>

          {mode === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={
                      m.sender === 'user'
                        ? 'flex justify-end'
                        : 'flex justify-start'
                    }
                  >
                    <div
                      className={
                        m.sender === 'user'
                          ? 'max-w-[85%] px-3 py-2 rounded-md bg-blue-700 text-white text-xs leading-relaxed'
                          : m.sender === 'system'
                            ? 'w-full px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs leading-relaxed'
                            : 'max-w-[92%] px-3 py-2 rounded-md bg-slate-50 border border-slate-200 text-slate-800 text-xs leading-relaxed'
                      }
                    >
                      {m.category && m.sender === 'assistant' && (
                        <div className="text-[11px] font-semibold text-blue-700 mb-1">
                          {m.category}
                        </div>
                      )}
                      {m.text}
                    </div>
                  </div>
                ))}

                {/* Quick topics */}
                <div className="pt-1">
                  <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                    Common questions
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORT_QUICK_TOPICS.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          if (topic.id === 'talk-team') {
                            setMode('escalate');
                          } else {
                            askQuestion(topic.prompt);
                          }
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded transition-colors cursor-pointer"
                      >
                        {topic.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div ref={endRef} />
              </div>

              <form
                onSubmit={handleChatSubmit}
                className="p-3 border-t border-slate-200 bg-slate-50 flex items-center gap-2 shrink-0"
              >
                <label htmlFor="support-chat-input" className="sr-only">
                  Ask a support question
                </label>
                <input
                  id="support-chat-input"
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask a question..."
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                />
                <button
                  type="submit"
                  aria-label="Send question"
                  className="px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </form>
            </>
          ) : (
            <form
              onSubmit={handleEscalationSubmit}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-white"
              noValidate
            >
              <p className="text-xs text-slate-600 leading-relaxed">
                {canRouteToHarborviewLive
                  ? 'Post a live message directly to the Harborview Unit 304 thread.'
                  : 'Leave feedback, ask about testing, or share your email to hear when pricing opens.'}
              </p>

              {escConfirmation && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md flex items-start gap-2 text-xs text-emerald-900 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{escConfirmation}</span>
                </div>
              )}

              {escError && (
                <div
                  role="alert"
                  className="p-2.5 bg-red-50 border border-red-200 rounded-md text-xs text-red-800"
                >
                  {escError}
                </div>
              )}

              <div>
                <label
                  htmlFor="support-esc-name"
                  className="block text-[11px] font-medium text-slate-700 mb-1"
                >
                  Your name
                </label>
                <input
                  id="support-esc-name"
                  type="text"
                  value={escName}
                  onChange={(e) => setEscName(e.target.value)}
                  placeholder="Jordan Taylor"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                />
              </div>

              {!canRouteToHarborviewLive && (
                <div>
                  <label
                    htmlFor="support-esc-email"
                    className="block text-[11px] font-medium text-slate-700 mb-1"
                  >
                    Email for updates or reply
                  </label>
                  <input
                    id="support-esc-email"
                    type="email"
                    value={escEmail}
                    onChange={(e) => setEscEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                    required
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="support-esc-body"
                  className="block text-[11px] font-medium text-slate-700 mb-1"
                >
                  Message or question
                </label>
                <textarea
                  id="support-esc-body"
                  rows={4}
                  value={escBody}
                  onChange={(e) => setEscBody(e.target.value)}
                  placeholder={
                    canRouteToHarborviewLive
                      ? 'Write a quick update or question...'
                      : 'Tell us what you are testing, what looks useful, or what questions you have.'
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700 resize-y"
                  required
                />
              </div>

              <div className="pt-1 flex items-center justify-between gap-2">
                <button
                  type="submit"
                  disabled={escSubmitting}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md cursor-pointer whitespace-nowrap"
                >
                  {escSubmitting
                    ? 'Sending...'
                    : canRouteToHarborviewLive
                      ? 'Send Live Message'
                      : 'Save Message'}
                </button>
                {onNavigateContact && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigateContact();
                    }}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer whitespace-nowrap"
                  >
                    Full Contact Page
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500 pt-1">
                Phone &amp; SMS support will be connected after testing wraps up.
              </p>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
