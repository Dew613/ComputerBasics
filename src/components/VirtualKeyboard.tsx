import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { KEYBOARD_ROWS, ALL_KEYS } from '../data/curriculum';
import { KeyInfo } from '../types';
import { useApp } from '../context/AppContext';

interface VirtualKeyboardProps {
  selectedKeyCode?: string | null;
  highlightKeyCode?: string | null;
  dimOthers?: boolean;
  onKeyPress?: (key: KeyInfo) => void;
  listenPhysicalKeyboard?: boolean;
  connectWindowsKey?: boolean;
  compact?: boolean;
  practiceMode?: boolean;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  selectedKeyCode,
  highlightKeyCode,
  dimOthers = false,
  onKeyPress,
  listenPhysicalKeyboard = false,
  connectWindowsKey = true,
  compact = false,
  practiceMode = false,
}) => {
  const { settings, toggleStartMenu } = useApp();
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [capsActive, setCapsActive] = useState(false);
  const [shiftActive, setShiftActive] = useState(false);

  const handleTrigger = (key: KeyInfo) => {
    setPressedCode(key.code);
    window.setTimeout(() => setPressedCode((cur) => (cur === key.code ? null : cur)), 180);

    if (key.code === 'CapsLock') {
      setCapsActive((c) => !c);
    }
    if (key.code === 'ShiftLeft' || key.code === 'ShiftRight') {
      setShiftActive((s) => !s);
    } else if (shiftActive && key.category !== 'modifier') {
      setShiftActive(false);
    }

    if (connectWindowsKey && key.code === 'MetaLeft') {
      toggleStartMenu();
    }

    onKeyPress?.(key);
  };

  useEffect(() => {
    if (!listenPhysicalKeyboard) return;
    const onDown = (e: KeyboardEvent) => {
      const match = ALL_KEYS.find((k) => k.code === e.code);
      if (match) {
        setPressedCode(match.code);
        if (e.code === 'CapsLock') setCapsActive(e.getModifierState('CapsLock'));
      }
    };
    const onUp = () => setPressedCode(null);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [listenPhysicalKeyboard]);

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div
        className={`min-w-[660px] rounded-xl border border-line bg-[#E9EFEA] dark:bg-[#1A201D] select-none ${
          compact ? 'p-2.5 space-y-1.5' : 'p-4 space-y-2'
        }`}
        role="group"
        aria-label="Interactive virtual Windows laptop keyboard"
      >
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex gap-1.5">
            {row.map((key) => {
              const isHighlighted =
                !practiceMode &&
                settings.guidedHighlights &&
                highlightKeyCode === key.code;
              const isSelected = selectedKeyCode === key.code;
              const isPressed = pressedCode === key.code;
              const isDimmed =
                dimOthers && !practiceMode && highlightKeyCode && highlightKeyCode !== key.code;
              const isWin = key.code === 'MetaLeft';
              const isCapsOn = key.code === 'CapsLock' && capsActive;
              const isShiftOn = (key.code === 'ShiftLeft' || key.code === 'ShiftRight') && shiftActive;

              const flexGrow = key.width ?? 1;
              const rowHeight = rIdx === 0 ? (compact ? 'h-7' : 'h-8') : compact ? 'h-9' : 'h-11';

              return (
                <button
                  key={key.code}
                  type="button"
                  onClick={() => handleTrigger(key)}
                  style={{ flex: `${flexGrow} 1 0%` }}
                  aria-label={key.name}
                  className={`relative ${rowHeight} rounded-md border text-center font-medium transition-all duration-150 flex flex-col items-center justify-center cursor-pointer ${
                    isHighlighted
                      ? 'bg-accent text-white border-accent z-10 lc-target-ring font-semibold'
                      : isSelected
                      ? 'bg-accent-soft text-accent-ink border-accent ring-2 ring-accent/40 font-semibold'
                      : isPressed
                      ? 'bg-accent/25 text-ink border-accent scale-[0.97]'
                      : isCapsOn || isShiftOn
                      ? 'bg-accent-soft text-accent-ink border-accent'
                      : 'bg-surface text-ink border-line hover:border-line-strong hover:bg-surface-subtle shadow-[0_1px_0_var(--lc-line-strong)]'
                  } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
                >
                  {isHighlighted && settings.showPointers && (
                    <span
                      className="absolute -top-7 left-1/2 -translate-x-1/2 bg-accent text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-sm flex items-center gap-0.5 whitespace-nowrap lc-pointer-bob pointer-events-none z-20"
                      aria-hidden="true"
                    >
                      <ArrowDown className="w-3 h-3" /> Here
                    </span>
                  )}

                  {key.subLabel && (
                    <span
                      className={`text-[10px] leading-none font-mono ${
                        isHighlighted ? 'text-white/80' : 'text-ink-muted'
                      }`}
                    >
                      {key.subLabel}
                    </span>
                  )}

                  {isWin ? (
                    <span className="inline-flex items-center gap-1 text-[11px]">
                      <svg
                        viewBox="0 0 16 16"
                        className="w-3.5 h-3.5 fill-current"
                        aria-hidden="true"
                      >
                        <rect x="1" y="1" width="6.2" height="6.2" rx="0.6" />
                        <rect x="8.8" y="1" width="6.2" height="6.2" rx="0.6" />
                        <rect x="1" y="8.8" width="6.2" height="6.2" rx="0.6" />
                        <rect x="8.8" y="8.8" width="6.2" height="6.2" rx="0.6" />
                      </svg>
                      {!compact && <span>Win</span>}
                    </span>
                  ) : (
                    <span
                      className={`${
                        key.label.length > 3
                          ? 'text-[10px] sm:text-[11px]'
                          : rIdx === 0
                          ? 'text-[10px] font-mono'
                          : 'text-xs sm:text-sm'
                      } leading-tight whitespace-nowrap`}
                    >
                      {key.code === 'Space' ? (compact ? '' : 'Spacebar') : key.label}
                    </span>
                  )}

                  {(isCapsOn || isShiftOn) && (
                    <span className="text-[9px] leading-none text-accent-ink font-semibold mt-0.5">
                      ON
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
