import React from 'react';
import { Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useVoice } from '../hooks/useVoice';

interface VoiceBarProps {
  text: string;
  label?: string;
  compact?: boolean;
}

export const VoiceBar: React.FC<VoiceBarProps> = ({ text, label = 'Read aloud', compact = false }) => {
  const { settings, updateSettings } = useApp();
  const { supported, isSpeaking, isPaused, speak, pauseOrResume, stop } = useVoice();

  if (!settings.voiceEnabled || !supported) return null;

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-subtle ${
        compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm'
      }`}
      aria-label="Voice guidance controls"
    >
      <Volume2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
      {!isSpeaking ? (
        <button
          type="button"
          onClick={() => speak(text)}
          className="inline-flex items-center gap-1.5 font-medium text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          {label}
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={pauseOrResume}
            className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => speak(text)}
            className="inline-flex items-center gap-1 text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Replay from beginning"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-1 text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Stop reading"
          >
            <Square className="w-3 h-3 fill-current" />
            Stop
          </button>
        </>
      )}
      {!compact && (
        <label className="ml-1 inline-flex items-center gap-1.5 text-xs text-ink-muted border-l border-line pl-2.5">
          <span>Speed</span>
          <select
            value={settings.voiceRate}
            onChange={(e) => updateSettings({ voiceRate: parseFloat(e.target.value) })}
            className="bg-transparent font-mono text-ink cursor-pointer focus:outline-none"
            aria-label="Reading speed"
          >
            <option value={0.75} className="bg-surface text-ink">0.75x</option>
            <option value={0.95} className="bg-surface text-ink">Normal</option>
            <option value={1.15} className="bg-surface text-ink">1.15x</option>
          </select>
        </label>
      )}
    </div>
  );
};
