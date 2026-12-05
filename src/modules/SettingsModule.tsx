import React, { useState } from 'react';
import {
  Accessibility,
  BarChart3,
  BookOpen,
  Check,
  HelpCircle,
  Monitor,
  Palette,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useVoice } from '../hooks/useVoice';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GUIDED_EXERCISES, LESSON_MODULE_IDS, NAV_ITEMS } from '../data/curriculum';

type SettingsTab = 'appearance' | 'accessibility' | 'learning' | 'simulator' | 'progress' | 'support';

const CATEGORIES: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  { id: 'learning', label: 'Learning Preferences', icon: BookOpen },
  { id: 'simulator', label: 'Simulator Settings', icon: Monitor },
  { id: 'progress', label: 'Progress & Data', icon: BarChart3 },
  { id: 'support', label: 'Help & Support', icon: HelpCircle },
];

const ToggleRow: React.FC<{
  title: string;
  desc: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ title, desc, checked, onChange }) => (
  <div className="flex items-start justify-between gap-4 py-4 border-b border-line last:border-b-0">
    <div className="space-y-0.5">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="text-xs text-ink-muted leading-relaxed max-w-xl">{desc}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full border transition-colors shrink-0 cursor-pointer ${
        checked ? 'bg-accent border-accent' : 'bg-surface-subtle border-line-strong'
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-5.5 left-0.5' : 'left-0.5'
        }`}
      />
    </button>
  </div>
);

export const SettingsModule: React.FC = () => {
  const {
    settings,
    updateSettings,
    restoreDefaultSettings,
    progress,
    resetProgress,
    resetVirtualComputer,
    navigate,
  } = useApp();
  const { supported: voiceSupported, voices, speak } = useVoice();

  const [tab, setTab] = useState<SettingsTab>('appearance');
  const [confirmKind, setConfirmKind] = useState<null | 'vm' | 'progress' | 'defaults'>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3200);
  };

  const completedLessons = progress.completedModules.filter((m) => LESSON_MODULE_IDS.includes(m));
  const inProgressLessons = progress.inProgressModules.filter(
    (m) => LESSON_MODULE_IDS.includes(m) && !progress.completedModules.includes(m)
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="border-b border-line pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted">Personalization</p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-ink mt-0.5">
            Settings &amp; Accessibility
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Make Laptop Companion comfortable for your eyes, hearing, and learning pace. Every change saves automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmKind('defaults')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore Default Settings
        </button>
      </div>

      {notice && (
        <div className="rounded-lg border border-accent bg-accent-soft px-4 py-2.5 text-sm font-medium text-accent-ink flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
        {/* Left Navigation List */}
        <nav className="lc-card rounded-xl p-2 space-y-1" aria-label="Settings categories">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = tab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setTab(cat.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors cursor-pointer ${
                  active ? 'bg-accent-soft text-accent-ink font-semibold' : 'text-ink hover:bg-surface-subtle'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls Panel */}
        <div className="lc-card rounded-xl p-6 space-y-6">
          {tab === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink">Appearance</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Adjust colors, text size, spacing, and animations across the entire app.
                </p>
              </div>

              {/* Theme */}
              <div className="space-y-2 pb-5 border-b border-line">
                <p className="text-sm font-semibold text-ink">Theme</p>
                <p className="text-xs text-ink-muted">Light mode is the default calm theme.</p>
                <div className="grid grid-cols-2 gap-3 pt-1 max-w-md">
                  {(
                    [
                      ['light', 'Light Mode', 'Soft off-white background with crisp dark text'],
                      ['dark', 'Dark Mode', 'Deep charcoal-green surfaces for softer evening viewing'],
                    ] as const
                  ).map(([val, title, desc]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateSettings({ theme: val })}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        settings.theme === val
                          ? 'border-accent bg-accent-soft/50 ring-1 ring-accent'
                          : 'border-line bg-surface hover:bg-surface-subtle'
                      }`}
                    >
                      <p className="text-sm font-semibold text-ink">{title}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Size with Live Preview */}
              <div className="space-y-3 pb-5 border-b border-line">
                <p className="text-sm font-semibold text-ink">Text Size</p>
                <p className="text-xs text-ink-muted">
                  Increases headings, instructions, buttons, and simulator labels immediately.
                </p>
                <div className="inline-flex flex-wrap gap-2">
                  {(
                    [
                      ['standard', 'Standard (16px)'],
                      ['large', 'Large (18px)'],
                      ['xl', 'Extra Large (20px)'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateSettings({ textSize: val })}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                        settings.textSize === val
                          ? 'bg-accent text-white border-accent'
                          : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="p-4 rounded-lg border border-line bg-surface-subtle">
                  <p className="text-xs text-ink-muted mb-1">Live reading preview</p>
                  <p className="text-base font-medium text-ink">
                    Welcome! Let&apos;s explore your laptop together, one comfortable step at a time.
                  </p>
                </div>
              </div>

              {/* Interface Spacing */}
              <div className="space-y-2 pb-5 border-b border-line">
                <p className="text-sm font-semibold text-ink">Interface Spacing</p>
                <div className="inline-flex gap-2">
                  {(
                    [
                      ['comfortable', 'Comfortable'],
                      ['spacious', 'More Spacious'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateSettings({ spacing: val })}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium cursor-pointer ${
                        settings.spacing === val
                          ? 'bg-accent-soft border-accent text-accent-ink'
                          : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <ToggleRow
                title="Reduced Animations"
                desc="Turns off gentle pointer bobbing and smooth transition animations."
                checked={settings.reducedMotion}
                onChange={(v) => updateSettings({ reducedMotion: v })}
              />
            </div>
          )}

          {tab === 'accessibility' && (
            <div className="space-y-2">
              <div className="pb-2">
                <h2 className="text-lg font-semibold text-ink">Accessibility</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Helpful adjustments for vision, motor comfort, focus, and plain everyday language.
                </p>
              </div>

              <ToggleRow
                title="Plain Language Mode"
                desc="Uses shorter sentences, familiar everyday words, and clear explanations of technical terms. Recommended for beginners."
                checked={settings.plainLanguage}
                onChange={(v) => updateSettings({ plainLanguage: v })}
              />

              <ToggleRow
                title="High Contrast Mode"
                desc="Strengthens text, button, and border contrast so every control stands out clearly."
                checked={settings.highContrast}
                onChange={(v) => updateSettings({ highContrast: v })}
              />

              <ToggleRow
                title="Larger Buttons"
                desc="Makes clickable buttons and controls taller and easier to press accurately."
                checked={settings.largerButtons}
                onChange={(v) => updateSettings({ largerButtons: v })}
              />

              <ToggleRow
                title="Enhanced Keyboard Focus Indicators"
                desc="Shows a bolder green outline whenever you navigate controls with the Tab key."
                checked={settings.enhancedFocus}
                onChange={(v) => updateSettings({ enhancedFocus: v })}
              />

              <ToggleRow
                title="Reduced Motion"
                desc="Minimizes movement and animated effects across lessons and demonstrations."
                checked={settings.reducedMotion}
                onChange={(v) => updateSettings({ reducedMotion: v })}
              />

              {/* Cursor Visibility */}
              <div className="pt-4 space-y-2">
                <p className="text-sm font-semibold text-ink">Demonstration Cursor Visibility</p>
                <p className="text-xs text-ink-muted">
                  Changes the size and highlight ring of the practice cursor inside the Trackpad lesson (does not alter your real computer cursor).
                </p>
                <div className="inline-flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['standard', 'Standard'],
                      ['large', 'Larger Cursor'],
                      ['highlight', 'Highlighted Ring'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateSettings({ cursorVisibility: val })}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                        settings.cursorVisibility === val
                          ? 'bg-accent-soft border-accent text-accent-ink'
                          : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'learning' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink">Learning Preferences</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Personalize how lessons explain concepts and optional voice read-aloud.
                </p>
              </div>

              <div className="space-y-2 pb-4 border-b border-line">
                <p className="text-sm font-semibold text-ink">Learning Style</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      ['read', 'Read instructions'],
                      ['listen', 'Listen to instructions'],
                      ['visual', 'Watch visual demonstrations'],
                      ['all', 'A combination of all three'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateSettings({ learningStyle: val })}
                      className={`px-3.5 py-2.5 rounded-lg border text-left text-sm cursor-pointer ${
                        settings.learningStyle === val
                          ? 'bg-accent-soft border-accent text-accent-ink font-medium'
                          : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pb-4 border-b border-line">
                <p className="text-sm font-semibold text-ink">Instruction Detail</p>
                <div className="inline-flex flex-wrap gap-2">
                  {(
                    [
                      ['slow', 'Slow and detailed'],
                      ['normal', 'Normal'],
                      ['short', 'Short and direct'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateSettings({ instructionStyle: val })}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                        settings.instructionStyle === val
                          ? 'bg-accent-soft border-accent text-accent-ink'
                          : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pb-4 border-b border-line">
                <p className="text-sm font-semibold text-ink">Practice Guidance</p>
                <div className="inline-flex flex-wrap gap-2">
                  {(
                    [
                      ['every-step', 'Guide me through every step'],
                      ['hints', 'Give me hints when needed'],
                      ['independent', 'Let me explore independently'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateSettings({ practiceGuidance: val })}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                        settings.practiceGuidance === val
                          ? 'bg-accent-soft border-accent text-accent-ink'
                          : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Guidance */}
              <div className="space-y-3">
                <ToggleRow
                  title="Optional Voice Read-Aloud"
                  desc="Shows a Read Aloud button on lessons and steps. Voice never starts automatically."
                  checked={settings.voiceEnabled}
                  onChange={(v) => updateSettings({ voiceEnabled: v })}
                />

                {settings.voiceEnabled && voiceSupported && (
                  <div className="p-4 rounded-xl border border-line bg-surface-subtle space-y-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="space-y-1 flex-1 min-w-[180px]">
                        <span className="font-medium text-ink block">Voice</span>
                        <select
                          value={settings.voiceURI}
                          onChange={(e) => updateSettings({ voiceURI: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-lg border border-line bg-surface text-ink"
                        >
                          <option value="">Default browser voice</option>
                          {voices.map((v) => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                              {v.name} ({v.lang})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1 w-40">
                        <span className="font-medium text-ink block tabular-nums">
                          Reading Speed: {settings.voiceRate.toFixed(2)}x
                        </span>
                        <input
                          type="range"
                          min={0.7}
                          max={1.3}
                          step={0.05}
                          value={settings.voiceRate}
                          onChange={(e) => updateSettings({ voiceRate: parseFloat(e.target.value) })}
                          className="w-full accent-accent"
                        />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        speak('Hello! Welcome to Laptop Companion. You can learn one small step at a time.')
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white font-medium cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Play Voice Sample
                    </button>
                  </div>
                )}

                {!voiceSupported && (
                  <p className="text-xs text-ink-muted">
                    This browser does not support built-in text-to-speech. All written instructions remain fully visible.
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ onboardingCompleted: false });
                    navigate('welcome');
                  }}
                  className="text-xs font-medium text-accent-ink hover:underline cursor-pointer"
                >
                  Show the quick welcome questions again on Home →
                </button>
              </div>
            </div>
          )}

          {tab === 'simulator' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-ink">Simulator Settings</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Control visual helpers and reset the practice computer without affecting your lesson progress.
                </p>
              </div>

              <ToggleRow
                title="Show Helpful Hints"
                desc="Displays the optional Show Hint button inside Guided Practice exercises."
                checked={settings.showHints}
                onChange={(v) => updateSettings({ showHints: v })}
              />
              <ToggleRow
                title="Show Visual Pointer Arrows"
                desc='Displays gentle "Here" arrows above highlighted buttons, keys, and ports.'
                checked={settings.showPointers}
                onChange={(v) => updateSettings({ showPointers: v })}
              />
              <ToggleRow
                title="Guided Green Highlights"
                desc="Outlines target interactive elements in green during lessons and Show Me Where."
                checked={settings.guidedHighlights}
                onChange={(v) => updateSettings({ guidedHighlights: v })}
              />

              <div className="pt-4 border-t border-line space-y-3">
                <p className="text-sm font-semibold text-ink">Reset Virtual Computer &amp; Playground</p>
                <p className="text-xs text-ink-muted">
                  Restores all sample folders, files, open windows, Wi-Fi, and simulated USB devices back to default. Your lesson progress is kept safe.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmKind('vm')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-line bg-surface-subtle hover:border-accent text-sm font-medium cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Virtual Computer
                </button>
              </div>
            </div>
          )}

          {tab === 'progress' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-ink">Progress &amp; Learning Data</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Saved privately in this browser&apos;s local storage. Kept completely separate from virtual computer files.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                <div className="p-4 rounded-xl border border-line bg-surface-subtle">
                  <p className="text-xs text-ink-muted">Lessons Completed</p>
                  <p className="text-2xl font-semibold text-ink mt-1">
                    {completedLessons.length} / {LESSON_MODULE_IDS.length}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-line bg-surface-subtle">
                  <p className="text-xs text-ink-muted">Lessons In Progress</p>
                  <p className="text-2xl font-semibold text-ink mt-1">{inProgressLessons.length}</p>
                </div>
                <div className="p-4 rounded-xl border border-line bg-surface-subtle">
                  <p className="text-xs text-ink-muted">Guided Exercises Done</p>
                  <p className="text-2xl font-semibold text-ink mt-1">
                    {progress.completedExercises.length} / {GUIDED_EXERCISES.length}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink-muted">Recently visited</p>
                <div className="flex flex-wrap gap-2">
                  {progress.recentModules.map((id) => {
                    const meta = NAV_ITEMS.find((n) => n.id === id);
                    if (!meta) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => navigate(id)}
                        className="px-3 py-1.5 rounded-lg border border-line bg-surface hover:border-accent text-xs font-medium cursor-pointer"
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-line space-y-2">
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">Reset Learning Progress</p>
                <p className="text-xs text-ink-muted">
                  Clears completed lessons and practiced exercises so you can start completely fresh. Does not delete your practice files.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmKind('progress')}
                  className="px-4 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 text-sm font-medium cursor-pointer"
                >
                  Reset Learning Progress
                </button>
              </div>
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-5 text-sm">
              <div>
                <h2 className="text-lg font-semibold text-ink">Help &amp; Support</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  About Laptop Companion and quick ways to get unstuck.
                </p>
              </div>

              <div className="space-y-2 pb-4 border-b border-line">
                <p className="font-semibold text-ink">How to use Laptop Companion</p>
                <p className="text-ink-muted leading-relaxed">
                  Pick any topic from the left sidebar. Every Windows screen inside this application connects to the same safe practice computer—so when you sign in, save a document, or connect a USB drive in one lesson, it stays right there in the next.
                </p>
              </div>

              <div className="space-y-2 pb-4 border-b border-line">
                <p className="font-semibold text-ink">Safety &amp; Privacy</p>
                <p className="text-ink-muted leading-relaxed">
                  Laptop Companion is strictly an educational simulator running locally in your browser. It cannot change your real Windows settings, access your real files, or request real passwords.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('help-center')}
                  className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
                >
                  Open Help Center
                </button>
                <button
                  type="button"
                  onClick={() => navigate('show-me-where')}
                  className="px-4 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer"
                >
                  Open Show Me Where
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        open={confirmKind === 'vm'}
        title="Reset Virtual Computer?"
        description="This resets the shared simulated Windows laptop back to its original sample setup."
        details={[
          'Restores original sample files and folders',
          'Closes open practice windows and resets Wi-Fi & devices',
          'Your completed lessons and settings will remain untouched',
        ]}
        confirmLabel="Reset Virtual Computer"
        onConfirm={() => {
          resetVirtualComputer(true);
          setConfirmKind(null);
          showNotice('Virtual computer has been reset to its fresh sample state.');
        }}
        onCancel={() => setConfirmKind(null)}
      />

      <ConfirmDialog
        open={confirmKind === 'progress'}
        title="Reset Learning Progress?"
        description="This clears your list of completed lessons, in-progress lessons, and completed guided exercises."
        details={[
          'Completed lessons will return to 0',
          'Your practice computer files and accessibility settings stay saved',
        ]}
        confirmLabel="Yes, Reset Progress"
        tone="danger"
        onConfirm={() => {
          resetProgress();
          setConfirmKind(null);
          showNotice('Learning progress has been reset.');
        }}
        onCancel={() => setConfirmKind(null)}
      />

      <ConfirmDialog
        open={confirmKind === 'defaults'}
        title="Restore Default Settings?"
        description="Returns theme, text size, contrast, voice speed, and simulator options to their original defaults."
        details={[
          'Switches back to Light mode and Standard text size',
          'Keeps Plain Language Mode enabled',
          'Does NOT erase your completed lessons or practice files',
        ]}
        confirmLabel="Restore Defaults"
        onConfirm={() => {
          restoreDefaultSettings();
          setConfirmKind(null);
          showNotice('Default settings restored.');
        }}
        onCancel={() => setConfirmKind(null)}
      />
    </div>
  );
};
