import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  BatteryCharging,
  Bell,
  Calculator,
  ChevronUp,
  FileText,
  Folder,
  FolderOpen,
  Globe,
  HardDrive,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Power,
  RotateCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  User,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WALLPAPER_URL, WIFI_NETWORKS } from '../../data/curriculum';
import { WinAppId, WinWindowState } from '../../types';
import { FileExplorerApp } from './FileExplorerApp';
import { NotepadApp } from './NotepadApp';
import { CalculatorApp } from './CalculatorApp';
import { PhotosApp } from './PhotosApp';
import { BrowserApp } from './BrowserApp';
import { WinSettingsApp } from './WinSettingsApp';

interface WindowsOSProps {
  heightClass?: string;
  highlightTarget?: string | null;
  dimOthers?: boolean;
  practiceMode?: boolean;
  onElementClicked?: (targetKey: string) => void;
  showSimulationNotice?: boolean;
}

const APP_CATALOG: { id: WinAppId; name: string; desc: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { id: 'file-explorer', name: 'File Explorer', desc: 'Folders, documents & pictures', icon: FolderOpen, color: 'text-amber-500' },
  { id: 'calculator', name: 'Calculator', desc: 'Add, subtract, multiply & divide', icon: Calculator, color: 'text-accent' },
  { id: 'notepad', name: 'Notepad', desc: 'Write and save simple notes', icon: FileText, color: 'text-sky-600' },
  { id: 'photos', name: 'Photos', desc: 'View your sample pictures', icon: ImageIcon, color: 'text-emerald-600' },
  { id: 'browser', name: 'Web Browser', desc: 'Safe practice webpages', icon: Globe, color: 'text-blue-600' },
  { id: 'win-settings', name: 'Settings', desc: 'Simulated Windows settings', icon: Settings, color: 'text-ink-muted' },
];

export const WindowsOS: React.FC<WindowsOSProps> = ({
  heightClass = 'h-[520px] sm:h-[580px]',
  highlightTarget = null,
  dimOthers = false,
  practiceMode = false,
  onElementClicked,
  showSimulationNotice = true,
}) => {
  const {
    vm,
    settings,
    powerOnLaptop,
    setPowerState,
    dismissLockScreen,
    signIn,
    signOut,
    toggleStartMenu,
    setSearchQuery,
    setActiveTrayPanel,
    setVolume,
    toggleMute,
    connectWifi,
    selectDesktopItem,
    clearNotifications,
    openApp,
    focusWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    closeWindow,
  } = useApp();

  const [pinInput, setPinInput] = useState('');
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);
  const [wifiPasswordFor, setWifiPasswordFor] = useState<string | null>(null);
  const [wifiPassText, setWifiPassText] = useState('');
  const [wifiPassMsg, setWifiPassMsg] = useState<string | null>(null);

  const isHl = (key: string) => !practiceMode && settings.guidedHighlights && highlightTarget === key;
  const isDim = (key: string) =>
    dimOthers && !practiceMode && Boolean(highlightTarget) && highlightTarget !== key;

  const notifyClick = (key: string) => {
    onElementClicked?.(key);
  };

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { month: 'numeric', day: 'numeric', year: 'numeric' });
  const longDateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  const searchResults = useMemo(() => {
    const q = vm.searchQuery.trim().toLowerCase();
    if (!q) return [];
    const apps = APP_CATALOG.filter(
      (a) => a.name.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q)
    );
    const files = vm.files
      .filter((f) => !f.system && f.parentId !== 'recycle-bin' && f.name.toLowerCase().includes(q))
      .slice(0, 4);
    return { apps, files };
  }, [vm.searchQuery, vm.files]);

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '' || pinInput.trim() === '1234') {
      setPinInput('');
      setPinFeedback(null);
      signIn();
    } else {
      setPinFeedback('Not quite! For our sample practice account, type 1234 (or leave blank and press Sign In).');
    }
  };

  const renderAppBody = (win: WinWindowState) => {
    switch (win.appId) {
      case 'file-explorer':
        return <FileExplorerApp win={win} highlightTarget={highlightTarget} />;
      case 'notepad':
        return <NotepadApp win={win} />;
      case 'calculator':
        return <CalculatorApp />;
      case 'photos':
        return <PhotosApp win={win} />;
      case 'browser':
        return <BrowserApp />;
      case 'win-settings':
        return <WinSettingsApp />;
      default:
        return null;
    }
  };

  const desktopUserItems = vm.files.filter((f) => f.parentId === 'desktop');

  const topVisibleWindow = useMemo(() => {
    const visible = vm.windows.filter((w) => !w.isMinimized);
    if (visible.length === 0) return null;
    return visible.reduce((a, b) => (a.zIndex > b.zIndex ? a : b));
  }, [vm.windows]);

  const pointerBadge = (label = 'Click here') =>
    settings.showPointers ? (
      <span
        className="absolute -top-7 left-1/2 -translate-x-1/2 bg-accent text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow flex items-center gap-0.5 whitespace-nowrap lc-pointer-bob pointer-events-none z-50"
        aria-hidden="true"
      >
        <ArrowDown className="w-3 h-3" /> {label}
      </span>
    ) : null;

  return (
    <div className="space-y-1.5">
      {showSimulationNotice && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted px-1">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            Practice Windows Environment — safe simulation, nothing affects your real laptop
          </span>
          <span className="tabular-nums">
            {vm.powerState === 'off'
              ? 'Powered Off'
              : vm.powerState === 'sleeping'
              ? 'Sleeping'
              : !vm.isLoggedIn
              ? 'Locked (Sign in: 1234)'
              : `${vm.windows.length} app${vm.windows.length === 1 ? '' : 's'} open`}
          </span>
        </div>
      )}

      <div
        className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-line-strong shadow-md select-none bg-[#121714]`}
        style={{ filter: `brightness(${vm.brightness / 100})` }}
        role="region"
        aria-label="Simulated Windows 11 desktop"
      >
        {/* POWERED OFF */}
        {vm.powerState === 'off' && (
          <div className="absolute inset-0 bg-[#101412] flex flex-col items-center justify-center text-white p-6 text-center">
            <Power className="w-12 h-12 text-white/40 mb-3" />
            <p className="text-lg font-medium">The practice laptop is turned off</p>
            <p className="text-sm text-white/65 mt-1 max-w-sm">
              Press the button below to turn it on—just like pressing the Power button on a real laptop.
            </p>
            <button
              type="button"
              onClick={powerOnLaptop}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-medium text-sm cursor-pointer transition-colors"
            >
              <Power className="w-4 h-4" />
              Turn On Laptop
            </button>
          </div>
        )}

        {/* SLEEPING */}
        {vm.powerState === 'sleeping' && (
          <div
            onClick={powerOnLaptop}
            className="absolute inset-0 bg-[#131916] flex flex-col items-center justify-center text-white p-6 text-center cursor-pointer"
          >
            <Moon className="w-10 h-10 text-accent mb-3 opacity-80" />
            <p className="text-lg font-medium">Laptop is in Sleep mode</p>
            <p className="text-sm text-white/65 mt-1">
              Click anywhere or press Wake Up to return right to the lock screen.
            </p>
            <button
              type="button"
              onClick={powerOnLaptop}
              className="mt-5 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer"
            >
              Wake Up
            </button>
          </div>
        )}

        {/* BOOTING */}
        {vm.powerState === 'booting' && (
          <div className="absolute inset-0 bg-[#111714] flex flex-col items-center justify-center text-white p-6">
            <div className="grid grid-cols-2 gap-2 mb-6">
              <span className="w-8 h-8 rounded-xs bg-accent" />
              <span className="w-8 h-8 rounded-xs bg-accent/85" />
              <span className="w-8 h-8 rounded-xs bg-accent/85" />
              <span className="w-8 h-8 rounded-xs bg-accent/70" />
            </div>
            <p className="text-sm text-white/85 font-medium">Starting Windows (Practice)...</p>
            <p className="text-xs text-white/55 mt-1">Please wait a moment</p>
          </div>
        )}

        {/* LOCK SCREEN / SIGN IN */}
        {vm.powerState === 'on' && !vm.isLoggedIn && (
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={WALLPAPER_URL}
              alt="Lock screen wallpaper"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-all duration-300 ${
                vm.lockScreenDismissed ? 'scale-105 blur-md brightness-90' : ''
              }`}
            />
            <div className="absolute inset-0 bg-black/25 pointer-events-none" />

            {!vm.lockScreenDismissed ? (
              <button
                type="button"
                onClick={dismissLockScreen}
                className="absolute inset-0 z-10 w-full h-full flex flex-col items-center justify-center text-white text-center p-6 cursor-pointer"
              >
                <span className="text-6xl sm:text-7xl font-semibold tabular-nums tracking-tight drop-shadow-md">
                  {timeStr}
                </span>
                <span className="text-lg sm:text-xl font-medium mt-2 drop-shadow">
                  {longDateStr}
                </span>
                <span className="mt-8 px-4 py-2 rounded-lg bg-black/45 hover:bg-black/60 border border-white/30 text-sm font-medium backdrop-blur-sm transition-colors">
                  Click anywhere to sign in
                </span>
              </button>
            ) : (
              <div className="absolute inset-0 z-10 w-full h-full flex flex-col items-center justify-center p-6">
                <div className="w-full max-w-xs rounded-2xl bg-surface/95 dark:bg-surface/95 backdrop-blur-md border border-line p-6 text-center shadow-lg">
                  <div className="w-16 h-16 rounded-full bg-accent-soft text-accent-ink mx-auto flex items-center justify-center mb-3 border border-accent/30">
                    <User className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-semibold text-ink">{vm.userProfileName}</h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Fictional Practice Account · Sample PIN: <span className="font-mono font-semibold text-ink">1234</span>
                  </p>

                  <form onSubmit={handleSignInSubmit} className="mt-4 space-y-2.5 text-left">
                    <label className="block text-xs font-medium text-ink-muted">
                      Practice PIN (never enter a real password)
                      <input
                        type="text"
                        inputMode="numeric"
                        value={pinInput}
                        onChange={(e) => {
                          setPinInput(e.target.value);
                          setPinFeedback(null);
                        }}
                        placeholder="Type 1234"
                        className="mt-1 w-full px-3 py-2 rounded-lg border border-line bg-surface-subtle text-ink text-sm font-mono focus:outline-none focus:border-accent"
                      />
                    </label>

                    {pinFeedback && (
                      <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 p-2 rounded-md border border-amber-200 dark:border-amber-800">
                        {pinFeedback}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors cursor-pointer"
                    >
                      Sign In
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => setPowerState('off')}
                    className="mt-3 text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Power className="w-3 h-3" /> Shut down practice laptop
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* LOGGED IN DESKTOP */}
        {vm.powerState === 'on' && vm.isLoggedIn && (
          <div className="absolute inset-0 flex flex-col">
            {/* Desktop Canvas */}
            <div
              className="relative flex-1 overflow-hidden bg-gradient-to-br from-[#DCEFE4] via-[#E5F2F5] to-[#CFE2E9]"
              onClick={() => {
                selectDesktopItem(null);
                setPowerMenuOpen(false);
                notifyClick('desktop');
              }}
            >
              <img
                src={WALLPAPER_URL}
                alt="Windows practice desktop wallpaper"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />

              {/* Dimming backdrop for Show Me Where */}
              {dimOthers && !practiceMode && highlightTarget && (
                <div className="absolute inset-0 bg-black/35 pointer-events-none z-10" />
              )}

              {/* Desktop Icons Grid */}
              <div className="relative z-10 p-3 grid grid-flow-col grid-rows-5 gap-1.5 w-fit">
                {[
                  {
                    id: 'desk-recycle',
                    targetKey: 'recycle-bin',
                    label: 'Recycle Bin',
                    icon: <Trash2 className="w-7 h-7 text-[#2A3B32] drop-shadow-xs" />,
                    onOpen: () => openApp('file-explorer', { folderId: 'recycle-bin' }),
                  },
                  {
                    id: 'desk-pc',
                    targetKey: 'this-pc',
                    label: 'This PC',
                    icon: <HardDrive className="w-7 h-7 text-[#254454]" />,
                    onOpen: () => openApp('file-explorer', { folderId: 'this-pc' }),
                  },
                  {
                    id: 'desk-fe',
                    targetKey: 'file-explorer-desktop',
                    label: 'File Explorer',
                    icon: <FolderOpen className="w-7 h-7 text-amber-500 fill-amber-400/40" />,
                    onOpen: () => openApp('file-explorer', { folderId: 'home' }),
                  },
                  {
                    id: 'desk-browser',
                    targetKey: 'browser-desktop',
                    label: 'Web Browser',
                    icon: <Globe className="w-7 h-7 text-sky-600" />,
                    onOpen: () => openApp('browser'),
                  },
                  ...desktopUserItems.slice(0, 4).map((node) => ({
                    id: node.id,
                    targetKey: node.type === 'folder' ? 'desktop-folder' : 'desktop-file',
                    label: node.name,
                    icon:
                      node.type === 'folder' ? (
                        <Folder className="w-7 h-7 text-amber-500 fill-amber-400/45" />
                      ) : (
                        <FileText className="w-7 h-7 text-[#223C32] fill-white/85" />
                      ),
                    onOpen: () => {
                      if (node.type === 'folder') {
                        openApp('file-explorer', { folderId: node.id });
                      } else {
                        openApp(
                          'notepad',
                          { fileId: node.id, fileName: node.name, content: node.content || '' },
                          `${node.name} — Notepad`
                        );
                      }
                    },
                  })),
                ].map((item) => {
                  const selected = vm.selectedDesktopIds.includes(item.id);
                  const hl = isHl(item.targetKey);
                  const dim = isDim(item.targetKey);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectDesktopItem(item.id);
                        notifyClick(item.targetKey);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        item.onOpen();
                        notifyClick(`${item.targetKey}:open`);
                      }}
                      className={`relative w-20 p-1.5 rounded-lg flex flex-col items-center gap-1 text-center transition-all cursor-pointer ${
                        hl
                          ? 'bg-white/95 ring-3 ring-accent lc-target-ring z-30'
                          : selected
                          ? 'bg-white/75 ring-1 ring-accent'
                          : 'hover:bg-white/45'
                      } ${dim ? 'opacity-30' : 'opacity-100'}`}
                    >
                      {hl && pointerBadge(item.label)}
                      {item.icon}
                      <span className="text-[11px] font-medium text-[#18221D] leading-tight line-clamp-2 bg-white/60 px-1 rounded">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Open Application Windows */}
              {vm.windows
                .filter((w) => !w.isMinimized)
                .map((win, idx) => {
                  const isTop = topVisibleWindow?.id === win.id;
                  const offset = (idx % 4) * 18;
                  const isCalc = win.appId === 'calculator';
                  const posClass = win.isMaximized
                    ? 'inset-0 rounded-none'
                    : isCalc
                    ? 'w-[310px] h-[420px] rounded-xl'
                    : 'w-[92%] sm:w-[82%] h-[82%] rounded-xl';

                  return (
                    <div
                      key={win.id}
                      onMouseDown={() => focusWindow(win.id)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        zIndex: win.zIndex,
                        ...(win.isMaximized
                          ? {}
                          : {
                              top: `${16 + offset}px`,
                              left: isCalc ? '50%' : `${Math.min(10, 4 + idx * 3)}%`,
                              transform: isCalc ? 'translateX(-50%)' : undefined,
                            }),
                      }}
                      className={`absolute ${posClass} flex flex-col overflow-hidden border border-line-strong bg-surface shadow-xl`}
                    >
                      {/* Window Title Bar */}
                      <div className="h-9 px-3 border-b border-line bg-surface-subtle flex items-center justify-between gap-2 shrink-0">
                        <span className="text-xs font-semibold text-ink truncate">{win.title}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              minimizeWindow(win.id);
                              notifyClick('window-minimize');
                            }}
                            aria-label={`Minimize ${win.title}`}
                            title="Minimize"
                            className={`relative w-7 h-6 rounded flex items-center justify-center hover:bg-line/60 cursor-pointer ${
                              isTop && isHl('window-minimize')
                                ? 'bg-accent text-white lc-target-ring z-40'
                                : 'text-ink'
                            }`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleMaximizeWindow(win.id)}
                            aria-label={win.isMaximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
                            title={win.isMaximized ? 'Restore' : 'Maximize'}
                            className="w-7 h-6 rounded flex items-center justify-center text-ink hover:bg-line/60 cursor-pointer"
                          >
                            {win.isMaximized ? (
                              <Minimize2 className="w-3 h-3" />
                            ) : (
                              <Maximize2 className="w-3 h-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              closeWindow(win.id);
                              notifyClick('window-close');
                            }}
                            aria-label={`Close ${win.title}`}
                            title="Close"
                            className={`relative w-7 h-6 rounded flex items-center justify-center hover:bg-red-500 hover:text-white cursor-pointer ${
                              isTop && isHl('window-close')
                                ? 'bg-accent text-white lc-target-ring z-40'
                                : 'text-ink'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="flex-1 min-h-0 overflow-hidden">{renderAppBody(win)}</div>
                    </div>
                  );
                })}

              {/* START MENU POPOVER */}
              {vm.startMenuOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-[440px] rounded-xl border border-line-strong bg-surface/98 dark:bg-surface/98 backdrop-blur-md shadow-2xl overflow-hidden text-ink"
                >
                  <div className="p-4 space-y-4">
                    {/* Search input */}
                    <div
                      className={`relative rounded-lg ${
                        isHl('start-search') ? 'ring-3 ring-accent lc-target-ring' : ''
                      }`}
                    >
                      <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        autoFocus
                        value={vm.searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !Array.isArray(searchResults) && searchResults.apps[0]) {
                            openApp(searchResults.apps[0].id);
                          }
                        }}
                        placeholder="Search for apps, files, or settings..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-line bg-surface-subtle text-sm text-ink focus:outline-none focus:border-accent"
                      />
                    </div>

                    {/* Search Results vs Pinned */}
                    {vm.searchQuery.trim() && !Array.isArray(searchResults) ? (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        <p className="text-xs font-semibold text-ink-muted">Best match</p>
                        {searchResults.apps.length === 0 && searchResults.files.length === 0 ? (
                          <p className="text-xs text-ink-muted py-4 text-center">
                            No matching practice apps found. Try "Calculator", "Notepad", "Photos", "File Explorer", or "Settings".
                          </p>
                        ) : (
                          <div className="space-y-1">
                            {searchResults.apps.map((app) => {
                              const Icon = app.icon;
                              const hlRes = isHl(`search-result-${app.id}`);
                              return (
                                <button
                                  key={app.id}
                                  type="button"
                                  onClick={() => openApp(app.id)}
                                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                                    hlRes
                                      ? 'bg-accent text-white lc-target-ring'
                                      : 'hover:bg-accent-soft'
                                  }`}
                                >
                                  <Icon className={`w-6 h-6 shrink-0 ${hlRes ? 'text-white' : app.color}`} />
                                  <div>
                                    <p className="text-sm font-semibold">{app.name}</p>
                                    <p className={`text-[11px] ${hlRes ? 'text-white/85' : 'text-ink-muted'}`}>
                                      App · {app.desc}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                            {searchResults.files.map((file) => (
                              <button
                                key={file.id}
                                type="button"
                                onClick={() => {
                                  if (file.type === 'folder') {
                                    openApp('file-explorer', { folderId: file.id });
                                  } else if (file.type === 'image') {
                                    openApp('photos', { photoId: file.id }, `Photos — ${file.name}`);
                                  } else {
                                    openApp(
                                      'notepad',
                                      { fileId: file.id, fileName: file.name, content: file.content || '' },
                                      `${file.name} — Notepad`
                                    );
                                  }
                                }}
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-surface-subtle text-left cursor-pointer"
                              >
                                <FileText className="w-4 h-4 text-ink-muted shrink-0" />
                                <span className="text-xs font-medium truncate">{file.name}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-xs font-semibold text-ink-muted mb-2">Pinned</p>
                          <div className="grid grid-cols-3 gap-2">
                            {APP_CATALOG.map((app) => {
                              const Icon = app.icon;
                              return (
                                <button
                                  key={app.id}
                                  type="button"
                                  onClick={() => openApp(app.id)}
                                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg hover:bg-surface-subtle transition-colors cursor-pointer"
                                >
                                  <Icon className={`w-6 h-6 ${app.color}`} />
                                  <span className="text-xs font-medium text-center">{app.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="border-t border-line pt-3">
                          <p className="text-xs font-semibold text-ink-muted mb-1.5">Recommended</p>
                          <div className="grid grid-cols-2 gap-1.5">
                            {vm.files
                              .filter((f) => f.type === 'text' && f.parentId !== 'recycle-bin')
                              .slice(0, 2)
                              .map((f) => (
                                <button
                                  key={f.id}
                                  type="button"
                                  onClick={() =>
                                    openApp(
                                      'notepad',
                                      { fileId: f.id, fileName: f.name, content: f.content || '' },
                                      `${f.name} — Notepad`
                                    )
                                  }
                                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface-subtle text-left cursor-pointer"
                                >
                                  <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium truncate">{f.name}</p>
                                    <p className="text-[10px] text-ink-muted">{f.modified}</p>
                                  </div>
                                </button>
                              ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Start Menu Bottom Footer */}
                  <div className="relative px-4 py-2.5 border-t border-line bg-surface-subtle flex items-center justify-between">
                    <button
                      type="button"
                      onClick={signOut}
                      className="inline-flex items-center gap-2 text-xs font-medium hover:text-accent-ink cursor-pointer"
                      title="Click to lock and sign out"
                    >
                      <span className="w-6 h-6 rounded-full bg-accent-soft text-accent-ink flex items-center justify-center">
                        <User className="w-3.5 h-3.5" />
                      </span>
                      {vm.userProfileName}
                    </button>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setPowerMenuOpen((o) => !o)}
                        aria-label="Power options"
                        className="p-1.5 rounded-md hover:bg-surface border border-transparent hover:border-line cursor-pointer"
                      >
                        <Power className="w-4 h-4" />
                      </button>

                      {powerMenuOpen && (
                        <div className="absolute right-0 bottom-9 w-40 rounded-lg border border-line bg-surface shadow-lg py-1 text-xs z-50">
                          <button
                            type="button"
                            onClick={() => {
                              setPowerMenuOpen(false);
                              signOut();
                            }}
                            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-surface-subtle cursor-pointer"
                          >
                            <Lock className="w-3.5 h-3.5" /> Lock Screen
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPowerMenuOpen(false);
                              setPowerState('sleeping');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-surface-subtle cursor-pointer"
                          >
                            <Moon className="w-3.5 h-3.5" /> Sleep
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPowerMenuOpen(false);
                              setPowerState('booting');
                              window.setTimeout(() => powerOnLaptop(), 50);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-surface-subtle cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5" /> Restart
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPowerMenuOpen(false);
                              setPowerState('off');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-surface-subtle text-red-700 dark:text-red-300 cursor-pointer"
                          >
                            <Power className="w-3.5 h-3.5" /> Shut down
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SYSTEM TRAY POPOVERS */}
              {vm.activeTrayPanel === 'wifi' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-3 right-3 z-40 w-72 sm:w-80 rounded-xl border border-line-strong bg-surface shadow-2xl p-4 text-ink text-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      <Wifi className="w-4 h-4 text-accent" /> Wi-Fi (Practice)
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTrayPanel(null)}
                      className="text-ink-muted hover:text-ink cursor-pointer"
                      aria-label="Close Wi-Fi panel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-60 overflow-y-auto">
                    {WIFI_NETWORKS.map((net) => {
                      const connected = vm.connectedWifiId === net.id;
                      const askingPass = wifiPasswordFor === net.id;
                      return (
                        <div key={net.id} className="rounded-lg border border-line p-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold truncate flex items-center gap-1">
                                {net.name}
                                {net.secured && <Lock className="w-3 h-3 text-ink-muted shrink-0" />}
                              </p>
                              <p className="text-[10px] text-ink-muted">{net.description}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (connected) {
                                  connectWifi(null);
                                  setWifiPasswordFor(null);
                                } else if (net.secured) {
                                  setWifiPasswordFor(net.id);
                                  setWifiPassText('');
                                  setWifiPassMsg(null);
                                } else {
                                  connectWifi(net.id);
                                  setWifiPasswordFor(null);
                                }
                              }}
                              className={`px-2.5 py-1 rounded text-[11px] font-medium shrink-0 cursor-pointer ${
                                connected
                                  ? 'border border-line hover:bg-surface-subtle'
                                  : 'bg-accent text-white hover:bg-accent-hover'
                              }`}
                            >
                              {connected ? 'Disconnect' : 'Connect'}
                            </button>
                          </div>

                          {connected && (
                            <p className="text-[11px] text-accent-ink font-medium">
                              Connected, secured (demo)
                            </p>
                          )}

                          {askingPass && !connected && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (
                                  wifiPassText.trim() === '' ||
                                  wifiPassText.trim().toLowerCase() === net.demoPassword?.toLowerCase()
                                ) {
                                  connectWifi(net.id);
                                  setWifiPasswordFor(null);
                                  setWifiPassMsg(null);
                                } else {
                                  setWifiPassMsg(`Demo password is: ${net.demoPassword}`);
                                }
                              }}
                              className="flex flex-col gap-1.5 pt-1 border-t border-line"
                            >
                              <input
                                type="text"
                                value={wifiPassText}
                                onChange={(e) => setWifiPassText(e.target.value)}
                                placeholder={`Demo password: ${net.demoPassword}`}
                                className="px-2 py-1 rounded border border-line bg-surface-subtle text-xs"
                              />
                              {wifiPassMsg && <span className="text-[10px] text-amber-600">{wifiPassMsg}</span>}
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setWifiPasswordFor(null)}
                                  className="px-2 py-1 rounded border border-line cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="px-2.5 py-1 rounded bg-accent text-white font-medium cursor-pointer"
                                >
                                  Join
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {vm.activeTrayPanel === 'volume' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-3 right-3 z-40 w-64 rounded-xl border border-line-strong bg-surface shadow-2xl p-4 text-ink text-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">Volume</span>
                    <span className="font-mono tabular-nums text-ink-muted">
                      {vm.muted ? 'Muted' : `${vm.volume}%`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-1.5 rounded border border-line hover:bg-surface-subtle cursor-pointer"
                      aria-label={vm.muted ? 'Unmute' : 'Mute'}
                    >
                      {vm.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-accent" />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={vm.muted ? 0 : vm.volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      className="flex-1 accent-accent"
                      aria-label="Volume slider"
                    />
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    Adjusts speaker volume inside this practice simulator.
                  </p>
                </div>
              )}

              {vm.activeTrayPanel === 'battery' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-3 right-3 z-40 w-60 rounded-xl border border-line-strong bg-surface shadow-2xl p-4 text-ink text-xs space-y-1.5"
                >
                  <p className="font-semibold text-sm flex items-center gap-1.5">
                    <BatteryCharging className="w-4 h-4 text-accent" /> 88% Battery (Demo)
                  </p>
                  <p className="text-ink-muted">
                    About 6 hours remaining. Plug in your charger when battery drops below 20%.
                  </p>
                </div>
              )}

              {vm.activeTrayPanel === 'hidden' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-3 right-16 z-40 w-56 rounded-xl border border-line-strong bg-surface shadow-2xl p-3 text-ink text-xs space-y-1.5"
                >
                  <p className="font-semibold">Hidden Icons</p>
                  <p className="text-[11px] text-ink-muted">
                    Background helpers live here, such as Windows Security and Safely Remove Hardware.
                  </p>
                  <p className="text-[11px] text-accent-ink font-medium pt-1">
                    {vm.connectedDevices.length} practice device{vm.connectedDevices.length === 1 ? '' : 's'} attached
                  </p>
                </div>
              )}

              {vm.activeTrayPanel === 'notifications' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-3 right-3 z-40 w-72 rounded-xl border border-line-strong bg-surface shadow-2xl p-4 text-ink text-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-accent" /> Notifications
                    </span>
                    {vm.notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearNotifications}
                        className="text-[11px] text-ink-muted hover:text-ink cursor-pointer"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  {vm.notifications.length === 0 ? (
                    <p className="text-ink-muted py-4 text-center">No new notifications.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {vm.notifications.map((n) => (
                        <div key={n.id} className="p-2 rounded-lg bg-surface-subtle border border-line">
                          <div className="flex justify-between gap-2">
                            <p className="font-semibold">{n.title}</p>
                            <span className="text-[10px] text-ink-muted">{n.time}</span>
                          </div>
                          <p className="text-[11px] text-ink-muted mt-0.5">{n.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* WINDOWS 11 TASKBAR */}
            <div
              onClick={() => notifyClick('taskbar')}
              className={`relative z-30 h-11 px-2.5 bg-surface/95 dark:bg-[#1A211D]/95 backdrop-blur-md border-t border-line flex items-center justify-between gap-2 text-ink ${
                isHl('taskbar') ? 'ring-3 ring-inset ring-accent lc-target-ring' : ''
              }`}
            >
              {/* Left spacer for centering on desktop */}
              <div className="hidden sm:flex items-center w-24 text-[10px] text-ink-muted truncate">
                64°F Sunny
              </div>

              {/* Center Start, Search, Pinned & Open Apps */}
              <div className="flex items-center gap-1">
                {/* Start Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStartMenu();
                    notifyClick('start-button');
                  }}
                  aria-label="Start button"
                  title="Start"
                  className={`relative w-9 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                    isHl('start-button')
                      ? 'bg-accent text-white lc-target-ring z-40'
                      : vm.startMenuOpen
                      ? 'bg-accent-soft text-accent-ink'
                      : 'hover:bg-surface-subtle text-accent'
                  }`}
                >
                  {isHl('start-button') && pointerBadge('Start')}
                  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-current" aria-hidden="true">
                    <rect x="1" y="1" width="6.2" height="6.2" rx="0.8" />
                    <rect x="8.8" y="1" width="6.2" height="6.2" rx="0.8" />
                    <rect x="1" y="8.8" width="6.2" height="6.2" rx="0.8" />
                    <rect x="8.8" y="8.8" width="6.2" height="6.2" rx="0.8" />
                  </svg>
                </button>

                {/* Taskbar Search */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStartMenu(true);
                    notifyClick('taskbar-search');
                  }}
                  className={`relative inline-flex items-center gap-1.5 px-2.5 h-7 rounded-full border text-xs transition-colors cursor-pointer ${
                    isHl('taskbar-search')
                      ? 'bg-accent text-white border-accent lc-target-ring z-40'
                      : 'border-line bg-surface-subtle text-ink-muted hover:border-line-strong'
                  }`}
                >
                  {isHl('taskbar-search') && pointerBadge('Search')}
                  <Search className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Search</span>
                </button>

                {/* Pinned apps + any other open apps */}
                {(['file-explorer', 'browser', 'notepad', 'calculator', 'photos', 'win-settings'] as WinAppId[])
                  .filter(
                    (id) =>
                      id === 'file-explorer' ||
                      id === 'browser' ||
                      vm.windows.some((w) => w.appId === id)
                  )
                  .map((appId) => {
                    const meta = APP_CATALOG.find((a) => a.id === appId)!;
                    const Icon = meta.icon;
                    const openWin = vm.windows.find((w) => w.appId === appId);
                    const isActive = openWin && !openWin.isMinimized && topVisibleWindow?.id === openWin.id;
                    const hlKey = appId === 'file-explorer' ? 'file-explorer-taskbar' : `taskbar-${appId}`;
                    const hl = isHl(hlKey);

                    return (
                      <button
                        key={appId}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openWin) {
                            if (isActive) minimizeWindow(openWin.id);
                            else focusWindow(openWin.id);
                          } else {
                            openApp(appId);
                          }
                          notifyClick(hlKey);
                        }}
                        title={meta.name}
                        aria-label={meta.name}
                        className={`relative w-9 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                          hl
                            ? 'bg-accent text-white lc-target-ring z-40'
                            : isActive
                            ? 'bg-accent-soft'
                            : 'hover:bg-surface-subtle'
                        }`}
                      >
                        {hl && pointerBadge(meta.name)}
                        <Icon className={`w-4 h-4 ${hl ? 'text-white' : meta.color}`} />
                        {openWin && (
                          <span
                            className={`absolute bottom-0.5 rounded-full h-0.5 transition-all ${
                              isActive ? 'w-4 bg-accent' : 'w-1.5 bg-ink-muted'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
              </div>

              {/* System Tray */}
              <div className="flex items-center gap-0.5 text-ink">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTrayPanel('hidden');
                    notifyClick('hidden-icons');
                  }}
                  title="Show hidden icons"
                  aria-label="Show hidden icons"
                  className="p-1.5 rounded hover:bg-surface-subtle cursor-pointer hidden sm:flex"
                >
                  <ChevronUp className="w-3.5 h-3.5 text-ink-muted" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTrayPanel('wifi');
                    notifyClick('wifi-icon');
                  }}
                  title={vm.connectedWifiId ? 'Wi-Fi connected' : 'Wi-Fi disconnected'}
                  aria-label="Wi-Fi icon"
                  className={`relative p-1.5 rounded transition-colors cursor-pointer ${
                    isHl('wifi-icon')
                      ? 'bg-accent text-white lc-target-ring z-40'
                      : vm.activeTrayPanel === 'wifi'
                      ? 'bg-accent-soft text-accent-ink'
                      : 'hover:bg-surface-subtle'
                  }`}
                >
                  {isHl('wifi-icon') && pointerBadge('Wi-Fi')}
                  {vm.connectedWifiId ? (
                    <Wifi className="w-3.5 h-3.5" />
                  ) : (
                    <WifiOff className="w-3.5 h-3.5 text-ink-muted" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTrayPanel('volume');
                    notifyClick('volume-icon');
                  }}
                  title={`Volume: ${vm.muted ? 'Muted' : `${vm.volume}%`}`}
                  aria-label="Volume icon"
                  className={`relative p-1.5 rounded transition-colors cursor-pointer ${
                    isHl('volume-icon')
                      ? 'bg-accent text-white lc-target-ring z-40'
                      : vm.activeTrayPanel === 'volume'
                      ? 'bg-accent-soft text-accent-ink'
                      : 'hover:bg-surface-subtle'
                  }`}
                >
                  {isHl('volume-icon') && pointerBadge('Volume')}
                  {vm.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTrayPanel('battery');
                    notifyClick('battery-icon');
                  }}
                  title="Battery: 88%"
                  aria-label="Battery icon"
                  className="p-1.5 rounded hover:bg-surface-subtle cursor-pointer hidden sm:flex"
                >
                  <BatteryCharging className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTrayPanel('notifications');
                    notifyClick('clock');
                  }}
                  title="Clock & Notifications"
                  aria-label="Clock and notifications"
                  className={`relative px-2 py-0.5 rounded text-right leading-tight tabular-nums cursor-pointer ${
                    isHl('clock')
                      ? 'bg-accent text-white lc-target-ring z-40'
                      : vm.activeTrayPanel === 'notifications'
                      ? 'bg-accent-soft text-accent-ink'
                      : 'hover:bg-surface-subtle'
                  }`}
                >
                  {isHl('clock') && pointerBadge('Clock')}
                  <div className="text-[10px] font-medium">{timeStr}</div>
                  <div className="text-[9px] opacity-75">{dateStr}</div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
