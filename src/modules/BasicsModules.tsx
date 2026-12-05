import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, Search } from 'lucide-react';
import { LessonHeader } from '../components/LessonHeader';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import { VirtualTrackpad } from '../components/VirtualTrackpad';
import { WindowsOS } from '../components/windows/WindowsOS';
import { ALL_KEYS } from '../data/curriculum';
import { KeyInfo } from '../types';
import { useApp } from '../context/AppContext';
import { VoiceBar } from '../components/VoiceBar';

const TYPING_EXERCISES = [
  {
    id: 'name',
    title: 'Type your first name',
    instruction: 'Type your name (or any friendly name like "Margaret") into the box below.',
    hint: 'You can use your real physical keyboard OR click the letters on the virtual keyboard.',
    target: '',
    check: (val: string) => val.trim().length >= 2,
    success: 'Lovely! You typed your name cleanly.',
  },
  {
    id: 'space',
    title: 'Use the Spacebar',
    instruction: 'Type two words separated by one space: good morning',
    hint: 'Tap the long Spacebar at the bottom once between "good" and "morning".',
    target: 'good morning',
    check: (val: string) => val.trim().toLowerCase() === 'good morning',
    success: 'Great spacing! The Spacebar puts tidy room between words.',
  },
  {
    id: 'capitals',
    title: 'Create capital letters',
    instruction: 'Hold Shift to type a capital letter at the start: Hello Windows',
    hint: 'Click or hold Shift, then press H (and later W) for capital letters.',
    target: 'Hello Windows',
    check: (val: string) => val.trim() === 'Hello Windows',
    success: 'Spot on! Holding Shift makes just one capital letter at a time.',
  },
  {
    id: 'backspace',
    title: 'Correct a mistake with Backspace',
    instruction: 'Fix the extra letters below so the box reads simply: garden',
    initial: 'gardennn',
    hint: 'Click the box and tap Backspace twice to erase the two extra "n" letters.',
    target: 'garden',
    check: (val: string) => val.trim().toLowerCase() === 'garden',
    success: 'Wonderful! Mistakes are always easy to erase with Backspace.',
  },
  {
    id: 'enter',
    title: 'Press Enter for a new line',
    instruction: 'Type a word, press Enter, and type a second word on the new line.',
    hint: 'Press the big Enter key on the right side to jump down to line two.',
    target: '',
    multiline: true,
    check: (val: string) => {
      const lines = val.split('\n').map((l) => l.trim()).filter(Boolean);
      return lines.length >= 2;
    },
    success: 'Nicely done! Pressing Enter starts a fresh line or paragraph.',
  },
  {
    id: 'sentence',
    title: 'Type a full sentence',
    instruction: 'Type this sentence with a period at the end: I can use my laptop.',
    hint: 'Capital "I", spaces between words, and a period (.) at the end.',
    target: 'I can use my laptop.',
    check: (val: string) => val.trim() === 'I can use my laptop.',
    success: 'Fantastic work! You typed a complete sentence from start to finish.',
  },
];

export const KeyboardModule: React.FC = () => {
  const { settings, vm, toggleStartMenu, signIn } = useApp();
  const [mode, setMode] = useState<'explore' | 'typing' | 'winkey'>('explore');
  const [selectedKey, setSelectedKey] = useState<KeyInfo>(
    ALL_KEYS.find((k) => k.code === 'MetaLeft') || ALL_KEYS[0]
  );
  const [exIdx, setExIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [shiftArmed, setShiftArmed] = useState(false);
  const [doneIds, setDoneIds] = useState<string[]>([]);

  const currentEx = TYPING_EXERCISES[exIdx];
  const isCurrentDone = currentEx.check(typed);

  useEffect(() => {
    if (isCurrentDone && !doneIds.includes(currentEx.id)) {
      setDoneIds((prev) => [...prev, currentEx.id]);
    }
  }, [isCurrentDone, currentEx.id, doneIds]);

  const selectExercise = (idx: number) => {
    setExIdx(idx);
    setTyped(TYPING_EXERCISES[idx].initial || '');
    setShiftArmed(false);
  };

  const handleVirtualKey = (key: KeyInfo) => {
    setSelectedKey(key);
    if (mode !== 'typing') return;

    if (key.code === 'ShiftLeft' || key.code === 'ShiftRight') {
      setShiftArmed((s) => !s);
      return;
    }
    if (key.code === 'Backspace') {
      setTyped((t) => t.slice(0, -1));
      return;
    }
    if (key.code === 'Space') {
      setTyped((t) => t + ' ');
      return;
    }
    if (key.code === 'Enter') {
      if (currentEx.multiline) setTyped((t) => t + '\n');
      return;
    }
    if (key.label.length === 1) {
      const ch = shiftArmed ? key.label.toUpperCase() : key.label.toLowerCase();
      setTyped((t) => t + ch);
      setShiftArmed(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <LessonHeader
        moduleId="keyboard"
        kicker="Learn the Basics"
        title="The Keyboard"
        subtitle="Click any key to understand its purpose, test the Windows key with your live practice Start menu, or practice relaxed typing exercises."
        nextModule={{ id: 'trackpad', label: 'Next: The Trackpad' }}
      />

      {/* Mode tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-line">
        {(
          [
            ['explore', 'Explore Keys'],
            ['winkey', 'Windows Key Demo'],
            ['typing', 'Typing Practice'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMode(id);
              if (id === 'typing') setTyped(currentEx.initial || '');
              if (id === 'winkey' && !vm.isLoggedIn) signIn();
            }}
            className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === id ? 'bg-surface text-ink shadow-xs border border-line' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'explore' && (
        <div className="space-y-5">
          <div className="lc-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-start">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 rounded-md border border-accent bg-accent-soft text-accent-ink font-mono text-sm font-semibold">
                  {selectedKey.label}
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-ink">{selectedKey.name}</h2>
                  <p className="text-xs text-ink-muted">{selectedKey.location}</p>
                </div>
              </div>
              <p className="text-sm text-ink leading-relaxed pt-1">
                {settings.plainLanguage ? selectedKey.plainPurpose : selectedKey.purpose}
              </p>
              <p className="text-xs text-ink-muted">
                <strong>Example:</strong> {selectedKey.example}
              </p>
            </div>
            <VoiceBar
              text={`${selectedKey.name}. ${selectedKey.plainPurpose} ${selectedKey.example}`}
              compact
              label="Listen"
            />
          </div>

          <VirtualKeyboard
            selectedKeyCode={selectedKey.code}
            onKeyPress={handleVirtualKey}
            listenPhysicalKeyboard
          />

          <p className="text-xs text-ink-muted text-center">
            Tip: Try pressing keys on your real keyboard too—they light up right here on the diagram.
          </p>
        </div>
      )}

      {mode === 'winkey' && (
        <div className="space-y-5">
          <div className="lc-card rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-lg font-semibold text-ink">The Windows Key opens your Start menu</h2>
              <p className="text-sm text-ink-muted">
                Click the green highlighted <strong>Win</strong> key on the virtual keyboard below—watch it open and close the real Start menu on your shared Windows desktop!
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleStartMenu()}
              className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              {vm.startMenuOpen ? 'Close Start Menu' : 'Press Windows Key'}
            </button>
          </div>

          <VirtualKeyboard
            highlightKeyCode="MetaLeft"
            onKeyPress={handleVirtualKey}
            connectWindowsKey
            compact
          />

          <WindowsOS heightClass="h-[430px]" />
        </div>
      )}

      {mode === 'typing' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {TYPING_EXERCISES.map((ex, i) => {
              const done = doneIds.includes(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExercise(i)}
                  className={`px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                    i === exIdx
                      ? 'bg-accent-soft border-accent text-accent-ink'
                      : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                  }`}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span className="truncate">{i + 1}. {ex.title}</span>
                    {done && <Check className="w-3.5 h-3.5 text-accent shrink-0" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lc-card rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">{currentEx.title}</h2>
                <p className="text-sm text-ink-muted mt-0.5">{currentEx.instruction}</p>
              </div>
              <button
                type="button"
                onClick={() => setTyped(currentEx.initial || '')}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset box
              </button>
            </div>

            {currentEx.multiline ? (
              <textarea
                rows={3}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="Type your first word, press Enter, then type another..."
                className="w-full p-3.5 rounded-lg border border-line-strong bg-surface-subtle text-base text-ink focus:outline-none focus:border-accent"
              />
            ) : (
              <input
                type="text"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="Start typing here..."
                className="w-full p-3.5 rounded-lg border border-line-strong bg-surface-subtle text-lg text-ink font-sans focus:outline-none focus:border-accent"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {isCurrentDone ? (
                <p className="text-sm font-medium text-accent-ink inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {currentEx.success}
                </p>
              ) : (
                <p className="text-xs text-ink-muted">Hint: {currentEx.hint}</p>
              )}

              {exIdx < TYPING_EXERCISES.length - 1 && (
                <button
                  type="button"
                  onClick={() => selectExercise(exIdx + 1)}
                  className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer"
                >
                  Next Exercise →
                </button>
              )}
            </div>
          </div>

          <VirtualKeyboard
            onKeyPress={handleVirtualKey}
            listenPhysicalKeyboard
            connectWindowsKey={false}
            compact
          />
        </div>
      )}
    </div>
  );
};

export const TrackpadModule: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <LessonHeader
        moduleId="trackpad"
        kicker="Learn the Basics"
        title="The Trackpad"
        subtitle="The smooth flat pad below your keyboard acts as a built-in mouse. Practice moving, clicking, double-clicking, right-clicking, dragging, and scrolling."
        nextModule={{ id: 'desktop-explorer', label: 'Next: Windows Desktop' }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
        <div className="lc-card rounded-xl p-4 space-y-1">
          <p className="font-semibold text-ink">Single-Click</p>
          <p className="text-xs text-ink-muted leading-relaxed">
            One gentle tap selects an item, clicks a button, or opens an app on the bottom taskbar.
          </p>
        </div>
        <div className="lc-card rounded-xl p-4 space-y-1">
          <p className="font-semibold text-ink">Double-Click</p>
          <p className="text-xs text-ink-muted leading-relaxed">
            Two quick taps (&ldquo;click-click&rdquo;) opens folders and files sitting on your desktop.
          </p>
        </div>
        <div className="lc-card rounded-xl p-4 space-y-1">
          <p className="font-semibold text-ink">Two-Finger Scroll</p>
          <p className="text-xs text-ink-muted leading-relaxed">
            Rest two fingers gently on the pad and slide both up or down together to scroll a webpage.
          </p>
        </div>
      </div>

      <div className="lc-card rounded-xl p-5 sm:p-6">
        <VirtualTrackpad />
      </div>
    </div>
  );
};

const DESKTOP_TASKS: { id: string; label: string; highlight: string; matchKeys: string[] }[] = [
  { id: 't-recycle', label: 'Find the Recycle Bin', highlight: 'recycle-bin', matchKeys: ['recycle-bin', 'recycle-bin:open'] },
  { id: 't-fe', label: 'Find File Explorer', highlight: 'file-explorer-taskbar', matchKeys: ['file-explorer-taskbar', 'file-explorer-desktop'] },
  { id: 't-start', label: 'Find & open the Start button', highlight: 'start-button', matchKeys: ['start-button'] },
  { id: 't-wifi', label: 'Find the Wi-Fi indicator', highlight: 'wifi-icon', matchKeys: ['wifi-icon'] },
  { id: 't-clock', label: 'Find the Clock & Date', highlight: 'clock', matchKeys: ['clock'] },
  { id: 't-folder', label: 'Double-click a desktop folder', highlight: 'desktop-folder', matchKeys: ['desktop-folder:open'] },
  { id: 't-min', label: 'Minimize an open window (—)', highlight: 'window-minimize', matchKeys: ['window-minimize'] },
];

export const DesktopExplorerModule: React.FC = () => {
  const { vm, signIn, settings } = useApp();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [guideFeedback, setGuideFeedback] = useState<string>(
    'Click any item on the practice desktop below, or pick a quick practice goal on the right.'
  );

  useEffect(() => {
    if (!vm.isLoggedIn && vm.powerState === 'on') {
      // Keep user informed instead of forcing silently, allow 1-click sign in
    }
  }, [vm.isLoggedIn, vm.powerState]);

  const activeTask = DESKTOP_TASKS.find((t) => t.id === activeTaskId);

  const handleElementClicked = (key: string) => {
    const labels: Record<string, string> = {
      'recycle-bin': 'Recycle Bin: Temporarily stores deleted files so you can restore them if needed.',
      'this-pc': 'This PC: Shows your computer’s storage drive and any plugged-in USB drives.',
      'file-explorer-desktop': 'File Explorer shortcut: Double-click to open Documents, Pictures, and Downloads.',
      'file-explorer-taskbar': 'File Explorer on Taskbar: One single click opens your filing cabinet.',
      'browser-desktop': 'Web Browser: Opens safe offline practice webpages when connected to Wi-Fi.',
      'start-button': 'Start Button: Your main doorway to apps, search, recent files, and Shut Down.',
      'taskbar-search': 'Search Box: Click and type any app or file name to find it right away.',
      'wifi-icon': 'Wi-Fi Icon: Opens your wireless network list so you can connect to the internet.',
      'volume-icon': 'Volume Icon: Lets you make sound louder, softer, or muted.',
      'battery-icon': 'Battery Icon: Shows how much battery charge remains.',
      clock: 'Clock & Notifications: Shows the time and opens helpful system reminders.',
      taskbar: 'Taskbar: The slim bottom bar that stays visible so you can launch and switch apps.',
      'desktop-folder': 'Desktop Folder: Double-click ("click-click") to look at the files inside.',
      'desktop-folder:open': 'You opened the desktop folder right inside File Explorer!',
      'window-minimize': 'Minimized! The window is tucked neatly onto the bottom taskbar—click its icon to bring it back.',
      'window-close': 'Closed! The window is cleanly put away.',
    };
    if (labels[key]) setGuideFeedback(labels[key]);

    DESKTOP_TASKS.forEach((task) => {
      if (task.matchKeys.includes(key) && !completedTasks.includes(task.id)) {
        setCompletedTasks((prev) => [...prev, task.id]);
        if (activeTaskId === task.id) {
          setActiveTaskId(null);
          setGuideFeedback(`Wonderful! You completed "${task.label}".`);
        }
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <LessonHeader
        moduleId="desktop-explorer"
        kicker="Learn the Basics"
        title="The Windows Desktop"
        subtitle="Explore your shared simulated Windows 11 desktop. Try clicking the Start button, taskbar icons, System Tray, and window buttons."
        nextModule={{ id: 'windows-search', label: 'Next: Windows Search' }}
      />

      {!vm.isLoggedIn && (
        <div className="lc-card rounded-xl p-4 bg-accent-soft/50 border-accent/30 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink">
            Your practice laptop is currently locked. Sign in with PIN <strong>1234</strong> below, or click the quick button:
          </p>
          <button
            type="button"
            onClick={signIn}
            className="px-3.5 py-2 rounded-lg bg-accent text-white text-xs font-medium cursor-pointer"
          >
            Quick Sign In (Margaret)
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_290px] gap-5 items-start">
        <div className="space-y-3">
          {settings.learningMode === 'beginner' && (
            <div className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm text-ink">
              {guideFeedback}
            </div>
          )}
          <WindowsOS
            heightClass="h-[520px] sm:h-[580px]"
            highlightTarget={activeTask?.highlight || null}
            onElementClicked={handleElementClicked}
          />
        </div>

        <aside className="lc-card rounded-xl p-4 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">Desktop Practice Checklist</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Click any item below to highlight it on the desktop, then try it!
            </p>
          </div>
          <div className="space-y-1.5">
            {DESKTOP_TASKS.map((task) => {
              const done = completedTasks.includes(task.id);
              const active = activeTaskId === task.id;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setActiveTaskId(active ? null : task.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent text-white border-accent font-semibold'
                      : done
                      ? 'bg-accent-soft/60 border-accent/30 text-accent-ink'
                      : 'bg-surface border-line text-ink hover:bg-surface-subtle'
                  }`}
                >
                  <span>{task.label}</span>
                  {done && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
          <div className="pt-3 border-t border-line text-xs text-ink-muted space-y-1.5">
            <p className="font-semibold text-ink">Window Top-Right Buttons</p>
            <p><strong>— Minimize:</strong> Hides window to the taskbar.</p>
            <p><strong>□ Maximize:</strong> Expands window to fill the screen.</p>
            <p><strong>× Close:</strong> Exits the application.</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const WindowsSearchModule: React.FC = () => {
  const { vm, signIn, toggleStartMenu, setSearchQuery } = useApp();

  const trySample = (term: string) => {
    if (!vm.isLoggedIn) signIn();
    toggleStartMenu(true);
    setSearchQuery(term);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <LessonHeader
        moduleId="windows-search"
        kicker="Learn the Basics"
        title="Windows Search"
        subtitle="You never have to memorize where every app lives. Open Start or click Search on the taskbar, type a few letters, and click the result."
        nextModule={{ id: 'file-explorer', label: 'Next: File Explorer' }}
      />

      <div className="lc-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-ink">
          <Search className="w-4 h-4 text-accent shrink-0" />
          <span className="font-medium">Try searching for:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Calculator', 'Notepad', 'Settings', 'File Explorer', 'Photos'].map((app) => (
            <button
              key={app}
              type="button"
              onClick={() => trySample(app)}
              className="px-3 py-1.5 rounded-lg border border-line bg-surface-subtle hover:border-accent hover:text-accent-ink text-xs font-medium transition-colors cursor-pointer"
            >
              {app}
            </button>
          ))}
        </div>
      </div>

      <WindowsOS
        heightClass="h-[520px] sm:h-[560px]"
        highlightTarget={!vm.startMenuOpen && vm.windows.length === 0 ? 'taskbar-search' : undefined}
      />
    </div>
  );
};
