import React from 'react';
import { ArrowDown, Camera, Power, Volume2 } from 'lucide-react';
import { LaptopViewMode } from '../types';
import { useApp } from '../context/AppContext';
import { WALLPAPER_URL } from '../data/curriculum';
import { VirtualKeyboard } from './VirtualKeyboard';

interface VirtualLaptopProps {
  view: LaptopViewMode;
  selectedPartId?: string | null;
  highlightPartId?: string | null;
  dimOthers?: boolean;
  practiceMode?: boolean;
  onSelectPart?: (partId: string) => void;
  onPowerPress?: () => void;
  screenContent?: React.ReactNode;
}

export const VirtualLaptop: React.FC<VirtualLaptopProps> = ({
  view,
  selectedPartId,
  highlightPartId,
  dimOthers = false,
  practiceMode = false,
  onSelectPart,
  onPowerPress,
  screenContent,
}) => {
  const { settings, vm } = useApp();

  const isHighlighted = (id: string) =>
    !practiceMode && settings.guidedHighlights && highlightPartId === id;

  const isDimmed = (id: string) =>
    dimOthers && !practiceMode && highlightPartId && highlightPartId !== id;

  const partRing = (id: string) => {
    if (isHighlighted(id)) return 'ring-3 ring-accent bg-accent/15 lc-target-ring z-10';
    if (selectedPartId === id) return 'ring-2 ring-accent bg-accent-soft/70 dark:bg-accent-soft/40';
    return 'hover:ring-2 hover:ring-accent/60';
  };

  if (view === 'keyboard') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-ink-muted px-1">
          <span>Enlarged Keyboard View — click any key to inspect it</span>
          <button
            type="button"
            onClick={() => {
              onPowerPress?.();
              onSelectPart?.('power-button');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-line bg-surface text-ink text-xs font-medium cursor-pointer transition-all ${partRing(
              'power-button'
            )}`}
          >
            <Power className="w-3.5 h-3.5 text-accent" />
            Power Button
          </button>
        </div>
        <VirtualKeyboard
          selectedKeyCode={selectedPartId}
          highlightKeyCode={highlightPartId}
          dimOthers={dimOthers}
          practiceMode={practiceMode}
          onKeyPress={(k) => onSelectPart?.(k.code)}
        />
      </div>
    );
  }

  if (view === 'side') {
    const usbConnected = vm.connectedDevices.includes('usb-drive');
    const mouseConnected = vm.connectedDevices.includes('mouse');
    const headphonesConnected = vm.connectedDevices.includes('headphones');
    const phoneConnected = vm.connectedDevices.includes('phone');
    const monitorConnected = vm.connectedDevices.includes('monitor');
    const printerConnected = vm.connectedDevices.includes('printer');
    const keyboardConnected = vm.connectedDevices.includes('keyboard');

    const leftPorts = [
      { id: 'charging-port', label: 'Charging Port', shape: 'barrel', connected: false },
      { id: 'usb-c', label: 'USB-C', shape: 'usbc', connected: phoneConnected },
      { id: 'hdmi', label: 'HDMI', shape: 'hdmi', connected: monitorConnected },
      { id: 'usb-a', label: 'USB-A', shape: 'usba', connected: usbConnected },
      { id: 'headphone', label: 'Headphone Jack', shape: 'jack', connected: headphonesConnected },
    ];

    const rightPorts = [
      { id: 'sd-card', label: 'SD Card Reader', shape: 'sd', connected: false },
      {
        id: 'usb-a',
        label: 'USB-A (Right)',
        shape: 'usba',
        connected: mouseConnected || printerConnected || keyboardConnected,
      },
      { id: 'ethernet', label: 'Ethernet', shape: 'ethernet', connected: false },
    ];

    const renderPortGraphic = (shape: string, active: boolean) => {
      const fill = active ? 'var(--lc-accent)' : '#252E29';
      switch (shape) {
        case 'barrel':
          return (
            <svg viewBox="0 0 36 24" className="w-9 h-6" aria-hidden="true">
              <circle cx="18" cy="12" r="8" fill={fill} stroke="#92A198" strokeWidth="1.5" />
              <circle cx="18" cy="12" r="2.2" fill="#E5EFE8" />
            </svg>
          );
        case 'usbc':
          return (
            <svg viewBox="0 0 42 24" className="w-10 h-6" aria-hidden="true">
              <rect x="6" y="7" width="30" height="10" rx="5" fill={fill} stroke="#92A198" strokeWidth="1.5" />
              <rect x="12" y="10.8" width="18" height="2.4" rx="1" fill="#CFDAD2" />
            </svg>
          );
        case 'hdmi':
          return (
            <svg viewBox="0 0 54 24" className="w-12 h-6" aria-hidden="true">
              <polygon
                points="6,6 48,6 48,14 43,18 11,18 6,14"
                fill={fill}
                stroke="#92A198"
                strokeWidth="1.5"
              />
              <rect x="13" y="10.5" width="28" height="2.6" fill="#D5DFD8" />
            </svg>
          );
        case 'usba':
          return (
            <svg viewBox="0 0 52 24" className="w-12 h-6" aria-hidden="true">
              <rect x="6" y="5" width="40" height="14" rx="1.5" fill={fill} stroke="#92A198" strokeWidth="1.5" />
              <rect x="9" y="7.5" width="34" height="4.5" fill="#3C8AC9" />
            </svg>
          );
        case 'jack':
          return (
            <svg viewBox="0 0 30 24" className="w-7 h-6" aria-hidden="true">
              <circle cx="15" cy="12" r="6.5" fill={fill} stroke="#92A198" strokeWidth="1.5" />
              <circle cx="15" cy="12" r="3" fill="#0F1411" />
            </svg>
          );
        case 'sd':
          return (
            <svg viewBox="0 0 64 24" className="w-14 h-6" aria-hidden="true">
              <rect x="4" y="8.5" width="56" height="7" rx="1.5" fill={fill} stroke="#92A198" strokeWidth="1.5" />
            </svg>
          );
        case 'ethernet':
          return (
            <svg viewBox="0 0 46 26" className="w-11 h-6" aria-hidden="true">
              <path
                d="M17,4 H29 V7 H39 V22 H7 V7 H17 Z"
                fill={fill}
                stroke="#92A198"
                strokeWidth="1.5"
              />
              <line x1="14" y1="18" x2="14" y2="21" stroke="#D9C373" strokeWidth="1.5" />
              <line x1="19" y1="18" x2="19" y2="21" stroke="#D9C373" strokeWidth="1.5" />
              <line x1="23" y1="18" x2="23" y2="21" stroke="#D9C373" strokeWidth="1.5" />
              <line x1="27" y1="18" x2="27" y2="21" stroke="#D9C373" strokeWidth="1.5" />
              <line x1="32" y1="18" x2="32" y2="21" stroke="#D9C373" strokeWidth="1.5" />
            </svg>
          );
        default:
          return null;
      }
    };

    const renderEdge = (title: string, ports: typeof leftPorts) => (
      <div className="space-y-2.5">
        <div className="text-xs font-medium text-ink-muted flex items-center justify-between">
          <span>{title}</span>
          <span>Click any port to inspect</span>
        </div>
        <div className="rounded-xl border border-line-strong bg-gradient-to-b from-[#DCE3DE] to-[#C8D2CB] dark:from-[#2F3933] dark:to-[#242C27] px-4 py-6 shadow-inner">
          <div className="flex flex-wrap items-center justify-around gap-4">
            {ports.map((port, idx) => {
              const active = selectedPartId === port.id || isHighlighted(port.id);
              const dimmed = isDimmed(port.id);
              return (
                <button
                  key={`${port.id}-${idx}`}
                  type="button"
                  onClick={() => onSelectPart?.(port.id)}
                  className={`relative flex flex-col items-center gap-2 px-3.5 py-2.5 rounded-lg bg-surface/90 dark:bg-surface border border-line transition-all cursor-pointer ${partRing(
                    port.id
                  )} ${dimmed ? 'opacity-25' : 'opacity-100'}`}
                >
                  {isHighlighted(port.id) && settings.showPointers && (
                    <span
                      className="absolute -top-7 left-1/2 -translate-x-1/2 bg-accent text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-sm flex items-center gap-0.5 whitespace-nowrap lc-pointer-bob pointer-events-none z-20"
                      aria-hidden="true"
                    >
                      <ArrowDown className="w-3 h-3" /> Here
                    </span>
                  )}
                  {renderPortGraphic(port.shape, active)}
                  <span className="text-xs font-medium text-ink whitespace-nowrap">
                    {port.label}
                  </span>
                  {port.connected && (
                    <span className="text-[11px] font-medium text-accent-ink">
                      Connected
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );

    return (
      <div className="space-y-6 py-2">
        {renderEdge('Left Side Edge', leftPorts)}
        {renderEdge('Right Side Edge', rightPorts)}
      </div>
    );
  }

  // Front view (open laptop)
  return (
    <div className="w-full max-w-2xl mx-auto select-none">
      {/* Screen lid */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelectPart?.('bezel');
        }}
        className={`relative rounded-t-2xl border-2 border-[#2C3530] dark:border-[#49574F] bg-[#1E2521] p-4 sm:p-5 pb-5 shadow-md transition-all cursor-pointer ${
          isHighlighted('bezel')
            ? 'ring-4 ring-accent lc-target-ring'
            : selectedPartId === 'bezel'
            ? 'ring-2 ring-accent'
            : ''
        }`}
        title="Screen Bezel (Frame)"
      >
        {/* Webcam */}
        <div className="flex justify-center mb-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPart?.('webcam');
            }}
            aria-label="Webcam"
            className={`relative inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#111613] border border-[#3E4B43] text-[10px] text-[#B8C4BC] cursor-pointer transition-all ${
              isHighlighted('webcam')
                ? 'ring-3 ring-accent bg-accent text-white lc-target-ring'
                : selectedPartId === 'webcam'
                ? 'ring-2 ring-accent text-white'
                : 'hover:border-accent'
            } ${isDimmed('webcam') ? 'opacity-25' : 'opacity-100'}`}
          >
            {isHighlighted('webcam') && settings.showPointers && (
              <span
                className="absolute -top-7 left-1/2 -translate-x-1/2 bg-accent text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-sm flex items-center gap-0.5 whitespace-nowrap lc-pointer-bob pointer-events-none z-20"
                aria-hidden="true"
              >
                <ArrowDown className="w-3 h-3" /> Webcam
              </span>
            )}
            <span className="w-2.5 h-2.5 rounded-full bg-[#2B3E35] border border-[#6C8276] inline-block" />
            <Camera className="w-2.5 h-2.5" aria-hidden="true" />
          </button>
        </div>

        {/* Display screen */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectPart?.('screen');
          }}
          aria-label="Laptop Screen"
          className={`relative block w-full aspect-[16/9] rounded-lg overflow-hidden border border-[#344039] text-left cursor-pointer transition-all ${
            isHighlighted('screen')
              ? 'ring-4 ring-accent lc-target-ring'
              : selectedPartId === 'screen'
              ? 'ring-2 ring-accent'
              : 'hover:border-accent/80'
          } ${isDimmed('screen') ? 'opacity-30' : 'opacity-100'}`}
        >
          {screenContent ? (
            screenContent
          ) : vm.powerState === 'off' ? (
            <div className="w-full h-full bg-[#101412] flex flex-col items-center justify-center text-[#8FA197] p-4 text-center">
              <Power className="w-8 h-8 mb-2 opacity-60" />
              <p className="text-sm font-medium">Laptop is turned off</p>
              <p className="text-xs opacity-75 mt-1">Press the Power button at the top-right of the keyboard area</p>
            </div>
          ) : vm.powerState === 'sleeping' ? (
            <div className="w-full h-full bg-[#131916] flex flex-col items-center justify-center text-[#9BB0A4] p-4 text-center">
              <p className="text-sm font-medium">Sleeping</p>
              <p className="text-xs opacity-75 mt-1">Tap the Power button to wake up</p>
            </div>
          ) : vm.powerState === 'booting' ? (
            <div className="w-full h-full bg-[#111714] flex flex-col items-center justify-center text-white p-4">
              <div className="grid grid-cols-2 gap-1.5 mb-4">
                <span className="w-5 h-5 rounded-xs bg-accent" />
                <span className="w-5 h-5 rounded-xs bg-accent/85" />
                <span className="w-5 h-5 rounded-xs bg-accent/85" />
                <span className="w-5 h-5 rounded-xs bg-accent/70" />
              </div>
              <p className="text-xs text-white/80">Starting Windows...</p>
            </div>
          ) : (
            <div className="relative w-full h-full bg-gradient-to-br from-[#DCEFE4] via-[#E5F2F5] to-[#CFE2E9]">
              <img
                src={WALLPAPER_URL}
                alt="Simulated Windows desktop preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {!vm.isLoggedIn ? (
                <div className="absolute inset-0 bg-black/25 flex flex-col items-center justify-center text-white">
                  <span className="text-3xl font-semibold tabular-nums drop-shadow">10:15</span>
                  <span className="text-xs opacity-90 mt-0.5 drop-shadow">Lock Screen — Margaret Brooks</span>
                </div>
              ) : (
                <div className="absolute inset-x-0 bottom-0 h-7 bg-white/80 backdrop-blur-sm border-t border-white/60 flex items-center justify-center gap-2 px-3">
                  <span className="w-3.5 h-3.5 rounded-xs bg-accent inline-block" />
                  <span className="w-16 h-3 rounded-full bg-black/10 inline-block" />
                  <span className="w-3.5 h-3.5 rounded-xs bg-amber-400 inline-block" />
                  <span className="w-3.5 h-3.5 rounded-xs bg-sky-500 inline-block" />
                </div>
              )}
            </div>
          )}
        </button>

        {/* Bezel clickable hint tag */}
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPart?.('bezel');
            }}
            className="text-[10px] tracking-wide text-[#9AA8A0] hover:text-white transition-colors cursor-pointer"
          >
            Laptop Companion Display
          </button>
        </div>
      </div>

      {/* Hinge */}
      <div className="mx-6 h-2.5 bg-[#36413B] rounded-b-xs" aria-hidden="true" />

      {/* Base Deck */}
      <div className="relative rounded-b-2xl rounded-t-sm border border-line-strong bg-gradient-to-b from-[#E3E9E5] to-[#D2DBD5] dark:from-[#2B342F] dark:to-[#212824] px-4 sm:px-7 pt-3.5 pb-6 shadow-md">
        {/* Top strip with Power button */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] text-ink-muted">Click any component below</span>
          <button
            type="button"
            onClick={() => {
              onPowerPress?.();
              onSelectPart?.('power-button');
            }}
            aria-label="Power button"
            className={`relative inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-line-strong bg-surface text-ink text-xs font-medium cursor-pointer transition-all ${partRing(
              'power-button'
            )} ${isDimmed('power-button') ? 'opacity-25' : 'opacity-100'}`}
          >
            {isHighlighted('power-button') && settings.showPointers && (
              <span
                className="absolute -top-8 left-1/2 -translate-x-1/2 bg-accent text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-sm flex items-center gap-0.5 whitespace-nowrap lc-pointer-bob pointer-events-none z-20"
                aria-hidden="true"
              >
                <ArrowDown className="w-3 h-3" /> Power
              </span>
            )}
            <Power
              className={`w-3.5 h-3.5 ${
                vm.powerState === 'on' ? 'text-accent' : 'text-ink-muted'
              }`}
            />
            <span className="hidden sm:inline">Power</span>
          </button>
        </div>

        {/* Speakers + Keyboard row */}
        <div className="grid grid-cols-[26px_1fr_26px] sm:grid-cols-[36px_1fr_36px] gap-2.5 items-stretch">
          {/* Left Speaker */}
          <button
            type="button"
            onClick={() => onSelectPart?.('speakers')}
            aria-label="Left speaker"
            title="Left speaker"
            className={`rounded-md border border-line-strong/60 bg-[#C7D1CB] dark:bg-[#1E2521] flex flex-col items-center justify-center gap-1 py-2 cursor-pointer transition-all ${partRing(
              'speakers'
            )} ${isDimmed('speakers') ? 'opacity-25' : 'opacity-100'}`}
          >
            <Volume2 className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <div className="grid grid-cols-2 gap-0.5 opacity-55">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className="w-1 h-1 rounded-full bg-ink" />
              ))}
            </div>
          </button>

          {/* Keyboard representation */}
          <button
            type="button"
            onClick={() => onSelectPart?.('keyboard-area')}
            aria-label="Keyboard"
            className={`relative rounded-lg border border-line-strong bg-[#C9D3CD] dark:bg-[#1B221E] p-2 space-y-1 cursor-pointer transition-all ${partRing(
              'keyboard-area'
            )} ${isDimmed('keyboard-area') ? 'opacity-25' : 'opacity-100'}`}
          >
            {isHighlighted('keyboard-area') && settings.showPointers && (
              <span
                className="absolute -top-7 left-1/2 -translate-x-1/2 bg-accent text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-sm flex items-center gap-0.5 whitespace-nowrap lc-pointer-bob pointer-events-none z-20"
                aria-hidden="true"
              >
                <ArrowDown className="w-3 h-3" /> Keyboard
              </span>
            )}
            {[12, 12, 11, 10].map((cols, r) => (
              <div key={r} className="flex gap-1">
                {Array.from({ length: cols }).map((_, c) => (
                  <span
                    key={c}
                    className="h-3 sm:h-3.5 flex-1 rounded-[2px] bg-surface dark:bg-[#2F3933] border border-line-strong/40"
                  />
                ))}
              </div>
            ))}
            <div className="flex gap-1">
              <span className="h-3 sm:h-3.5 w-6 rounded-[2px] bg-surface dark:bg-[#2F3933]" />
              <span className="h-3 sm:h-3.5 w-6 rounded-[2px] bg-surface dark:bg-[#2F3933]" />
              <span className="h-3 sm:h-3.5 w-6 rounded-[2px] bg-accent/35 border border-accent/60" />
              <span className="h-3 sm:h-3.5 flex-1 rounded-[2px] bg-surface dark:bg-[#2F3933]" />
              <span className="h-3 sm:h-3.5 w-6 rounded-[2px] bg-surface dark:bg-[#2F3933]" />
              <span className="h-3 sm:h-3.5 w-10 rounded-[2px] bg-surface dark:bg-[#2F3933]" />
            </div>
          </button>

          {/* Right Speaker */}
          <button
            type="button"
            onClick={() => onSelectPart?.('speakers')}
            aria-label="Right speaker"
            title="Right speaker"
            className={`rounded-md border border-line-strong/60 bg-[#C7D1CB] dark:bg-[#1E2521] flex flex-col items-center justify-center gap-1 py-2 cursor-pointer transition-all ${partRing(
              'speakers'
            )} ${isDimmed('speakers') ? 'opacity-25' : 'opacity-100'}`}
          >
            <Volume2 className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <div className="grid grid-cols-2 gap-0.5 opacity-55">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className="w-1 h-1 rounded-full bg-ink" />
              ))}
            </div>
          </button>
        </div>

        {/* Trackpad */}
        <div className="mt-3.5 flex justify-center">
          <button
            type="button"
            onClick={() => onSelectPart?.('trackpad')}
            aria-label="Trackpad"
            className={`relative w-40 sm:w-52 h-16 sm:h-20 rounded-lg border border-line-strong bg-[#D7DFDA] dark:bg-[#252E29] flex flex-col justify-end pb-1.5 items-center cursor-pointer transition-all ${partRing(
              'trackpad'
            )} ${isDimmed('trackpad') ? 'opacity-25' : 'opacity-100'}`}
          >
            {isHighlighted('trackpad') && settings.showPointers && (
              <span
                className="absolute -top-7 left-1/2 -translate-x-1/2 bg-accent text-white text-[11px] font-semibold px-2 py-0.5 rounded shadow-sm flex items-center gap-0.5 whitespace-nowrap lc-pointer-bob pointer-events-none z-20"
                aria-hidden="true"
              >
                <ArrowDown className="w-3 h-3" /> Trackpad
              </span>
            )}
            <span className="text-[10px] font-medium text-ink-muted">Trackpad</span>
            <span className="w-px h-3 bg-line-strong mt-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
