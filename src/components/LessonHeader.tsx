import React from 'react';
import { ArrowLeft, ArrowRight, Check, HelpCircle } from 'lucide-react';
import { ModuleId } from '../types';
import { useApp } from '../context/AppContext';
import { VoiceBar } from './VoiceBar';

interface LessonHeaderProps {
  moduleId: ModuleId;
  kicker: string;
  title: string;
  subtitle: string;
  voiceText?: string;
  showCompleteButton?: boolean;
  nextModule?: { id: ModuleId; label: string };
}

export const LessonHeader: React.FC<LessonHeaderProps> = ({
  moduleId,
  kicker,
  title,
  subtitle,
  voiceText,
  showCompleteButton = true,
  nextModule,
}) => {
  const { progress, markModuleCompleted, navigate, setHelpDrawerOpen } = useApp();
  const isCompleted = progress.completedModules.includes(moduleId);

  return (
    <div className="border-b border-line pb-5 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
          <button
            type="button"
            onClick={() => navigate('welcome')}
            className="inline-flex items-center gap-1 hover:text-ink transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span>{kicker}</span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-accent-ink font-semibold inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Completed
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VoiceBar text={voiceText || `${title}. ${subtitle}`} compact />
          <button
            type="button"
            onClick={() => setHelpDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-accent" />
            Need Help?
          </button>
          {showCompleteButton && (
            <button
              type="button"
              onClick={() => markModuleCompleted(moduleId)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCompleted
                  ? 'bg-accent-soft text-accent-ink border border-accent/30'
                  : 'bg-accent text-white hover:bg-accent-hover'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {isCompleted ? 'Lesson Completed' : 'Mark as Completed'}
            </button>
          )}
          {nextModule && (
            <button
              type="button"
              onClick={() => navigate(nextModule.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:border-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {nextModule.label}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-1.5 text-sm sm:text-base text-ink-muted max-w-3xl leading-relaxed">{subtitle}</p>
    </div>
  );
};
