import { FormEvent, useState } from 'react';
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Pause,
  PenSquare,
  Play,
  Share2,
  Sparkles,
} from 'lucide-react';
import { RELAY_STUDIO_APP_URL, RELAY_STUDIO_REPO_URL } from '../../data/rolleroPortfolio';

interface RelayStudioWorkspaceProps {
  accessLevel: 'level-1-staff' | 'level-2-client';
  roleLabel: string;
  organizationName?: string;
  connectionStatus?: string;
  enabledModules: string[];
  onOpenOnboarding?: () => void;
}

type StudioTab = 'autopilot' | 'categories' | 'composer' | 'profiles';

interface CategoryQueue {
  id: string;
  name: string;
  description: string;
  shareNextMode: 'fifo' | 'shuffle';
  weeklyTarget: number;
  isPaused: boolean;
}

interface StudioPost {
  id: string;
  title: string;
  platform: 'LinkedIn' | 'X' | 'Instagram' | 'Threads';
  category: string;
  status: 'Scheduled' | 'Draft' | 'Published';
  scheduledSlot: string;
  copy: string;
  imageUrl: string;
}

const INITIAL_CATEGORIES: CategoryQueue[] = [
  {
    id: 'cat_rollero_os_launch',
    name: 'Rollero OS Launch',
    description: 'Plain-English promos, animated walkthrough clips, and competitor comparisons promoting Rollero OS.',
    shareNextMode: 'fifo',
    weeklyTarget: 4,
    isPaused: false,
  },
  {
    id: 'cat_evergreen_craft',
    name: 'Evergreen Craft & Insights',
    description: 'Deep-dive essays on industrial design, tactile workspace hardware, and material craft.',
    shareNextMode: 'fifo',
    weeklyTarget: 3,
    isPaused: false,
  },
  {
    id: 'cat_product_drops',
    name: 'Product Spotlights',
    description: 'Focused hardware details, studio builds, and launch narratives.',
    shareNextMode: 'shuffle',
    weeklyTarget: 2,
    isPaused: false,
  },
  {
    id: 'cat_studio_culture',
    name: 'Behind the Studio',
    description: 'Prototyping critiques, workflow systems, and team notes.',
    shareNextMode: 'fifo',
    weeklyTarget: 2,
    isPaused: false,
  },
];

const INITIAL_POSTS: StudioPost[] = [
  {
    id: 'POST-101',
    title: 'Rollero OS · One Calm Hub Walkthrough',
    platform: 'LinkedIn',
    category: 'Rollero OS Launch',
    status: 'Scheduled',
    scheduledSlot: 'Mon 09:00 AM',
    copy: 'Most growing businesses run out of 5 disconnected tools. Rollero OS brings live project tracking, owner approvals, budgets, and separate client portals into one calm workspace. Watch the 24s walkthrough: www.rolleroassets.com/rollero-os',
    imageUrl: '/src/assets/images/rollero_os_scene_founder_1797657077040.jpg',
  },
  {
    id: 'POST-102',
    title: 'Rollero OS · Release Approvals Checklist',
    platform: 'X',
    category: 'Rollero OS Launch',
    status: 'Scheduled',
    scheduledSlot: 'Tue 10:30 AM',
    copy: 'Stop shipping before owners sign off. Rollero OS holds every release until IP ownership, security checks, and partner approvals are checked off—with a timestamped log. See how: www.rolleroassets.com/rollero-os',
    imageUrl: '/src/assets/images/rollero_os_scene_approval_1797657076295.jpg',
  },
  {
    id: 'POST-103',
    title: 'Rollero OS · Onboard Clients in 2 Minutes',
    platform: 'Instagram',
    category: 'Rollero OS Launch',
    status: 'Draft',
    scheduledSlot: 'Wed 11:30 AM',
    copy: 'Onboard a new client with their work email—without ever exposing your internal company spreadsheets. Each client gets their own clean portal with just their assigned software.',
    imageUrl: '/src/assets/images/rollero_os_scene_client_1797657076145.jpg',
  },
  {
    id: 'POST-104',
    title: 'Rollero OS · Know Profit Before Quarter-End',
    platform: 'LinkedIn',
    category: 'Rollero OS Launch',
    status: 'Draft',
    scheduledSlot: 'Thu 02:00 PM',
    copy: 'Track monthly budget caps, sales, and expenses right next to your live products. Download clean CSV reports anytime for your bookkeeper or partner review. Demo: www.rolleroassets.com/contact',
    imageUrl: '/src/assets/images/rollero_os_scene_finance_1797657076987.jpg',
  },
  {
    id: 'POST-201',
    title: 'Precision Machining & Desk Acoustics',
    platform: 'LinkedIn',
    category: 'Evergreen Craft & Insights',
    status: 'Scheduled',
    scheduledSlot: 'Tue 09:30 AM',
    copy: 'Every tactile dial in our studio desk line starts from solid anodized block with zero plastic detents.',
    imageUrl: '/assets/relaystudio/post_visual_product_1797069680596.jpg',
  },
  {
    id: 'POST-202',
    title: 'Cross-Team Prototyping Sprint',
    platform: 'Instagram',
    category: 'Behind the Studio',
    status: 'Scheduled',
    scheduledSlot: 'Thu 11:00 AM',
    copy: 'Behind the scenes in Denver refining low-glare finishes before pilot unit delivery.',
    imageUrl: '/assets/relaystudio/post_visual_strategy_1797069681502.jpg',
  },
  {
    id: 'POST-203',
    title: 'Pilot Packaging Release',
    platform: 'X',
    category: 'Product Spotlights',
    status: 'Published',
    scheduledSlot: 'Mon 08:45 AM',
    copy: 'First batch of Relay Studio hardware modules ships in modular recycled pulp inserts.',
    imageUrl: '/assets/relaystudio/post_visual_launch_1797069681839.jpg',
  },
];

const INITIAL_PROFILES = [
  {
    id: 'prof-li',
    platform: 'LinkedIn',
    handle: '@relay-studio',
    followers: '18,420',
    engagement: '4.6%',
    active: true,
    window: 'Tue & Thu · 09:30 AM',
  },
  {
    id: 'prof-x',
    platform: 'X',
    handle: '@relaystudio_ai',
    followers: '11,280',
    engagement: '3.1%',
    active: true,
    window: 'Mon–Fri · 08:45 AM',
  },
  {
    id: 'prof-ig',
    platform: 'Instagram',
    handle: '@relaystudio.co',
    followers: '24,900',
    engagement: '5.2%',
    active: true,
    window: 'Wed & Thu · 11:00 AM',
  },
  {
    id: 'prof-th',
    platform: 'Threads',
    handle: '@relaystudio.co',
    followers: '6,840',
    engagement: '3.8%',
    active: false,
    window: 'Fri · 01:00 PM',
  },
];

export function RelayStudioWorkspace({
  accessLevel,
  roleLabel,
  organizationName,
  connectionStatus = 'Connected',
  enabledModules,
  onOpenOnboarding,
}: RelayStudioWorkspaceProps) {
  const canAutopilot = enabledModules.includes('RELAY-AUTOPILOT');
  const canCategories = enabledModules.includes('RELAY-CATEGORIES');
  const canComposer =
    enabledModules.includes('RELAY-COMPOSER') || enabledModules.includes('RELAY-CALENDAR');
  const canProfiles = enabledModules.includes('RELAY-PROFILES');

  const defaultTab: StudioTab = canAutopilot
    ? 'autopilot'
    : canComposer
      ? 'composer'
      : canCategories
        ? 'categories'
        : 'profiles';

  const [activeTab, setActiveTab] = useState<StudioTab>(defaultTab);
  const [cadence, setCadence] = useState<'weekdays' | 'three_per_week' | 'daily'>('weekdays');
  const [campaignGoal, setCampaignGoal] = useState(
    'Showcase architectural precision hardware & autonomous workflow craft across LinkedIn and X'
  );
  const [categories, setCategories] = useState<CategoryQueue[]>(INITIAL_CATEGORIES);
  const [posts, setPosts] = useState<StudioPost[]>(INITIAL_POSTS);
  const [profiles, setProfiles] = useState(INITIAL_PROFILES);

  const [newTitle, setNewTitle] = useState('');
  const [newPlatform, setNewPlatform] = useState<StudioPost['platform']>('LinkedIn');
  const [newCopy, setNewCopy] = useState('');
  const [agentBanner, setAgentBanner] = useState<string | null>(null);

  function handleRunAutopilot() {
    const newPost: StudioPost = {
      id: `POST-${Math.floor(300 + Math.random() * 699)}`,
      title: `Autopilot Campaign · ${cadence === 'daily' ? 'Daily' : cadence === 'three_per_week' ? '3x/Wk' : 'Weekday'} Drop`,
      platform: 'LinkedIn',
      category: categories[0]?.name ?? 'Evergreen Craft & Insights',
      status: 'Scheduled',
      scheduledSlot: 'Fri 10:00 AM',
      copy: `${campaignGoal.trim()} — queued autonomously by Relay Studio Autopilot.`,
      imageUrl: '/assets/relaystudio/post_visual_strategy_1797069681502.jpg',
    };
    setPosts((prev) => [newPost, ...prev]);
    setAgentBanner(
      `Generated and scheduled "${newPost.title}" under ${newPost.category} queue.`
    );
  }

  function handleCreatePost(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newCopy.trim()) return;
    const item: StudioPost = {
      id: `POST-${Math.floor(300 + Math.random() * 699)}`,
      title: newTitle.trim(),
      platform: newPlatform,
      category: categories[0]?.name ?? 'Evergreen Craft & Insights',
      status: 'Draft',
      scheduledSlot: 'Unscheduled',
      copy: newCopy.trim(),
      imageUrl: '/assets/relaystudio/post_visual_product_1797069680596.jpg',
    };
    setPosts((prev) => [item, ...prev]);
    setNewTitle('');
    setNewCopy('');
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <img
            src="/assets/relaystudio/avatar_brand_director_1797069682358.jpg"
            alt="Relay Studio Brand Director profile avatar"
            className="w-12 h-12 rounded-md object-cover border border-slate-200 shrink-0 hidden sm:block"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-700">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ENT-003 · Relay Studio (HivePilot)</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-600">{roleLabel}</span>
              {organizationName && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-600">{organizationName}</span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-1">
              Autonomous AI Social Media Agent &amp; Content Studio
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Governed under Rollero OS · Asset Status:{' '}
              <span className="font-mono font-semibold text-slate-800">{connectionStatus}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {accessLevel === 'level-1-staff' && onOpenOnboarding && (
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap"
            >
              Manage Relay Studio Clients
            </button>
          )}
          <a
            href={RELAY_STUDIO_APP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap"
          >
            <span>Open Dedicated Site</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Module Tabs */}
      <div
        className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-md w-fit"
        role="tablist"
        aria-label="Relay Studio workspace tabs"
      >
        {canAutopilot && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'autopilot'}
            onClick={() => setActiveTab('autopilot')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded ${
              activeTab === 'autopilot'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bot className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Autopilot Agent</span>
          </button>
        )}
        {canCategories && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'categories'}
            onClick={() => setActiveTab('categories')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded ${
              activeTab === 'categories'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Evergreen Queues ({categories.length})</span>
          </button>
        )}
        {canComposer && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'composer'}
            onClick={() => setActiveTab('composer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded ${
              activeTab === 'composer'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Post Studio &amp; Calendar ({posts.length})</span>
          </button>
        )}
        {canProfiles && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profiles'}
            onClick={() => setActiveTab('profiles')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded ${
              activeTab === 'profiles'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Social Profiles</span>
          </button>
        )}
      </div>

      {/* TAB 1: Autopilot */}
      {activeTab === 'autopilot' && canAutopilot && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div>
              <div className="text-xs font-medium text-blue-700">Campaign Autonomy</div>
              <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                Autonomous Social Media Agent
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Generates multi-platform drafts tuned to brand voice and inserts them into your
                active weekly calendar slots.
              </p>
            </div>

            <div>
              <label
                htmlFor="relay-goal-input"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Campaign Goal &amp; Creative Focus
              </label>
              <textarea
                id="relay-goal-input"
                rows={3}
                value={campaignGoal}
                onChange={(e) => setCampaignGoal(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label
                htmlFor="relay-cadence-select"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Autopilot Publishing Cadence
              </label>
              <select
                id="relay-cadence-select"
                value={cadence}
                onChange={(e) => setCadence(e.target.value as typeof cadence)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="weekdays">Weekdays (Mon–Fri)</option>
                <option value="three_per_week">Three Times Weekly</option>
                <option value="daily">Daily Cadence</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleRunAutopilot}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Generate Scheduled Post Batch</span>
            </button>

            {agentBanner && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{agentBanner}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="font-display text-sm font-semibold text-slate-900 pb-3 border-b border-slate-200">
              Recent Queued Releases ({posts.length})
            </h3>
            <div className="divide-y divide-slate-200">
              {posts.slice(0, 4).map((post) => (
                <div key={post.id} className="py-3 flex items-start gap-3">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-16 h-12 rounded object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900 truncate">{post.title}</span>
                      <span className="font-mono text-[11px] text-blue-700 whitespace-nowrap">
                        {post.platform} · {post.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{post.copy}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-[11px] font-mono text-slate-500 pt-2 border-t border-slate-200">
              Source Repo: {RELAY_STUDIO_REPO_URL}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Categories & Evergreen Queues */}
      {activeTab === 'categories' && canCategories && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-blue-700 uppercase">
                    {cat.shareNextMode} Queue
                  </span>
                  <span className="font-mono text-slate-500">{cat.weeklyTarget}/wk</span>
                </div>
                <h3 className="font-display text-sm font-semibold text-slate-900 mt-1.5">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{cat.description}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCategories((prev) =>
                    prev.map((c) => (c.id === cat.id ? { ...c, isPaused: !c.isPaused } : c))
                  )
                }
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border ${
                  cat.isPaused
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                {cat.isPaused ? (
                  <>
                    <Play className="w-3 h-3" aria-hidden="true" />
                    <span>Paused · Click to Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3" aria-hidden="true" />
                    <span>Evergreen Active</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </section>
      )}

      {/* TAB 3: Composer & Calendar */}
      {activeTab === 'composer' && canComposer && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreatePost}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-3"
          >
            <h3 className="font-display text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
              Draft New Multi-Platform Post
            </h3>
            <div>
              <label
                htmlFor="relay-post-title"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Post Title
              </label>
              <input
                id="relay-post-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Studio Engineering Update"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="relay-post-platform"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Target Channel
              </label>
              <select
                id="relay-post-platform"
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value as StudioPost['platform'])}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="LinkedIn">LinkedIn</option>
                <option value="X">X</option>
                <option value="Instagram">Instagram</option>
                <option value="Threads">Threads</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="relay-post-copy"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Post Copy
              </label>
              <textarea
                id="relay-post-copy"
                rows={4}
                required
                value={newCopy}
                onChange={(e) => setNewCopy(e.target.value)}
                placeholder="Write concise announcement copy..."
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md"
            >
              Add to Queue
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Publishing Queue &amp; Calendar Slots
              </h3>
              <CalendarDays className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="divide-y divide-slate-200">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      {post.title}{' '}
                      <span className="font-mono text-[11px] text-slate-500">
                        · {post.platform} · {post.scheduledSlot}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-0.5">{post.copy}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPosts((prev) =>
                        prev.map((p) =>
                          p.id === post.id
                            ? {
                                ...p,
                                status: p.status === 'Published' ? 'Scheduled' : 'Published',
                              }
                            : p
                        )
                      )
                    }
                    className={`px-2.5 py-1 rounded border text-[11px] font-medium shrink-0 ${
                      post.status === 'Published'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-blue-200 bg-blue-50 text-blue-800'
                    }`}
                  >
                    {post.status === 'Published' ? 'Published' : 'Approve & Publish'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: Connected Social Profiles */}
      {activeTab === 'profiles' && canProfiles && (
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Channel</th>
                <th className="py-3 px-4 whitespace-nowrap">Handle</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Followers</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Engagement</th>
                <th className="py-3 px-4 whitespace-nowrap">Posting Window</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {profiles.map((prof) => (
                <tr key={prof.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-semibold text-slate-900">{prof.platform}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">{prof.handle}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{prof.followers}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{prof.engagement}</td>
                  <td className="py-3 px-4 text-slate-600">{prof.window}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setProfiles((prev) =>
                          prev.map((p) => (p.id === prof.id ? { ...p, active: !p.active } : p))
                        )
                      }
                      className={`px-2.5 py-1 rounded border text-[11px] font-medium ${
                        prof.active
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {prof.active ? 'Connected' : 'Paused'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
