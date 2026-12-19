import { Check, ChevronLeft, ChevronRight, Copy, Download, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

export interface WalkthroughScene {
  id: string;
  index: string;
  title: string;
  shortLabel: string;
  durationSec: number;
  image: string;
  imageAlt: string;
  actionTag: string;
  voiceover: string;
  onScreenNote: string;
  panFrom: { x: number; y: number; scale: number };
  panTo: { x: number; y: number; scale: number };
}

export const ROLLERO_OS_SCENES: WalkthroughScene[] = [
  {
    id: 'scene-overview',
    index: '01.',
    title: 'See every project on one calm screen',
    shortLabel: '01. One Dashboard',
    durationSec: 6,
    image: '/src/assets/images/rollero_os_scene_founder_1797657077040.jpg',
    imageAlt: 'Business founder in a sunlit Denver office reviewing all active projects on a laptop',
    actionTag: 'Step 1 · Stop hunting through spreadsheets',
    voiceover:
      'Every morning used to start with five browser tabs, old spreadsheets, and guessing what was behind schedule. Inside Rollero OS, you open one dashboard and instantly see what is live, what is waiting on you, and which budgets need attention.',
    onScreenNote: 'Replaces scattered status docs and email threads with one live view.',
    panFrom: { x: 0, y: 0, scale: 1.0 },
    panTo: { x: -18, y: -8, scale: 1.07 },
  },
  {
    id: 'scene-approvals',
    index: '02.',
    title: 'Review checklists before anything goes live',
    shortLabel: '02. Clear Approvals',
    durationSec: 6,
    image: '/src/assets/images/rollero_os_scene_approval_1797657076295.jpg',
    imageAlt: 'Two business partners reviewing and signing off a project release checklist on a laptop',
    actionTag: 'Step 2 · No surprise launches',
    voiceover:
      'Before a project moves from testing to live customers, Rollero OS puts a simple checklist in front of the owners. Both partners sign off right in the app, and every approval is saved with who said yes and when.',
    onScreenNote: 'Every release decision is reviewed, signed off, and logged automatically.',
    panFrom: { x: 14, y: -6, scale: 1.06 },
    panTo: { x: -10, y: 4, scale: 1.01 },
  },
  {
    id: 'scene-clients',
    index: '03.',
    title: 'Give each client their own clean portal',
    shortLabel: '03. Client Portals',
    durationSec: 6,
    image: '/src/assets/images/rollero_os_scene_client_1797657076145.jpg',
    imageAlt: 'Operations lead guiding a client through a personalized workspace during onboarding',
    actionTag: 'Step 3 · Keep staff & client logins separate',
    voiceover:
      'Onboarding a new client takes minutes. Enter their work email, pick their role, and Rollero OS creates a private portal showing only the tools and daily checklist they actually need—never your internal company data.',
    onScreenNote: 'Staff manage the business; clients only see their own workspace.',
    panFrom: { x: -12, y: 0, scale: 1.04 },
    panTo: { x: 14, y: -8, scale: 1.09 },
  },
  {
    id: 'scene-finance',
    index: '04.',
    title: 'Track budgets, sales, and profit per product',
    shortLabel: '04. Simple Financials',
    durationSec: 6,
    image: '/src/assets/images/rollero_os_scene_finance_1797657076987.jpg',
    imageAlt: 'Executive checking clean monthly budgets and profit tables on a slim tablet',
    actionTag: 'Step 4 · Know what makes money',
    voiceover:
      'Stop waiting until the end of the quarter to know what is profitable. Log sales and expenses by project, compare spending against monthly budgets, and export a clean CSV report whenever you need it.',
    onScreenNote: 'Built-in monthly caps, revenue tracking, and one-click CSV exports.',
    panFrom: { x: 0, y: 6, scale: 1.05 },
    panTo: { x: -14, y: -6, scale: 1.0 },
  },
];

interface RolleroOsWalkthroughPlayerProps {
  onOpenRelayStudio?: () => void;
}

export function RolleroOsWalkthroughPlayer({
  onOpenRelayStudio,
}: RolleroOsWalkthroughPlayerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progressMs, setProgressMs] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const lastSpokenIndexRef = useRef<number | null>(null);

  const activeScene = ROLLERO_OS_SCENES[activeIndex];
  const durationMs = activeScene.durationSec * 1000;
  const totalDurationSec = ROLLERO_OS_SCENES.reduce((acc, s) => acc + s.durationSec, 0);

  // Respect user reduced-motion preference on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
    }
  }, []);

  // Frame-accurate timer for animated storyboard playback
  useEffect(() => {
    if (!playing) return;
    const tickMs = 100;
    const id = window.setInterval(() => {
      setProgressMs((prev) => {
        if (prev + tickMs >= durationMs) {
          setActiveIndex((cur) => (cur + 1) % ROLLERO_OS_SCENES.length);
          return 0;
        }
        return prev + tickMs;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [playing, durationMs]);

  // Optional browser voiceover narration
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!voiceEnabled || !playing) {
      window.speechSynthesis.cancel();
      lastSpokenIndexRef.current = null;
      return;
    }
    if (lastSpokenIndexRef.current === activeIndex) return;
    lastSpokenIndexRef.current = activeIndex;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activeScene.voiceover);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }, [activeIndex, playing, voiceEnabled, activeScene.voiceover]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function jumpToScene(index: number) {
    setActiveIndex(index);
    setProgressMs(0);
    lastSpokenIndexRef.current = null;
  }

  function handlePrev() {
    jumpToScene((activeIndex - 1 + ROLLERO_OS_SCENES.length) % ROLLERO_OS_SCENES.length);
  }

  function handleNext() {
    jumpToScene((activeIndex + 1) % ROLLERO_OS_SCENES.length);
  }

  function handleRestart() {
    setActiveIndex(0);
    setProgressMs(0);
    lastSpokenIndexRef.current = null;
    setPlaying(true);
  }

  function buildFullScript(): string {
    return [
      'ROLLERO OS — 24-SECOND PRODUCT WALKTHROUGH SCRIPT',
      'For Relay Studio Social Campaigns & Video Voiceover',
      '====================================================',
      '',
      ...ROLLERO_OS_SCENES.map(
        (s) =>
          `SCENE ${s.index} ${s.title.toUpperCase()} (${s.durationSec}s)\n` +
          `Visual: ${s.imageAlt}\n` +
          `On-Screen Caption: ${s.onScreenNote}\n` +
          `Voiceover: "${s.voiceover}"\n`
      ),
      'CALL TO ACTION:',
      '"Stop running your business from disconnected spreadsheets. See Rollero OS at www.rolleroassets.com/rollero-os"',
    ].join('\n');
  }

  async function handleCopyScript() {
    try {
      await navigator.clipboard.writeText(buildFullScript());
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  }

  function handleDownloadScript() {
    const blob = new Blob([buildFullScript()], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Rollero_OS_Walkthrough_Script.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  const pct = Math.min(100, Math.round((progressMs / durationMs) * 100));
  const elapsedBefore = ROLLERO_OS_SCENES.slice(0, activeIndex).reduce(
    (sum, s) => sum + s.durationSec,
    0
  );
  const currentSec = elapsedBefore + Math.floor(progressMs / 1000);

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Main 16:9 Animated Walkthrough Stage */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeScene.id}
            src={activeScene.image}
            alt={activeScene.imageAlt}
            referrerPolicy="no-referrer"
            initial={{
              opacity: 0.35,
              scale: activeScene.panFrom.scale,
              x: activeScene.panFrom.x,
              y: activeScene.panFrom.y,
            }}
            animate={{
              opacity: 1,
              scale: activeScene.panTo.scale,
              x: activeScene.panTo.x,
              y: activeScene.panTo.y,
            }}
            exit={{ opacity: 0.2 }}
            transition={{
              opacity: { duration: 0.45 },
              scale: { duration: activeScene.durationSec, ease: 'linear' },
              x: { duration: activeScene.durationSec, ease: 'linear' },
              y: { duration: activeScene.durationSec, ease: 'linear' },
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Measured readability scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15"
          aria-hidden="true"
        />

        {/* Top-left scene counter */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-4 text-xs text-white/90">
          <span className="font-medium tracking-tight">{activeScene.actionTag}</span>
          <span className="font-mono tabular-nums text-white/80">
            0:{String(currentSec).padStart(2, '0')} / 0:{String(totalDurationSec).padStart(2, '0')}
          </span>
        </div>

        {/* Bottom narration & caption overlay */}
        <div className="absolute bottom-0 inset-x-0 p-5 sm:p-8 flex flex-col gap-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeScene.id}-copy`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className="max-w-3xl"
            >
              <div className="text-xs font-medium text-blue-300">
                Scene {activeScene.index} {activeScene.onScreenNote}
              </div>
              <h3 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-white mt-1 text-balance">
                {activeScene.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed mt-2 max-w-[68ch]">
                “{activeScene.voiceover}”
              </p>
            </motion.div>
          </AnimatePresence>

          {/* 4-segment progress timeline */}
          <div className="grid grid-cols-4 gap-2 pt-2">
            {ROLLERO_OS_SCENES.map((scene, idx) => {
              const widthPct = idx < activeIndex ? 100 : idx === activeIndex ? pct : 0;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToScene(idx)}
                  aria-label={`Jump to scene ${scene.index} ${scene.title}`}
                  className="h-1.5 bg-white/25 rounded-full overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                >
                  <div
                    className="h-full bg-white transition-all duration-100 ease-linear"
                    style={{ width: `${widthPct}%` }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Controls & Relay Studio Script Toolbar */}
      <div className="p-4 sm:p-5 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous scene"
            className="p-2 text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next scene"
            className="p-2 text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart walkthrough"
            className="p-2 text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border whitespace-nowrap cursor-pointer ${
              voiceEnabled
                ? 'bg-blue-700 border-blue-700 text-white hover:bg-blue-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" aria-hidden="true" /> : <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{voiceEnabled ? 'Voice On' : 'Read Aloud'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyScript()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
          >
            {copiedScript ? <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{copiedScript ? 'Script Copied' : 'Copy Video Script'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadScript}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Script (.txt)</span>
          </button>
          {onOpenRelayStudio && (
            <button
              type="button"
              onClick={onOpenRelayStudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap cursor-pointer"
            >
              <span>Market with Relay Studio</span>
            </button>
          )}
        </div>
      </div>

      {/* Chapter selector row */}
      <div className="px-4 sm:px-5 pb-4 flex items-center gap-2 overflow-x-auto">
        {ROLLERO_OS_SCENES.map((scene, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => jumpToScene(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selected
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              {scene.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
