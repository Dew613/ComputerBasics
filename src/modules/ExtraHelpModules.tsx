import React, { useEffect, useMemo, useState } from 'react';
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  Check,
  Compass,
  FolderOpen,
  HelpCircle,
  Keyboard,
  LayoutGrid,
  Lightbulb,
  Monitor,
  MousePointer,
  PanelBottom,
  Play,
  Power,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  Usb,
  Wifi,
  X,
} from 'lucide-react';
import { LessonHeader } from '../components/LessonHeader';
import { VirtualLaptop } from '../components/VirtualLaptop';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import { VirtualTrackpad } from '../components/VirtualTrackpad';
import { WindowsOS } from '../components/windows/WindowsOS';
import { VoiceBar } from '../components/VoiceBar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  DEVICES_CATALOG,
  GUIDED_EXERCISES,
  HELP_FAQS,
  SHOW_ME_TARGETS,
  VISUAL_GUIDE_ITEMS,
} from '../data/curriculum';
import { useApp } from '../context/AppContext';
import { GuidedExercise, VisualGuideItem } from '../types';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  MousePointer,
  Monitor,
  PanelBottom,
  LayoutGrid,
  Trash2,
  FolderOpen,
  Keyboard,
  Usb,
  SlidersHorizontal,
  Bell,
  Wifi,
  AppWindow,
  Power,
  Camera,
};

export const WhatAmILookingAt: React.FC = () => {
  const { settings, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(VISUAL_GUIDE_ITEMS[0].id);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);

  const categories = ['All', 'Hardware', 'Desktop', 'Taskbar', 'Apps & Windows', 'Keys & Input'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VISUAL_GUIDE_ITEMS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.whatItDoes.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  const activeItem: VisualGuideItem | undefined =
    VISUAL_GUIDE_ITEMS.find((i) => i.id === selectedId) || filtered[0];

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setUploadedPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <LessonHeader
        moduleId="what-am-i-looking-at"
        kicker="Extra Help"
        title="What Am I Looking At?"
        subtitle="See something on your computer that you're not sure about? Find it here and we'll explain what it does."
        showCompleteButton={false}
      />

      {/* Search & Categories */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Describe what you see (e.g. "waves", "yellow folder", "wastebasket", "arrow")...'
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-line bg-surface text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-sm font-medium text-ink cursor-pointer whitespace-nowrap shrink-0">
            <Upload className="w-4 h-4 text-accent" />
            Compare a Photo (Optional)
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-line">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === cat ? 'bg-surface text-ink shadow-xs border border-line' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Optional side-by-side uploaded photo preview (stays strictly local in browser) */}
      {uploadedPreview && (
        <div className="lc-card rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <img
            src={uploadedPreview}
            alt="Uploaded reference photo"
            className="w-36 h-24 rounded-lg object-cover border border-line shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-ink">Your reference photo (stays private on your device)</p>
            <p className="text-xs text-ink-muted mt-0.5">
              Compare your photo with the visual library below to identify the icon, button, or port. Nothing is uploaded to any server.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUploadedPreview(null)}
            className="p-1.5 rounded-lg border border-line hover:bg-surface-subtle cursor-pointer"
            aria-label="Remove reference photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.length === 0 ? (
            <div className="col-span-full lc-card rounded-xl p-8 text-center text-ink-muted text-sm">
              No matching items found. Try searching a simpler word like &ldquo;folder&rdquo;, &ldquo;key&rdquo;, or &ldquo;bar&rdquo;.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = ICON_MAP[item.iconName] || Monitor;
              const selected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`lc-card rounded-xl p-4 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                    selected ? 'border-accent ring-1 ring-accent bg-accent-soft/35' : 'hover:border-line-strong'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-surface-subtle border border-line text-accent flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-muted mt-0.5">{item.category}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Detail Card */}
        {activeItem && (
          <aside className="lc-card rounded-xl p-6 space-y-4 lg:sticky lg:top-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-accent-soft text-accent-ink border border-accent/25 flex items-center justify-center shrink-0">
                  {(() => {
                    const Icon = ICON_MAP[activeItem.iconName] || Monitor;
                    return <Icon className="w-7 h-7" />;
                  })()}
                </div>
                <div>
                  <p className="text-xs text-ink-muted">{activeItem.category}</p>
                  <h2 className="text-xl font-semibold text-ink">{activeItem.name}</h2>
                </div>
              </div>
              <VoiceBar
                text={`${activeItem.name}. Located at: ${activeItem.location} ${activeItem.plainWhatItDoes} Example: ${activeItem.example}`}
                compact
                label="Listen"
              />
            </div>

            <div className="space-y-3 text-sm pt-1">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Where it is located</p>
                <p className="text-ink mt-0.5 leading-relaxed">{activeItem.location}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-muted">What it does</p>
                <p className="text-ink mt-0.5 leading-relaxed">
                  {settings.plainLanguage ? activeItem.plainWhatItDoes : activeItem.whatItDoes}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-surface-subtle border border-line">
                <p className="text-xs font-semibold text-ink-muted">Practical example</p>
                <p className="text-ink mt-0.5 leading-relaxed">{activeItem.example}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex flex-wrap gap-2">
              {activeItem.showMeTargetId && (
                <button
                  type="button"
                  onClick={() => navigate('show-me-where', { showMeTarget: activeItem.showMeTargetId })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Show Me Where
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate(activeItem.relatedModule)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line hover:border-accent text-xs font-medium text-ink cursor-pointer"
              >
                Open Related Lesson
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export const ShowMeWhere: React.FC = () => {
  const { settings, vm, signIn, navigate, pendingShowMeTarget, clearPendingShowMeTarget } = useApp();
  const [selectedId, setSelectedId] = useState<string>(pendingShowMeTarget || SHOW_ME_TARGETS[1].id);
  const [practiceMode, setPracticeMode] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (pendingShowMeTarget) {
      setSelectedId(pendingShowMeTarget);
      setPracticeMode(false);
      setPracticeFeedback(null);
      clearPendingShowMeTarget();
    }
  }, [pendingShowMeTarget, clearPendingShowMeTarget]);

  const target = SHOW_ME_TARGETS.find((t) => t.id === selectedId) || SHOW_ME_TARGETS[0];

  useEffect(() => {
    if (target.surface === 'windows' && !vm.isLoggedIn) {
      signIn();
    }
  }, [target.surface, vm.isLoggedIn, signIn]);

  const handleCandidateClick = (clickedKey: string) => {
    if (!practiceMode) return;
    if (clickedKey === target.targetKey || clickedKey.startsWith(`${target.targetKey}:`)) {
      setPracticeFeedback({
        ok: true,
        text: `Wonderful! You found the ${target.name} all by yourself!`,
      });
      setRevealed(true);
    } else {
      setPracticeFeedback({
        ok: false,
        text: `Not quite! Let's try that again. Hint: ${target.plainExplanation}`,
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <LessonHeader
        moduleId="show-me-where"
        kicker="Extra Help"
        title="Show Me Where"
        subtitle="Pick any button, key, port, or Windows icon. We will dim everything else and point directly to it."
        showCompleteButton={false}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Item picker */}
        <aside className="lc-card rounded-xl p-3 space-y-1 max-h-[600px] overflow-y-auto">
          <p className="px-2.5 py-1.5 text-xs font-semibold text-ink-muted">Choose what to find</p>
          {SHOW_ME_TARGETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setPracticeFeedback(null);
                setRevealed(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                item.id === target.id
                  ? 'bg-accent-soft text-accent-ink font-semibold'
                  : 'text-ink hover:bg-surface-subtle'
              }`}
            >
              {item.name}
            </button>
          ))}
        </aside>

        {/* Visual stage */}
        <div className="space-y-4">
          <div className="lc-card rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-ink">
                  {practiceMode && !revealed ? `Practice: Find the ${target.name}` : target.headline}
                </h2>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed max-w-2xl">
                  {practiceMode && !revealed
                    ? target.practicePrompt
                    : settings.plainLanguage
                    ? target.plainExplanation
                    : target.explanation}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <VoiceBar
                  text={
                    practiceMode && !revealed
                      ? target.practicePrompt
                      : `${target.headline} ${target.plainExplanation}`
                  }
                  compact
                  label="Listen"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPracticeMode((p) => !p);
                    setPracticeFeedback(null);
                    setRevealed(false);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    practiceMode
                      ? 'bg-accent text-white border-accent'
                      : 'bg-surface border-line text-ink hover:border-accent'
                  }`}
                >
                  {practiceMode ? 'Exit Practice Mode' : 'Practice Finding It'}
                </button>
              </div>
            </div>

            {practiceFeedback && (
              <div
                className={`p-3 rounded-lg border text-sm flex flex-wrap items-center justify-between gap-2 ${
                  practiceFeedback.ok
                    ? 'bg-accent-soft border-accent text-accent-ink font-medium'
                    : 'bg-surface-subtle border-line text-ink'
                }`}
              >
                <span>{practiceFeedback.text}</span>
                {!practiceFeedback.ok && (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="text-xs font-semibold text-accent-ink hover:underline cursor-pointer"
                  >
                    Show me where it is
                  </button>
                )}
              </div>
            )}

            {(!practiceMode || revealed) && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line text-xs text-ink-muted">
                <span>
                  <strong>Helpful tip:</strong> {target.tip}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(target.relatedModule)}
                  className="font-medium text-accent-ink hover:underline cursor-pointer whitespace-nowrap"
                >
                  Open full lesson →
                </button>
              </div>
            )}
          </div>

          {/* Interactive Surface */}
          <div className="lc-card rounded-xl p-5">
            {target.surface === 'laptop-front' && (
              <VirtualLaptop
                view="front"
                highlightPartId={target.targetKey}
                dimOthers={!practiceMode || revealed}
                practiceMode={practiceMode && !revealed}
                onSelectPart={handleCandidateClick}
              />
            )}
            {target.surface === 'laptop-side' && (
              <VirtualLaptop
                view="side"
                highlightPartId={target.targetKey}
                dimOthers={!practiceMode || revealed}
                practiceMode={practiceMode && !revealed}
                onSelectPart={handleCandidateClick}
              />
            )}
            {target.surface === 'laptop-keyboard' && (
              <VirtualKeyboard
                highlightKeyCode={target.targetKey}
                dimOthers={!practiceMode || revealed}
                practiceMode={practiceMode && !revealed}
                connectWindowsKey={false}
                onKeyPress={(k) => handleCandidateClick(k.code)}
              />
            )}
            {target.surface === 'windows' && (
              <WindowsOS
                heightClass="h-[460px] sm:h-[500px]"
                highlightTarget={target.targetKey}
                dimOthers={!practiceMode || revealed}
                practiceMode={practiceMode && !revealed}
                onElementClicked={handleCandidateClick}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const GuidedPractice: React.FC = () => {
  const {
    vm,
    settings,
    progress,
    markExerciseCompleted,
    signIn,
    signOut,
    setPowerState,
    powerOnLaptop,
    toggleDevice,
    toggleStartMenu,
    setHelpDrawerOpen,
    pendingExerciseId,
    clearPendingExerciseId,
    repeatTrigger,
  } = useApp();

  const [activeEx, setActiveEx] = useState<GuidedExercise | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [localAction, setLocalAction] = useState<string | null>(null);
  const [finishedBanner, setFinishedBanner] = useState(false);
  const [repeatPulse, setRepeatPulse] = useState(false);
  const [catFilter, setCatFilter] = useState<string>('All');

  const startExercise = (ex: GuidedExercise) => {
    setActiveEx(ex);
    setStepIdx(0);
    setShowHint(false);
    setLocalAction(null);
    setFinishedBanner(false);
    if (ex.startsPoweredOff) {
      setPowerState('off');
    } else if (ex.startsLoggedOut) {
      if (vm.powerState !== 'on') setPowerState('on');
      signOut();
    } else if (ex.requiresLoggedIn && !vm.isLoggedIn) {
      signIn();
    }
  };

  useEffect(() => {
    if (pendingExerciseId) {
      const found = GUIDED_EXERCISES.find((e) => e.id === pendingExerciseId);
      if (found) startExercise(found);
      clearPendingExerciseId();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingExerciseId]);

  useEffect(() => {
    if (repeatTrigger > 0) {
      setRepeatPulse(true);
      window.setTimeout(() => setRepeatPulse(false), 600);
    }
  }, [repeatTrigger]);

  if (!activeEx) {
    const categories = ['All', 'Everyday Scenarios', 'Core Skills', 'Files & Apps'];
    const list =
      catFilter === 'All'
        ? GUIDED_EXERCISES
        : GUIDED_EXERCISES.filter((e) => e.category === catFilter);

    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <LessonHeader
          moduleId="guided-practice"
          kicker="Extra Help"
          title="Guided Practice"
          subtitle="Choose any step-by-step exercise below. One gentle action at a time, connected to your real practice laptop—never rushed, never timed."
          showCompleteButton={false}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-line">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  catFilter === c ? 'bg-surface text-ink shadow-xs border border-line' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <span className="text-xs text-ink-muted tabular-nums">
            {progress.completedExercises.length} of {GUIDED_EXERCISES.length} practiced
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((ex) => {
            const done = progress.completedExercises.includes(ex.id);
            return (
              <div
                key={ex.id}
                className="lc-card rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-line-strong transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-ink-muted">
                    <span>{ex.category}</span>
                    {done ? (
                      <span className="text-accent-ink font-semibold inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Practiced
                      </span>
                    ) : (
                      <span className="tabular-nums">{ex.steps.length} steps</span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-ink">{ex.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{ex.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => startExercise(ex)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-ink hover:text-accent cursor-pointer pt-2 border-t border-line"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {done ? 'Practice Again' : 'Start Exercise'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const step = activeEx.steps[stepIdx];
  const isLastStep = stepIdx === activeEx.steps.length - 1;
  const stepDone = step.verify ? step.verify(vm, localAction) : true;
  const displayInstruction = settings.plainLanguage ? step.plainInstruction : step.instruction;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Top exercise bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs text-ink-muted">
            Guided Practice · Step {stepIdx + 1} of {activeEx.steps.length}
          </p>
          <h1 className="text-2xl font-semibold text-ink mt-0.5">{activeEx.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHelpDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface text-xs font-medium cursor-pointer hover:bg-surface-subtle"
          >
            <HelpCircle className="w-3.5 h-3.5 text-accent" />
            Help
          </button>
          <button
            type="button"
            onClick={() => startExercise(activeEx)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface text-xs font-medium cursor-pointer hover:bg-surface-subtle"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </button>
          <button
            type="button"
            onClick={() => setActiveEx(null)}
            className="px-3 py-1.5 rounded-lg border border-line bg-surface text-xs font-medium cursor-pointer hover:bg-surface-subtle"
          >
            Exit Exercise
          </button>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-1.5">
        {activeEx.steps.map((s, i) => (
          <div
            key={s.id}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < stepIdx ? 'bg-accent' : i === stepIdx ? 'bg-accent/70' : 'bg-line'
            }`}
          />
        ))}
      </div>

      {/* Completion celebration banner */}
      {finishedBanner ? (
        <div className="lc-card rounded-xl p-8 text-center space-y-4 bg-accent-soft/45 border-accent/40">
          <div className="w-12 h-12 rounded-full bg-accent text-white mx-auto flex items-center justify-center">
            <Check className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-semibold text-ink">Wonderful job!</h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You completed &ldquo;{activeEx.title}&rdquo;. You can repeat this exercise anytime until it feels completely natural.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startExercise(activeEx)}
              className="px-4 py-2 rounded-lg border border-line bg-surface text-sm font-medium hover:bg-surface-subtle cursor-pointer"
            >
              Practice Again
            </button>
            <button
              type="button"
              onClick={() => setActiveEx(null)}
              className="px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer"
            >
              Choose Another Exercise
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Instruction card (never auto-advances!) */}
          <div
            className={`lc-card rounded-xl p-5 space-y-3 transition-all ${
              repeatPulse ? 'ring-2 ring-accent' : ''
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs font-semibold text-accent-ink">
                  Step {stepIdx + 1} · {step.expectedActionLabel}
                </p>
                <h2 className="text-lg sm:text-xl font-semibold text-ink">{displayInstruction}</h2>
                {settings.instructionStyle !== 'short' && (
                  <p className="text-sm text-ink-muted leading-relaxed">{step.detail}</p>
                )}
              </div>
              <VoiceBar text={`${displayInstruction} ${step.detail}`} compact label="Read step" />
            </div>

            {showHint && settings.showHints && (
              <div className="p-3 rounded-lg bg-surface-subtle border border-line text-xs text-ink flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>
                  <strong>Hint:</strong> {step.hint}
                </span>
              </div>
            )}

            {/* Step status & manual navigation (Back, Repeat, Hint, Next) */}
            <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => {
                    setStepIdx((i) => Math.max(0, i - 1));
                    setLocalAction(null);
                    setShowHint(false);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle disabled:opacity-40 text-xs font-medium cursor-pointer disabled:cursor-default"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRepeatPulse(true);
                    window.setTimeout(() => setRepeatPulse(false), 600);
                  }}
                  className="px-3 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer"
                >
                  Repeat
                </button>
                {settings.showHints && (
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-accent" />
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {step.verify && stepDone && (
                  <span className="text-xs font-semibold text-accent-ink inline-flex items-center gap-1">
                    <Check className="w-4 h-4" /> Step completed! Click {isLastStep ? 'Finish' : 'Next'} when ready.
                  </span>
                )}
                {isLastStep ? (
                  <button
                    type="button"
                    onClick={() => {
                      markExerciseCompleted(activeEx.id);
                      setFinishedBanner(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Complete Exercise
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setStepIdx((i) => i + 1);
                      setLocalAction(null);
                      setShowHint(false);
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                      stepDone
                        ? 'bg-accent hover:bg-accent-hover text-white'
                        : 'border border-line bg-surface text-ink hover:bg-surface-subtle'
                    }`}
                  >
                    {stepDone ? 'Next Step' : 'Skip to Next Step'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Simulator matching step.surface */}
          <div className="lc-card rounded-xl p-5">
            {step.surface === 'laptop-keyboard' && (
              <VirtualKeyboard
                highlightKeyCode={step.highlightTarget || null}
                connectWindowsKey
                onKeyPress={(k) => {
                  setLocalAction(`key:${k.code}`);
                  if (k.code === 'MetaLeft') toggleStartMenu(true);
                }}
              />
            )}
            {step.surface === 'laptop-front' && (
              <VirtualLaptop
                view="front"
                highlightPartId={step.highlightTarget || null}
                onPowerPress={powerOnLaptop}
              />
            )}
            {step.surface === 'laptop-side' && (
              <VirtualLaptop view="side" highlightPartId={step.highlightTarget || null} />
            )}
            {step.surface === 'windows' && (
              <WindowsOS
                heightClass="h-[500px] sm:h-[540px]"
                highlightTarget={step.highlightTarget || null}
              />
            )}
            {step.surface === 'trackpad' && (
              <VirtualTrackpad
                compact
                onGestureComplete={(g) => setLocalAction(`trackpad:${g}`)}
              />
            )}
            {step.surface === 'devices' && (
              <div className="space-y-4">
                <VirtualLaptop view="side" highlightPartId="usb-a" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {DEVICES_CATALOG.slice(0, 2).map((dev) => {
                    const isConn = vm.connectedDevices.includes(dev.id);
                    return (
                      <div
                        key={dev.id}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-line bg-surface-subtle"
                      >
                        <div>
                          <p className="text-sm font-semibold text-ink">{dev.name}</p>
                          <p className="text-xs text-ink-muted">{dev.portType}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleDevice(dev.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                            isConn
                              ? 'border border-line bg-surface text-ink'
                              : 'bg-accent hover:bg-accent-hover text-white'
                          }`}
                        >
                          {isConn ? 'Safely Remove' : 'Plug In'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export const PracticePlayground: React.FC = () => {
  const { vm, toggleDevice, resetVirtualComputer, setHelpDrawerOpen, openApp, signIn } = useApp();
  const [dock, setDock] = useState<'none' | 'keyboard' | 'trackpad' | 'devices'>('none');
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-ink">Practice Playground</h1>
          <p className="text-sm text-ink-muted mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
            Explore freely with no instructions. Nothing here ever affects your real laptop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHelpDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 text-accent" />
            Need a little help?
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Playground
          </button>
        </div>
      </div>

      {/* Main unobstructed desktop */}
      <WindowsOS heightClass="h-[540px] sm:h-[600px]" showSimulationNotice={false} />

      {/* Optional accessory toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-line text-xs">
          {(
            [
              ['none', 'Hide Tools'],
              ['keyboard', 'Virtual Keyboard'],
              ['trackpad', 'Virtual Trackpad'],
              ['devices', 'Plug In Devices'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setDock(id)}
              className={`px-3 py-1.5 rounded-md font-medium cursor-pointer transition-colors ${
                dock === id ? 'bg-surface text-ink shadow-xs border border-line' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-ink-muted">Quick open:</span>
          {(['notepad', 'calculator', 'file-explorer', 'photos', 'browser'] as const).map((app) => (
            <button
              key={app}
              type="button"
              onClick={() => {
                if (!vm.isLoggedIn) signIn();
                openApp(app);
              }}
              className="px-2.5 py-1 rounded-md border border-line bg-surface hover:border-accent capitalize cursor-pointer"
            >
              {app.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {dock === 'keyboard' && (
        <div className="lc-card rounded-xl p-4">
          <VirtualKeyboard compact listenPhysicalKeyboard connectWindowsKey />
        </div>
      )}

      {dock === 'trackpad' && (
        <div className="lc-card rounded-xl p-4">
          <VirtualTrackpad compact />
        </div>
      )}

      {dock === 'devices' && (
        <div className="lc-card rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {DEVICES_CATALOG.map((d) => {
            const conn = vm.connectedDevices.includes(d.id);
            return (
              <div key={d.id} className="p-3 rounded-lg border border-line bg-surface-subtle flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-ink truncate">{d.name}</p>
                  <p className="text-[11px] text-ink-muted">{d.portType}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleDevice(d.id)}
                  className={`px-2.5 py-1 rounded font-medium cursor-pointer shrink-0 ${
                    conn ? 'border border-line bg-surface' : 'bg-accent text-white'
                  }`}
                >
                  {conn ? 'Eject' : 'Plug In'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Reset Practice Playground?"
        description="This returns the simulated Windows desktop, sample folders, and connected practice devices back to their starting state."
        details={[
          'Restores original sample files and folders',
          'Closes open practice windows and unplugs simulated devices',
          'Your completed lessons and settings are NOT erased',
        ]}
        confirmLabel="Reset Playground"
        onConfirm={() => {
          resetVirtualComputer(true);
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};

export const HelpCenter: React.FC = () => {
  const { settings, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [openId, setOpenId] = useState<string | null>(HELP_FAQS[0].id);

  const categories = ['All', 'Getting Started', 'Files & Photos', 'Internet & Devices', 'Screen & Windows', 'Accessibility'];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_FAQS.filter((faq) => {
      if (category !== 'All' && faq.category !== category) return false;
      if (!q) return true;
      return (
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        faq.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <LessonHeader
        moduleId="help-center"
        kicker="Extra Help"
        title="Help Center"
        subtitle="Type a question in plain everyday words. Every answer includes simple steps and a link to practice interactively."
        showCompleteButton={false}
      />

      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search questions (e.g. "pictures", "Wi-Fi", "bigger text", "downloaded")...'
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-line bg-surface text-sm text-ink focus:outline-none focus:border-accent"
          />
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-line">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                category === cat ? 'bg-surface text-ink shadow-xs border border-line' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {results.length === 0 ? (
          <div className="lc-card rounded-xl p-8 text-center text-ink-muted text-sm">
            No matching questions found. Try searching a shorter word like &ldquo;save&rdquo;, &ldquo;close&rdquo;, or &ldquo;USB&rdquo;.
          </div>
        ) : (
          results.map((faq) => {
            const expanded = openId === faq.id;
            const body = settings.plainLanguage ? faq.plainAnswer : faq.answer;
            return (
              <div key={faq.id} className="lc-card rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : faq.id)}
                  aria-expanded={expanded}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-surface-subtle transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs text-ink-muted">{faq.category}</p>
                    <h2 className="text-base font-semibold text-ink mt-0.5">{faq.question}</h2>
                  </div>
                  <span className="text-lg font-mono text-ink-muted shrink-0">
                    {expanded ? '−' : '+'}
                  </span>
                </button>

                {expanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-line space-y-4 text-sm">
                    <p className="text-ink leading-relaxed">{body}</p>
                    <ol className="space-y-1.5 text-ink-muted list-decimal list-inside">
                      {faq.steps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <VoiceBar text={`${faq.question} ${body}`} compact label="Listen to answer" />
                      <button
                        type="button"
                        onClick={() => navigate(faq.relatedModule)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
                      >
                        {faq.relatedLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
