import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Eye,
  FolderOpen,
  Keyboard,
  Laptop,
  Monitor,
  MousePointer2,
  Play,
  Search,
  Usb,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LESSON_MODULE_IDS, NAV_ITEMS } from '../data/curriculum';
import { InstructionStyle, LearningStyle, ModuleId, TextSize } from '../types';
import { VoiceBar } from '../components/VoiceBar';

const DASHBOARD_CARDS: {
  id: ModuleId;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'meet-laptop',
    title: 'Meet Your Laptop',
    desc: 'Click the screen, webcam, speakers, power button, and side ports to see what each part does.',
    icon: Laptop,
  },
  {
    id: 'keyboard',
    title: 'Learn Your Keyboard',
    desc: 'Explore every key, try the Windows key, and practice typing at a relaxed pace.',
    icon: Keyboard,
  },
  {
    id: 'trackpad',
    title: 'Master Your Trackpad',
    desc: 'Practice moving the arrow, clicking, double-clicking, scrolling, and dragging items.',
    icon: MousePointer2,
  },
  {
    id: 'desktop-explorer',
    title: 'Explore the Windows Desktop',
    desc: 'Get comfortable with desktop icons, the bottom taskbar, Start menu, and open windows.',
    icon: Monitor,
  },
  {
    id: 'windows-search',
    title: 'Find Things With Windows Search',
    desc: 'Search for Calculator, Notepad, Photos, or Settings in just a few taps.',
    icon: Search,
  },
  {
    id: 'file-explorer',
    title: 'Organize Your Files',
    desc: 'Open Documents, Pictures, and Downloads, and create your own practice folders.',
    icon: FolderOpen,
  },
  {
    id: 'connecting-devices',
    title: 'Connect Devices',
    desc: 'Practice plugging in USB flash drives, mice, headphones, phones, and monitors safely.',
    icon: Usb,
  },
];

const QUICK_SCENARIOS: { exerciseId: string; title: string; subtitle: string }[] = [
  { exerciseId: 'scenario-pictures', title: 'I want to look at my pictures', subtitle: 'File Explorer → Pictures' },
  { exerciseId: 'find-download', title: 'I want to find a downloaded file', subtitle: 'File Explorer → Downloads' },
  { exerciseId: 'open-calculator', title: 'I want to open Calculator', subtitle: 'Windows key → Search' },
  { exerciseId: 'save-document', title: 'I want to save a document', subtitle: 'Notepad → Documents' },
  { exerciseId: 'connect-wifi', title: 'I want to connect to Wi-Fi', subtitle: 'Taskbar → Wi-Fi icon' },
];

export const Dashboard: React.FC = () => {
  const { settings, updateSettings, progress, navigate } = useApp();
  const [learnPref, setLearnPref] = useState<LearningStyle>(settings.learningStyle);
  const [instrPref, setInstrPref] = useState<InstructionStyle>(settings.instructionStyle);
  const [textPref, setTextPref] = useState<TextSize>(settings.textSize);

  const totalLessons = LESSON_MODULE_IDS.length;
  const completedCount = progress.completedModules.filter((m) => LESSON_MODULE_IDS.includes(m)).length;
  const inProgressCount = progress.inProgressModules.filter(
    (m) => LESSON_MODULE_IDS.includes(m) && !progress.completedModules.includes(m)
  ).length;
  const overallPct = Math.round((completedCount / totalLessons) * 100);

  const lastModuleId =
    progress.lastVisitedModule && progress.lastVisitedModule !== 'welcome'
      ? progress.lastVisitedModule
      : 'meet-laptop';
  const lastModuleMeta = NAV_ITEMS.find((n) => n.id === lastModuleId);

  const applyOnboarding = () => {
    updateSettings({
      learningStyle: learnPref,
      instructionStyle: instrPref,
      textSize: textPref,
      voiceEnabled: learnPref === 'listen' || learnPref === 'all' ? true : settings.voiceEnabled,
      onboardingCompleted: true,
    });
  };

  return (
    <div className="lc-section-stack flex flex-col gap-8 max-w-6xl mx-auto">
      {/* Optional First-Time Welcome & Personalization (inline, non-blocking, easy Skip) */}
      {!settings.onboardingCompleted && (
        <section
          aria-label="First-time personalization"
          className="lc-card lc-card-pad rounded-xl p-6 bg-accent-soft/45 dark:bg-accent-soft/25 border-accent/30"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-semibold text-ink">Welcome to Laptop Companion!</h2>
              <p className="text-sm text-ink-muted mt-1 max-w-2xl">
                We&apos;re here to help you feel comfortable using your laptop. You can learn one small thing at a time, and you can always practice again.
              </p>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ onboardingCompleted: true })}
              className="px-3.5 py-1.5 text-sm font-medium rounded-lg border border-line bg-surface text-ink-muted hover:text-ink transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Skip for now
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Q1 */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">1. How would you like to learn?</p>
              <div className="space-y-1.5">
                {(
                  [
                    ['read', 'Read and follow instructions'],
                    ['listen', 'Listen and follow along'],
                    ['visual', 'Explore with visual demonstrations'],
                    ['all', 'A little bit of everything'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setLearnPref(val)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-colors cursor-pointer ${
                      learnPref === val
                        ? 'bg-surface border-accent text-accent-ink font-medium ring-1 ring-accent'
                        : 'bg-surface/70 border-line text-ink hover:bg-surface'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Q2 */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">2. How would you like instructions?</p>
              <div className="space-y-1.5">
                {(
                  [
                    ['slow', 'Slow and detailed'],
                    ['short', 'Simple and straightforward'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setInstrPref(val)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-colors cursor-pointer ${
                      instrPref === val
                        ? 'bg-surface border-accent text-accent-ink font-medium ring-1 ring-accent'
                        : 'bg-surface/70 border-line text-ink hover:bg-surface'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Q3 */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">3. How large would you like the text?</p>
              <div className="space-y-1.5">
                {(
                  [
                    ['standard', 'Standard'],
                    ['large', 'Large'],
                    ['xl', 'Extra Large'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setTextPref(val);
                      updateSettings({ textSize: val });
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-colors cursor-pointer ${
                      textPref === val
                        ? 'bg-surface border-accent text-accent-ink font-medium ring-1 ring-accent'
                        : 'bg-surface/70 border-line text-ink hover:bg-surface'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-muted">
              No account needed. You can change these anytime in Settings &amp; Accessibility.
            </span>
            <button
              type="button"
              onClick={applyOnboarding}
              className="px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Save My Preferences
            </button>
          </div>
        </section>
      )}

      {/* Hero Welcome */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-line">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-accent-ink">
            Safe practice laptop · Learn at your own pace
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink leading-tight">
            Welcome! Let&apos;s get comfortable with your laptop.
          </h1>
          <p className="text-base text-ink-muted leading-relaxed">
            Your computer doesn&apos;t have to be confusing. Explore, learn, and practice at your own pace. We&apos;re here to help.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(lastModuleId)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              {completedCount > 0 || inProgressCount > 0 ? 'Continue Learning' : 'Start First Lesson'}
            </button>
            <VoiceBar
              text="Welcome! Let's get comfortable with your laptop. Your computer doesn't have to be confusing. Explore, learn, and practice at your own pace. We're here to help."
              compact
            />
          </div>
        </div>

        {/* Continue Learning & Subtle Progress Overview */}
        <div className="lc-card rounded-xl p-5 w-full lg:w-80 shrink-0 space-y-3">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>{inProgressCount > 0 || completedCount > 0 ? 'Last visited' : 'Recommended first'}</span>
            <span className="font-mono tabular-nums text-accent-ink font-medium">{overallPct}%</span>
          </div>
          <div>
            <p className="font-semibold text-ink text-sm">{lastModuleMeta?.label || 'Meet Your Laptop'}</p>
            <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">{lastModuleMeta?.shortDesc}</p>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-300"
              style={{ width: `${Math.max(overallPct, completedCount > 0 ? 8 : 0)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums pt-0.5">
            <span>{completedCount} of {totalLessons} completed</span>
            <span>{inProgressCount} in progress</span>
          </div>
        </div>
      </section>

      {/* Quick Help: Need help finding something? */}
      <section aria-labelledby="quick-help-heading" className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="quick-help-heading" className="text-lg font-semibold text-ink">
            Need help finding something?
          </h2>
          <span className="text-xs text-ink-muted hidden sm:inline">Instant visual guides</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => navigate('show-me-where')}
            className="lc-card rounded-xl p-5 text-left hover:border-accent transition-colors flex items-start gap-4 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent-ink flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-ink group-hover:text-accent-ink transition-colors">
                Show Me Where
              </p>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                Point straight to the Windows key, Power button, USB port, Wi-Fi icon, or Recycle Bin.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('what-am-i-looking-at')}
            className="lc-card rounded-xl p-5 text-left hover:border-accent transition-colors flex items-start gap-4 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent-ink flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-ink group-hover:text-accent-ink transition-colors">
                What Am I Looking At?
              </p>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                Search any icon, button, or part on your screen for a friendly plain-language explanation.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('guided-practice')}
            className="lc-card rounded-xl p-5 text-left hover:border-accent transition-colors flex items-start gap-4 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent-ink flex items-center justify-center shrink-0">
              <Play className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-ink group-hover:text-accent-ink transition-colors">
                Practice Something
              </p>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                Follow step-by-step guided exercises on the shared practice Windows laptop.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Main Learning Cards */}
      <section aria-labelledby="learning-topics-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="learning-topics-heading" className="text-lg font-semibold text-ink">
            Learning Topics
          </h2>
          <p className="text-xs text-ink-muted">
            Jump in anywhere — there is no strict order or time limit
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {DASHBOARD_CARDS.map((card) => {
            const Icon = card.icon;
            const isDone = progress.completedModules.includes(card.id);
            const isProg = !isDone && progress.inProgressModules.includes(card.id);

            return (
              <div
                key={card.id}
                className="lc-card lc-card-pad rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-line-strong transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-surface-subtle border border-line text-accent flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        isDone
                          ? 'text-accent-ink inline-flex items-center gap-1'
                          : isProg
                          ? 'text-ink'
                          : 'text-ink-muted'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Completed
                        </>
                      ) : isProg ? (
                        'In progress'
                      ) : (
                        'Ready to start'
                      )}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-ink">{card.title}</h3>
                    <p className="text-sm text-ink-muted mt-1 leading-relaxed">{card.desc}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-line flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => navigate(card.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-ink hover:text-accent transition-colors cursor-pointer"
                  >
                    {isDone ? 'Review Lesson' : isProg ? 'Continue' : 'Start Learning'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Everyday Real-Life Scenarios */}
      <section aria-labelledby="scenarios-heading" className="space-y-3 pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="scenarios-heading" className="text-lg font-semibold text-ink">
            Real-Life Everyday Goals
          </h2>
          <button
            type="button"
            onClick={() => navigate('guided-practice')}
            className="text-xs font-medium text-accent-ink hover:underline cursor-pointer"
          >
            See all guided exercises →
          </button>
        </div>

        <div className="lc-card rounded-xl divide-y divide-line overflow-hidden">
          {QUICK_SCENARIOS.map((sc) => {
            const done = progress.completedExercises.includes(sc.exerciseId);
            return (
              <button
                key={sc.exerciseId}
                type="button"
                onClick={() => navigate('guided-practice', { exerciseId: sc.exerciseId })}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-subtle transition-colors text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{sc.title}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{sc.subtitle}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {done && (
                    <span className="text-xs font-medium text-accent-ink inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Practiced
                    </span>
                  )}
                  <ArrowRight className="w-4 h-4 text-ink-muted" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
