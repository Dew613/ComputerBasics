import React, { useState } from 'react';
import { Check, Info, Lock, Moon, Power, RotateCw } from 'lucide-react';
import { LessonHeader } from '../components/LessonHeader';
import { VirtualLaptop } from '../components/VirtualLaptop';
import { WindowsOS } from '../components/windows/WindowsOS';
import { ALL_KEYS, LAPTOP_PARTS } from '../data/curriculum';
import { LaptopViewMode } from '../types';
import { useApp } from '../context/AppContext';
import { VoiceBar } from '../components/VoiceBar';

export const MeetYourLaptop: React.FC = () => {
  const { settings, navigate } = useApp();
  const [view, setView] = useState<LaptopViewMode>('front');
  const [selectedId, setSelectedId] = useState<string>('screen');

  const selectedPart = LAPTOP_PARTS.find((p) => p.id === selectedId);
  const selectedKey = ALL_KEYS.find((k) => k.code === selectedId);

  const viewParts = LAPTOP_PARTS.filter((p) => p.view === view);

  const descriptionText = selectedPart
    ? `${selectedPart.name}. Location: ${selectedPart.location} ${
        settings.plainLanguage ? selectedPart.plainSummary : selectedPart.summary
      } Example: ${selectedPart.example}`
    : selectedKey
    ? `${selectedKey.name}. ${settings.plainLanguage ? selectedKey.plainPurpose : selectedKey.purpose}`
    : 'Click any part on the virtual laptop to see what it is called and what it does.';

  return (
    <div className="max-w-6xl mx-auto">
      <LessonHeader
        moduleId="meet-laptop"
        kicker="Getting Started"
        title="Meet Your Laptop"
        subtitle="Switch between the Front, Keyboard, and Side views. Click any part to highlight it in green and learn what it does."
        nextModule={{ id: 'power-on-off', label: 'Next: On & Off' }}
      />

      {/* View switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-line">
          {(
            [
              ['front', 'Front View'],
              ['keyboard', 'Keyboard View'],
              ['side', 'Side Ports View'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setView(id);
                if (id === 'front') setSelectedId('screen');
                if (id === 'keyboard') setSelectedId('MetaLeft');
                if (id === 'side') setSelectedId('usb-a');
              }}
              className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                view === id
                  ? 'bg-surface text-ink shadow-xs border border-line'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('connecting-devices')}
          className="text-sm font-medium text-accent-ink hover:underline cursor-pointer"
        >
          Practice plugging in devices →
        </button>
      </div>

      {/* Two-zone sandbox layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <div className="lc-card rounded-xl p-5 sm:p-6">
          <VirtualLaptop
            view={view}
            selectedPartId={selectedId}
            onSelectPart={(id) => setSelectedId(id)}
          />

          {/* Quick part buttons for keyboard/easy accessibility */}
          {view !== 'keyboard' && (
            <div className="mt-5 pt-4 border-t border-line flex flex-wrap gap-2">
              {viewParts.map((part) => (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedId(part.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    selectedId === part.id
                      ? 'bg-accent-soft border-accent text-accent-ink'
                      : 'bg-surface-subtle border-line text-ink hover:border-line-strong'
                  }`}
                >
                  {part.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Component Explanation Panel */}
        <aside className="lc-card rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-accent-ink">Selected Component</p>
              <h2 className="text-xl font-semibold text-ink mt-0.5">
                {selectedPart?.name || selectedKey?.name || 'Pick a part'}
              </h2>
            </div>
            <VoiceBar text={descriptionText} compact label="Listen" />
          </div>

          {selectedPart && (
            <div className="space-y-3.5 text-sm">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Where to find it</p>
                <p className="text-ink mt-0.5 leading-relaxed">{selectedPart.location}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-muted">What it does</p>
                <p className="text-ink mt-0.5 leading-relaxed">
                  {settings.plainLanguage ? selectedPart.plainSummary : selectedPart.summary}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-muted">When you use it</p>
                <p className="text-ink mt-0.5 leading-relaxed">{selectedPart.whenUsed}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-surface-subtle border border-line">
                <p className="text-xs font-semibold text-ink-muted">Real-world example</p>
                <p className="text-ink mt-0.5 leading-relaxed">{selectedPart.example}</p>
              </div>
              {selectedPart.connectorTip && (
                <div className="p-3 rounded-lg bg-accent-soft/60 border border-accent/25 text-xs text-accent-ink">
                  <strong>Connector shape tip:</strong> {selectedPart.connectorTip}
                </div>
              )}
            </div>
          )}

          {selectedKey && (
            <div className="space-y-3.5 text-sm">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Where it sits</p>
                <p className="text-ink mt-0.5">{selectedKey.location}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-muted">What it does</p>
                <p className="text-ink mt-0.5 leading-relaxed">
                  {settings.plainLanguage ? selectedKey.plainPurpose : selectedKey.purpose}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-surface-subtle border border-line">
                <p className="text-xs font-semibold text-ink-muted">Example</p>
                <p className="text-ink mt-0.5">{selectedKey.example}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('keyboard')}
                className="w-full py-2 rounded-lg border border-line hover:border-accent text-xs font-medium text-accent-ink cursor-pointer"
              >
                Open Full Keyboard &amp; Typing Practice →
              </button>
            </div>
          )}

          {/* Manufacturer variation note */}
          <div className="pt-4 border-t border-line flex items-start gap-2.5 text-xs text-ink-muted">
            <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Good to know:</strong> Laptop brands (like Dell, HP, Lenovo, and ASUS) arrange ports and power buttons in slightly different spots. Recognizing the <em>shape</em> helps on any laptop!
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const PowerOnOff: React.FC = () => {
  const { vm, powerOnLaptop, setPowerState, navigate } = useApp();

  const statusText =
    vm.powerState === 'off'
      ? 'Currently turned off. Click the Power button on the laptop to turn it on!'
      : vm.powerState === 'booting'
      ? 'Starting up Windows... just a quick moment.'
      : vm.powerState === 'sleeping'
      ? 'Currently sleeping. Tap the Power button to wake it up immediately.'
      : 'Currently turned on and running!';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <LessonHeader
        moduleId="power-on-off"
        kicker="Getting Started"
        title="Turning Your Computer On & Off"
        subtitle="Practice starting your virtual laptop, putting it to sleep, restarting it, and shutting it down safely."
        nextModule={{ id: 'logging-in', label: 'Next: Logging In' }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        <div className="lc-card rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-ink">{statusText}</span>
          </div>

          <VirtualLaptop
            view="front"
            highlightPartId={vm.powerState === 'off' || vm.powerState === 'sleeping' ? 'power-button' : null}
            onPowerPress={() => {
              if (vm.powerState === 'off' || vm.powerState === 'sleeping') {
                powerOnLaptop();
              } else {
                setPowerState('sleeping');
              }
            }}
          />

          <div className="pt-3 border-t border-line flex flex-wrap gap-2">
            <button
              type="button"
              onClick={powerOnLaptop}
              disabled={vm.powerState === 'on' || vm.powerState === 'booting'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-45 text-white text-sm font-medium cursor-pointer disabled:cursor-default"
            >
              <Power className="w-4 h-4" /> Turn On / Wake
            </button>
            <button
              type="button"
              onClick={() => setPowerState('sleeping')}
              disabled={vm.powerState !== 'on'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle disabled:opacity-45 text-sm font-medium cursor-pointer disabled:cursor-default"
            >
              <Moon className="w-4 h-4" /> Sleep
            </button>
            <button
              type="button"
              onClick={() => {
                setPowerState('booting');
                window.setTimeout(() => powerOnLaptop(), 60);
              }}
              disabled={vm.powerState !== 'on'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle disabled:opacity-45 text-sm font-medium cursor-pointer disabled:cursor-default"
            >
              <RotateCw className="w-4 h-4" /> Restart
            </button>
            <button
              type="button"
              onClick={() => setPowerState('off')}
              disabled={vm.powerState === 'off'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-red-50 dark:hover:bg-red-950/40 text-red-700 dark:text-red-300 disabled:opacity-45 text-sm font-medium cursor-pointer disabled:cursor-default"
            >
              <Power className="w-4 h-4" /> Shut Down
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="lc-card rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-ink">What each power option means</h2>
            <div className="space-y-3 text-sm">
              <div className="pb-3 border-b border-line">
                <p className="font-semibold text-ink">Turn On (Power Button)</p>
                <p className="text-ink-muted mt-0.5 leading-relaxed">
                  Press the Power button once lightly. Wait 15–30 seconds for the welcome clock to appear.
                </p>
              </div>
              <div className="pb-3 border-b border-line">
                <p className="font-semibold text-ink">Sleep (Best for short breaks)</p>
                <p className="text-ink-muted mt-0.5 leading-relaxed">
                  Pauses your laptop like setting a bookmark. Your open letters stay right where you left them, and it wakes up in seconds.
                </p>
              </div>
              <div className="pb-3 border-b border-line">
                <p className="font-semibold text-ink">Restart (Helpful refresh)</p>
                <p className="text-ink-muted mt-0.5 leading-relaxed">
                  Closes everything cleanly and turns the laptop right back on. Great when installing updates or if something feels stuck.
                </p>
              </div>
              <div>
                <p className="font-semibold text-ink">Shut Down (Best overnight)</p>
                <p className="text-ink-muted mt-0.5 leading-relaxed">
                  Always shut down from the <strong>Start menu → Power icon</strong> inside Windows rather than holding down the physical button.
                </p>
              </div>
            </div>
          </div>

          {vm.powerState === 'on' && !vm.isLoggedIn && (
            <div className="lc-card rounded-xl p-4 bg-accent-soft/50 border-accent/30 flex items-center justify-between gap-3">
              <p className="text-sm text-ink font-medium">
                Your practice laptop is awake! Ready to sign in?
              </p>
              <button
                type="button"
                onClick={() => navigate('logging-in')}
                className="px-3.5 py-2 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover cursor-pointer whitespace-nowrap shrink-0"
              >
                Go to Logging In →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const LoggingIn: React.FC = () => {
  const { vm, signOut, powerOnLaptop, navigate, markModuleCompleted } = useApp();

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <LessonHeader
        moduleId="logging-in"
        kicker="Getting Started"
        title="Logging In to Windows"
        subtitle="Practice unlocking the Windows lock screen with our fictional profile (Margaret Brooks). Once signed in, you land directly on your shared practice desktop."
        nextModule={{ id: 'keyboard', label: 'Next: The Keyboard' }}
      />

      {/* Guidance strip */}
      <div className="lc-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="space-y-0.5">
          {vm.isLoggedIn ? (
            <p className="font-medium text-accent-ink inline-flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              You are signed in as {vm.userProfileName}! This exact desktop is shared across every Windows lesson.
            </p>
          ) : vm.powerState !== 'on' ? (
            <p className="font-medium text-ink">First, turn on the practice laptop below.</p>
          ) : !vm.lockScreenDismissed ? (
            <p className="font-medium text-ink">
              Step 1: Click anywhere on the lock screen (with the large clock) to reveal the sign-in box.
            </p>
          ) : (
            <p className="font-medium text-ink">
              Step 2: Type our sample PIN <span className="font-mono font-semibold text-accent-ink">1234</span> and click Sign In.
            </p>
          )}
          <p className="text-xs text-ink-muted">
            Privacy note: Never enter a real personal password. This simulator only uses a fictional sample account.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {vm.powerState !== 'on' && (
            <button
              type="button"
              onClick={powerOnLaptop}
              className="px-3.5 py-2 rounded-lg bg-accent text-white text-xs font-medium cursor-pointer"
            >
              Turn On Laptop
            </button>
          )}
          {vm.isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Practice Signing In Again
              </button>
              <button
                type="button"
                onClick={() => {
                  markModuleCompleted('logging-in');
                  navigate('desktop-explorer');
                }}
                className="px-3.5 py-2 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover cursor-pointer"
              >
                Explore Desktop →
              </button>
            </>
          ) : null}
        </div>
      </div>

      <WindowsOS heightClass="h-[520px] sm:h-[560px]" />
    </div>
  );
};
