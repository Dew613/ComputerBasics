import React, { useCallback, useRef, useState } from 'react';
import { Check, FileText, Folder, MousePointer2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface VirtualTrackpadProps {
  onGestureComplete?: (gesture: 'move' | 'single' | 'double' | 'right' | 'scroll' | 'drag') => void;
  compact?: boolean;
}

type VirtualTargetId =
  | 'practice-btn'
  | 'right-click-btn'
  | 'recipe-note'
  | 'sample-folder'
  | 'scroll-up'
  | 'scroll-down'
  | 'scroll-box'
  | null;

const TARGET_LABELS: Record<Exclude<VirtualTargetId, null>, string> = {
  'practice-btn': 'Practice Button',
  'right-click-btn': 'Try Right-Click',
  'recipe-note': 'Recipe.txt',
  'sample-folder': 'Sample Folder',
  'scroll-up': 'Scroll Up',
  'scroll-down': 'Scroll Down',
  'scroll-box': 'Garden Checklist',
};

export const VirtualTrackpad: React.FC<VirtualTrackpadProps> = ({
  onGestureComplete,
  compact = false,
}) => {
  const { settings } = useApp();
  const [cursor, setCursor] = useState({ x: 18, y: 60 });
  const [hoveredTarget, setHoveredTarget] = useState<VirtualTargetId>(null);
  const [clickRipple, setClickRipple] = useState(false);
  const [feedback, setFeedback] = useState(
    'Slide across the trackpad surface below to aim the arrow, then tap/click right on the surface!'
  );
  const [buttonClicks, setButtonClicks] = useState(0);
  const [folderOpened, setFolderOpened] = useState(false);
  const [contextMenuOpen, setContextMenuOpen] = useState(false);
  const [noteInFolder, setNoteInFolder] = useState(false);
  const [draggingNote, setDraggingNote] = useState(false);
  const [scrollPos, setScrollPos] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const targetRefs = useRef<Record<string, HTMLElement | null>>({});
  const movedRef = useRef(false);

  const registerTarget = (id: Exclude<VirtualTargetId, null>) => (el: HTMLElement | null) => {
    targetRefs.current[id] = el;
  };

  const markDone = useCallback(
    (g: 'move' | 'single' | 'double' | 'right' | 'scroll' | 'drag', msg: string) => {
      setFeedback(msg);
      setCompleted((prev) => (prev.includes(g) ? prev : [...prev, g]));
      onGestureComplete?.(g);
    },
    [onGestureComplete]
  );

  const pulseCursor = () => {
    setClickRipple(true);
    window.setTimeout(() => setClickRipple(false), 220);
  };

  const hitTestCursor = useCallback((xPct: number, yPct: number): VirtualTargetId => {
    const stage = stageRef.current;
    if (!stage) return null;
    const stageRect = stage.getBoundingClientRect();
    const px = stageRect.left + (xPct / 100) * stageRect.width;
    const py = stageRect.top + (yPct / 100) * stageRect.height;

    const order: Exclude<VirtualTargetId, null>[] = [
      'practice-btn',
      'right-click-btn',
      'recipe-note',
      'sample-folder',
      'scroll-up',
      'scroll-down',
      'scroll-box',
    ];

    for (const id of order) {
      const el = targetRefs.current[id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      // Generous 6px padding so aiming feels comfortable for beginners
      if (px >= r.left - 6 && px <= r.right + 6 && py >= r.top - 6 && py <= r.bottom + 6) {
        return id;
      }
    }
    return null;
  }, []);

  const handlePadMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(2, Math.min(98, ((e.clientX - rect.left) / rect.width) * 100));
    const ny = Math.max(4, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    setCursor({ x: nx, y: ny });
    setHoveredTarget(hitTestCursor(nx, ny));
    if (!movedRef.current) {
      movedRef.current = true;
      markDone('move', 'Nice! Moving your finger smoothly moves the arrow on screen.');
    }
  };

  const triggerScroll = (delta: number) => {
    const el = scrollBoxRef.current;
    if (!el) return;
    el.scrollBy({ top: delta, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
    setScrollPos(Math.round(el.scrollTop + delta));
    markDone('scroll', 'Great! Two-finger scrolling glides up and down long pages smoothly.');
  };

  const pressPracticeButton = () => {
    setButtonClicks((c) => {
      const next = c + 1;
      markDone(
        'single',
        `Wonderful single-click! You pressed the Practice Button ${next} time${next === 1 ? '' : 's'}.`
      );
      return next;
    });
  };

  const openSampleFolder = () => {
    setFolderOpened(true);
    markDone('double', 'Success! Double-clicking ("click-click") opens folders right away.');
  };

  const openContextMenu = () => {
    setContextMenuOpen(true);
    markDone('right', 'Nicely done! Right-clicking opens a small menu of helpful extra actions.');
  };

  const performVirtualSingleClick = (fromButton = false) => {
    pulseCursor();
    const hit = hitTestCursor(cursor.x, cursor.y);
    setHoveredTarget(hit);

    if (hit === 'practice-btn') {
      setContextMenuOpen(false);
      pressPracticeButton();
      return;
    }
    if (hit === 'right-click-btn') {
      setContextMenuOpen((o) => !o);
      markDone('right', 'Here is what a right-click menu looks like! Click any choice inside.');
      return;
    }
    if (hit === 'recipe-note' && !noteInFolder) {
      setContextMenuOpen(false);
      if (draggingNote) {
        setDraggingNote(false);
        setFeedback('Put Recipe.txt back down. Click it again to pick it up.');
      } else {
        setDraggingNote(true);
        markDone(
          'single',
          'Recipe.txt picked up! Slide the arrow over Sample Folder and click to drop it inside.'
        );
      }
      return;
    }
    if (hit === 'sample-folder') {
      setContextMenuOpen(false);
      if (draggingNote && !noteInFolder) {
        setNoteInFolder(true);
        setDraggingNote(false);
        markDone('drag', 'Awesome! You moved Recipe.txt neatly into Sample Folder.');
      } else {
        markDone(
          'single',
          'Single-clicked Sample Folder to select it. Double-click ("click-click") to open it!'
        );
      }
      return;
    }
    if (hit === 'scroll-up') {
      triggerScroll(-60);
      return;
    }
    if (hit === 'scroll-down') {
      triggerScroll(60);
      return;
    }

    setContextMenuOpen(false);
    if (fromButton) {
      pressPracticeButton();
    } else {
      markDone(
        'single',
        'Single-click registered! Slide the arrow onto the green Practice Button, Recipe.txt, or Sample Folder and click to interact with them.'
      );
    }
  };

  const performVirtualDoubleClick = (fromButton = false) => {
    pulseCursor();
    const hit = hitTestCursor(cursor.x, cursor.y);
    setHoveredTarget(hit);

    if (hit === 'sample-folder' || fromButton) {
      openSampleFolder();
      return;
    }
    if (hit === 'practice-btn') {
      pressPracticeButton();
      markDone('double', 'Nice double-click! Try aiming at Sample Folder and double-clicking to open it.');
      return;
    }
    markDone(
      'double',
      'Great double-click timing! Now try aiming the arrow over Sample Folder and clicking twice to open it.'
    );
  };

  const performVirtualRightClick = () => {
    pulseCursor();
    openContextMenu();
  };

  const cursorScale =
    settings.cursorVisibility === 'large'
      ? 'w-8 h-8'
      : settings.cursorVisibility === 'highlight'
      ? 'w-7 h-7'
      : 'w-5 h-5';

  const resetAll = () => {
    setButtonClicks(0);
    setFolderOpened(false);
    setContextMenuOpen(false);
    setNoteInFolder(false);
    setDraggingNote(false);
    setScrollPos(0);
    setCompleted([]);
    setHoveredTarget(null);
    movedRef.current = false;
    setFeedback('Practice area reset! Slide across the trackpad surface below and click to practice.');
    if (scrollBoxRef.current) scrollBoxRef.current.scrollTop = 0;
  };

  return (
    <div className="space-y-4">
      {/* Live Feedback bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-accent-soft/60 dark:bg-accent-soft/30 px-4 py-2.5 text-sm">
        <span className="text-ink font-medium">{feedback}</span>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Practice
        </button>
      </div>

      {/* Practice Screen Area */}
      <div
        ref={stageRef}
        className={`relative rounded-xl border border-line bg-surface-subtle overflow-hidden ${
          compact ? 'p-4' : 'p-5'
        }`}
        onClick={() => setContextMenuOpen(false)}
      >
        {/* Animated Virtual Demonstration Cursor */}
        <div
          className="pointer-events-none absolute z-30 transition-[transform] duration-75"
          style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
          aria-hidden="true"
        >
          {clickRipple && (
            <span className="absolute -left-3 -top-3 w-7 h-7 rounded-full border-2 border-accent bg-accent/25 scale-125 transition-transform" />
          )}
          {settings.cursorVisibility === 'highlight' && (
            <span className="absolute -inset-2.5 rounded-full bg-accent/25 border-2 border-accent" />
          )}
          {draggingNote && (
            <span className="absolute left-4 top-3 px-1.5 py-0.5 rounded bg-surface border border-accent text-[10px] font-medium text-accent-ink shadow-xs whitespace-nowrap">
              Recipe.txt
            </span>
          )}
          <MousePointer2
            className={`${cursorScale} text-ink fill-white drop-shadow ${
              clickRipple ? 'scale-90' : 'scale-100'
            }`}
            strokeWidth={2.2}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          {/* Single Click & Right Click */}
          <div className="rounded-lg border border-line bg-surface p-4 flex flex-col items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-ink-muted">1. Single-Click & Right-Click</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Tap once to press, or right-click for a menu.
              </p>
            </div>
            <div className="relative flex flex-wrap gap-2 w-full">
              <button
                ref={registerTarget('practice-btn')}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  pressPracticeButton();
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openContextMenu();
                }}
                className={`px-3.5 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-all cursor-pointer ${
                  hoveredTarget === 'practice-btn' ? 'ring-3 ring-accent/50 bg-accent-hover scale-[1.03]' : ''
                }`}
              >
                Practice Button ({buttonClicks})
              </button>
              <button
                ref={registerTarget('right-click-btn')}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setContextMenuOpen((o) => !o);
                  markDone(
                    'right',
                    'Here is what a right-click menu looks like! You can click any option inside.'
                  );
                }}
                className={`px-2.5 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer transition-all ${
                  hoveredTarget === 'right-click-btn' ? 'ring-2 ring-accent border-accent bg-accent-soft/50' : ''
                }`}
              >
                Try Right-Click
              </button>

              {contextMenuOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 top-11 z-20 w-44 rounded-lg border border-line bg-surface shadow-md py-1 text-xs"
                >
                  {['Open', 'Rename', 'Copy', 'Cancel'].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setContextMenuOpen(false);
                        setFeedback(`You picked "${item}" from the right-click menu.`);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-accent-soft hover:text-accent-ink cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Double Click & Drag-and-Drop */}
          <div className="rounded-lg border border-line bg-surface p-4 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-ink-muted">2. Double-Click & Drag</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Double-click the folder to open it, or click the note then the folder to move it.
              </p>
            </div>
            <div className="flex items-center justify-around gap-3 py-1">
              {!noteInFolder ? (
                <button
                  ref={registerTarget('recipe-note')}
                  type="button"
                  draggable
                  onDragStart={() => setDraggingNote(true)}
                  onDragEnd={() => setDraggingNote(false)}
                  onClick={() => {
                    if (draggingNote) {
                      setDraggingNote(false);
                    } else {
                      setDraggingNote(true);
                      setFeedback('Note picked up! Now click Sample Folder next to it to drop it inside.');
                    }
                  }}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border cursor-grab transition-all ${
                    draggingNote
                      ? 'border-accent bg-accent-soft scale-105'
                      : hoveredTarget === 'recipe-note'
                      ? 'border-accent ring-2 ring-accent/50 bg-accent-soft/40 scale-105'
                      : 'border-line hover:border-accent'
                  }`}
                >
                  <FileText className="w-7 h-7 text-accent" />
                  <span className="text-xs font-medium">Recipe.txt</span>
                </button>
              ) : (
                <span className="text-xs text-accent-ink font-medium inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Moved!
                </span>
              )}

              <button
                ref={registerTarget('sample-folder')}
                type="button"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  setNoteInFolder(true);
                  setDraggingNote(false);
                  markDone('drag', 'Awesome! You dragged Recipe.txt neatly into the folder.');
                }}
                onClick={() => {
                  if (draggingNote) {
                    setNoteInFolder(true);
                    setDraggingNote(false);
                    markDone('drag', 'Awesome! You moved Recipe.txt neatly into the folder.');
                  } else {
                    setFeedback('Single-clicked the folder to select it. Try clicking twice quickly to open it!');
                  }
                }}
                onDoubleClick={openSampleFolder}
                className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border cursor-pointer transition-all ${
                  hoveredTarget === 'sample-folder'
                    ? 'border-accent ring-2 ring-accent/60 bg-accent-soft/60 scale-105'
                    : folderOpened
                    ? 'border-accent bg-accent-soft'
                    : draggingNote
                    ? 'border-accent border-dashed bg-accent-soft/40'
                    : 'border-line hover:border-accent'
                }`}
              >
                <Folder className="w-7 h-7 text-amber-500 fill-amber-400/30" />
                <span className="text-xs font-medium">
                  {folderOpened ? 'Folder Opened!' : 'Sample Folder'}
                </span>
              </button>
            </div>
          </div>

          {/* Two-Finger Scrolling */}
          <div className="rounded-lg border border-line bg-surface p-4 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink-muted">3. Scrolling a Page</p>
              <div className="flex gap-1">
                <button
                  ref={registerTarget('scroll-up')}
                  type="button"
                  onClick={() => triggerScroll(-60)}
                  className={`px-2 py-0.5 rounded border border-line text-xs hover:bg-surface-subtle cursor-pointer ${
                    hoveredTarget === 'scroll-up' ? 'ring-2 ring-accent border-accent bg-accent-soft' : ''
                  }`}
                >
                  Up
                </button>
                <button
                  ref={registerTarget('scroll-down')}
                  type="button"
                  onClick={() => triggerScroll(60)}
                  className={`px-2 py-0.5 rounded border border-line text-xs hover:bg-surface-subtle cursor-pointer ${
                    hoveredTarget === 'scroll-down' ? 'ring-2 ring-accent border-accent bg-accent-soft' : ''
                  }`}
                >
                  Down
                </button>
              </div>
            </div>
            <div
              ref={(el) => {
                scrollBoxRef.current = el;
                targetRefs.current['scroll-box'] = el;
              }}
              onScroll={(e) => {
                const top = Math.round(e.currentTarget.scrollTop);
                if (Math.abs(top - scrollPos) > 10) {
                  setScrollPos(top);
                  markDone('scroll', 'Smooth scrolling! Two fingers sliding up or down scrolls any webpage.');
                }
              }}
              className={`h-24 overflow-y-auto rounded-md border bg-surface-subtle p-2.5 text-xs text-ink-muted space-y-2 leading-relaxed ${
                hoveredTarget === 'scroll-box' ? 'border-accent ring-1 ring-accent' : 'border-line'
              }`}
            >
              <p className="font-medium text-ink">Spring Garden Checklist</p>
              <p>1. Water the lavender along the stone path in the early morning.</p>
              <p>2. Trim faded daisy stems to encourage fresh blooms.</p>
              <p>3. Refill the wooden birdbath with clean cool water.</p>
              <p>4. Check tomato leaves after warm afternoons.</p>
              <p className="text-accent-ink font-medium">You reached the bottom of the list!</p>
            </div>
          </div>
        </div>
      </div>

      {/* Physical Virtual Trackpad Surface */}
      <div className="max-w-lg mx-auto">
        <div className="rounded-xl border-2 border-line-strong bg-[#DFE6E1] dark:bg-[#26302B] overflow-hidden shadow-inner select-none">
          {/* Interactive touch surface — pointer move, click, double-click, right-click, scroll ALL work directly here! */}
          <div
            role="application"
            aria-label="Virtual trackpad touch surface. Slide to move the arrow, click, double-click, right-click, or scroll."
            onPointerMove={handlePadMove}
            onClick={() => performVirtualSingleClick(false)}
            onDoubleClick={() => performVirtualDoubleClick(false)}
            onContextMenu={(e) => {
              e.preventDefault();
              performVirtualRightClick();
            }}
            onWheel={(e) => {
              e.preventDefault();
              triggerScroll(e.deltaY > 0 ? 45 : -45);
            }}
            className="h-36 sm:h-40 flex flex-col items-center justify-center text-center px-4 cursor-pointer active:bg-accent/10 transition-colors"
          >
            <p className="text-sm font-medium text-ink">Virtual Trackpad Surface</p>
            <p className="text-xs text-ink-muted mt-1">
              {hoveredTarget
                ? `Pointing at: ${TARGET_LABELS[hoveredTarget]} — click right here!`
                : 'Slide to move the arrow above · Click, double-click, right-click, or scroll right here'}
            </p>
            <span className="mt-2 text-[11px] font-mono text-ink-muted tabular-nums">
              Pointer: {Math.round(cursor.x)}%, {Math.round(cursor.y)}%
            </span>
          </div>

          {/* Separate bottom physical buttons — hovering here does NOT move the virtual arrow! */}
          <div className="grid grid-cols-3 border-t border-line-strong bg-surface/75 dark:bg-surface/50 divide-x divide-line-strong text-xs font-medium">
            <button
              type="button"
              onClick={() => performVirtualSingleClick(true)}
              className="py-2.5 hover:bg-accent-soft hover:text-accent-ink transition-colors cursor-pointer"
            >
              Left Click (Single)
            </button>
            <button
              type="button"
              onClick={() => performVirtualDoubleClick(true)}
              className="py-2.5 hover:bg-accent-soft hover:text-accent-ink transition-colors cursor-pointer"
            >
              Double-Click
            </button>
            <button
              type="button"
              onClick={performVirtualRightClick}
              className="py-2.5 hover:bg-accent-soft hover:text-accent-ink transition-colors cursor-pointer"
            >
              Right Click (Menu)
            </button>
          </div>
        </div>

        {/* Quiet progress text */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-ink-muted">
          {(
            [
              ['move', 'Move'],
              ['single', 'Single-click'],
              ['double', 'Double-click'],
              ['right', 'Right-click'],
              ['drag', 'Drag & drop'],
              ['scroll', 'Scroll'],
            ] as const
          ).map(([id, label]) => {
            const done = completed.includes(id);
            return (
              <span
                key={id}
                className={done ? 'text-accent-ink font-semibold inline-flex items-center gap-1' : ''}
              >
                {done && <Check className="w-3 h-3" />}
                {label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
