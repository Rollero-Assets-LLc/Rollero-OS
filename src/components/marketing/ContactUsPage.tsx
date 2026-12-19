import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { MarketingPageId } from './LandingHeader';

interface ContactUsPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
}

interface StoredContactInquiry {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  submittedAt: string;
}

const STORAGE_CONTACT_KEY = 'rollero_assets_contact_inquiries';

export function ContactUsPage({ onNavigatePage }: ContactUsPageProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Early Access & Testing Updates');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<StoredContactInquiry | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid business email address.');
      return;
    }
    if (!trimmedMessage) {
      setError('Please include a short note about what you need help with.');
      return;
    }

    const record: StoredContactInquiry = {
      id: `INQ-${Date.now().toString(36).toUpperCase()}`,
      name: trimmedName,
      company: company.trim() || 'Not specified',
      email: trimmedEmail,
      phone: phone.trim(),
      topic,
      message: trimmedMessage,
      submittedAt: new Date().toLocaleString(),
    };

    try {
      const raw = localStorage.getItem(STORAGE_CONTACT_KEY);
      const existing: StoredContactInquiry[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(STORAGE_CONTACT_KEY, JSON.stringify([record, ...existing].slice(0, 25)));
    } catch {
      // Safe fallback if storage is disabled
    }

    setError(null);
    setSubmittedRecord(record);
    setName('');
    setCompany('');
    setEmail('');
    setPhone('');
    setMessage('');
  }

  return (
    <div className="space-y-16 pb-20">
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-blue-700">
            Contact ROLLERO Assets · Denver, Colorado
          </div>
          <h1
            className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
            style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)', lineHeight: 1.1 }}
          >
            Let’s talk about simplifying your business operations.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed mt-4 max-w-[60ch]">
            We are actively testing these products and have not finalized pricing yet. Share
            feedback, ask a question, or leave a note below to hear when early access opens.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Contact Details */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Direct Contact Details
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Updated corporate inbox and phone line will be posted here as soon as they go
                  live.
                </p>
              </div>

              <div className="space-y-4 pt-3 border-t border-slate-200 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-medium text-slate-500">Corporate Email</div>
                    <div className="text-sm font-medium text-slate-900 mt-0.5">
                      Being published shortly
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-medium text-slate-500">Corporate Phone</div>
                    <div className="text-sm font-medium text-slate-900 mt-0.5">
                      Being published shortly
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-medium text-slate-500">Headquarters</div>
                    <div className="text-sm font-medium text-slate-900 mt-0.5">
                      Denver, Colorado
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Mountain Time · Monday–Friday
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Want to explore first?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                See the plain-language guide and interactive product walkthrough for Rollero OS, or
                read how our Denver team builds practical software.
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigatePage('rollero-os')}
                  className="inline-flex items-center justify-between px-3.5 py-2 text-xs font-medium text-blue-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <span>Explore Rollero OS</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage('about')}
                  className="inline-flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <span>Meet the Founders (About Us)</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>

          {/* Inquiry Form */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            {submittedRecord ? (
              <div className="py-6 space-y-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-700" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Inquiry saved — thank you, {submittedRecord.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-[60ch]">
                  Your request regarding <span className="font-medium text-slate-900">{submittedRecord.topic}</span>{' '}
                  has been recorded in this browser session (reference{' '}
                  <span className="font-mono text-slate-900">{submittedRecord.id}</span>). Once our
                  corporate email and phone are published, we will connect this form directly to our
                  inbox for instant notifications.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer"
                  >
                    Send Another Message
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('rollero-os')}
                    className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
                  >
                    Back to Rollero OS
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="pb-4 border-b border-slate-200">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Send a message
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Tell us what team or project you are organizing and we will follow up with a
                    straightforward recommendation.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="px-4 py-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-md"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Taylor"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Company or organization
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Peak Properties LLC"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Work email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Phone number (optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(303) 555-0148"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    What can we help with?
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
                  >
                    <option>Early Access &amp; Testing Updates</option>
                    <option>Product Feedback or Feature Idea</option>
                    <option>Davi AI Ecosystem Preview</option>
                    <option>OmniFlow Dispatch Preview</option>
                    <option>Relay Studio Preview</option>
                    <option>Partnership or Press</option>
                    <option>General Question</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    How can we help?
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share a quick overview of the projects, clients, or approvals you want to simplify."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700 resize-y"
                    required
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer"
                  >
                    <span>Send Message</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="text-xs text-slate-500">
                    Direct corporate email &amp; phone coming soon.
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
