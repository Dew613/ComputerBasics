import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MODULE_CONTEXT_HELP } from '../data/curriculum';
import { VoiceBar } from './VoiceBar';

export const ContextualHelpDrawer: React.FC = () => {
  const {
    activeModule,
    previousModule,
    helpDrawerOpen,
    setHelpDrawerOpen,
    navigate,
    goBack,
    triggerRepeatInstruction,
  } = useApp();
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
  }, [activeModule, helpDrawerOpen]);

  useEffect(() => {
    if (!helpDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHelpDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [helpDrawerOpen, setHelpDrawerOpen]);

  if (!helpDrawerOpen) return null;

  const info = MODULE_CONTEXT_HELP[activeModule];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="context-help-title"
    >
      <button
        type="button"
        aria-label="Close help panel backdrop"
        onClick={() => setHelpDrawerOpen(false)}
        className="flex-1 bg-black/35 cursor-pointer"
      />

      <div className="w-full max-w-md h-full bg-surface border-l border-line shadow-2xl flex flex-col text-ink">
        {/* Header */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent-soft text-accent-ink flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] text-ink-muted">Contextual Help</p>
              <h2 id="context-help-title" className="text-base font-semibold leading-tight">
                {info.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setHelpDrawerOpen(false)}
            aria-label="Close help panel"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          {/* Explain what I'm seeing */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-accent-ink">Explain what I&apos;m seeing</p>
              <VoiceBar text={`${info.title}. ${info.whatYouSee} Hint: ${info.hint}`} compact label="Listen" />
            </div>
            <p className="text-ink leading-relaxed">{info.whatYouSee}</p>
          </div>

          {/* Give me a hint */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-line bg-surface-subtle hover:border-accent text-left font-medium cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-accent" />
                Give me a hint
              </span>
              <span className="text-xs text-ink-muted">{showHint ? 'Hide' : 'Show'}</span>
            </button>
            {showHint && (
              <div className="p-3.5 rounded-xl bg-accent-soft/60 border border-accent/30 text-sm text-ink leading-relaxed">
                {info.hint}
              </div>
            )}
          </div>

          {/* Action shortcuts */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink-muted">Quick help actions</p>

            {info.showMeId && (
              <button
                type="button"
                onClick={() => {
                  setHelpDrawerOpen(false);
                  navigate('show-me-where', { showMeTarget: info.showMeId });
                }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-line hover:border-accent text-left cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 font-medium">
                  <Compass className="w-4 h-4 text-accent" />
                  Show me where
                </span>
                <ArrowRight className="w-4 h-4 text-ink-muted" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                triggerRepeatInstruction();
                setHelpDrawerOpen(false);
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-line hover:border-accent text-left cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 font-medium">
                <RotateCcw className="w-4 h-4 text-accent" />
                Repeat the instructions
              </span>
              <ArrowRight className="w-4 h-4 text-ink-muted" />
            </button>

            <button
              type="button"
              onClick={() => {
                setHelpDrawerOpen(false);
                navigate('what-am-i-looking-at');
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-line hover:border-accent text-left cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 font-medium">
                <Eye className="w-4 h-4 text-accent" />
                What Am I Looking At?
              </span>
              <ArrowRight className="w-4 h-4 text-ink-muted" />
            </button>

            {info.suggestedLesson && (
              <button
                type="button"
                onClick={() => {
                  setHelpDrawerOpen(false);
                  navigate(info.suggestedLesson!.id);
                }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-line hover:border-accent text-left cursor-pointer transition-colors"
              >
                <span className="font-medium text-accent-ink">{info.suggestedLesson.label}</span>
                <ArrowRight className="w-4 h-4 text-accent" />
              </button>
            )}

            {previousModule !== activeModule && (
              <button
                type="button"
                onClick={() => {
                  setHelpDrawerOpen(false);
                  goBack();
                }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-line hover:border-accent text-left cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 font-medium">
                  <ArrowLeft className="w-4 h-4 text-ink-muted" />
                  Return to previous screen
                </span>
              </button>
            )}
          </div>

          {/* Gentle tips */}
          <div className="pt-3 border-t border-line space-y-2">
            <p className="text-xs font-semibold text-ink-muted">Friendly reminders</p>
            <ul className="space-y-1.5 text-xs text-ink-muted leading-relaxed">
              {info.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-accent font-semibold" aria-hidden="true">·</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-line bg-surface-subtle flex items-center justify-between text-xs">
          <span className="text-ink-muted">Need another answer?</span>
          <button
            type="button"
            onClick={() => {
              setHelpDrawerOpen(false);
              navigate('help-center');
            }}
            className="font-semibold text-accent-ink hover:underline cursor-pointer"
          >
            Open Help Center →
          </button>
        </div>
      </div>
    </div>
  );
};
