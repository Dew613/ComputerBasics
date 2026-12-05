import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  DeviceId,
  LearningProgress,
  ModuleId,
  PowerState,
  TrayPanelId,
  VFSNode,
  VirtualComputerState,
  WinAppId,
  WinWindowState,
} from '../types';
import { INITIAL_VFS_NODES, LESSON_MODULE_IDS } from '../data/curriculum';

const SETTINGS_KEY = 'laptop_companion_settings_v1';
const PROGRESS_KEY = 'laptop_companion_progress_v1';
const VM_KEY = 'laptop_companion_vm_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  textSize: 'standard',
  spacing: 'comfortable',
  reducedMotion: false,
  highContrast: false,
  largerButtons: false,
  cursorVisibility: 'standard',
  enhancedFocus: false,
  plainLanguage: true,
  learningStyle: 'all',
  instructionStyle: 'slow',
  practiceGuidance: 'every-step',
  voiceEnabled: true,
  voiceRate: 0.95,
  voiceURI: '',
  showHints: true,
  showPointers: true,
  guidedHighlights: true,
  learningMode: 'beginner',
  onboardingCompleted: false,
};

export const DEFAULT_PROGRESS: LearningProgress = {
  completedModules: [],
  inProgressModules: [],
  completedExercises: [],
  lastVisitedModule: 'welcome',
  recentModules: ['welcome'],
};

export const createInitialVMState = (): VirtualComputerState => ({
  powerState: 'on',
  isLoggedIn: true,
  lockScreenDismissed: true,
  userProfileName: 'Margaret Brooks',
  userProfileHint: '1234',
  files: INITIAL_VFS_NODES.map((n) => ({ ...n })),
  windows: [],
  nextZIndex: 10,
  startMenuOpen: false,
  searchQuery: '',
  activeTrayPanel: null,
  volume: 65,
  muted: false,
  brightness: 85,
  connectedWifiId: 'home-wifi',
  connectedDevices: [],
  selectedDesktopIds: [],
  notifications: [
    {
      id: 'notif-welcome',
      title: 'Practice Environment Ready',
      body: 'This simulated Windows desktop is completely safe to explore.',
      time: 'Just now',
    },
  ],
  lastEvent: null,
});

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  activeModule: ModuleId;
  previousModule: ModuleId;
  navigate: (id: ModuleId, options?: { showMeTarget?: string; exerciseId?: string }) => void;
  goBack: () => void;
  pendingShowMeTarget: string | null;
  clearPendingShowMeTarget: () => void;
  pendingExerciseId: string | null;
  clearPendingExerciseId: () => void;

  // Settings
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  restoreDefaultSettings: () => void;

  // Progress
  progress: LearningProgress;
  markModuleCompleted: (id: ModuleId) => void;
  markModuleInProgress: (id: ModuleId) => void;
  markExerciseCompleted: (exerciseId: string) => void;
  resetProgress: () => void;

  // Shared Virtual Computer
  vm: VirtualComputerState;
  resetVirtualComputer: (keepLoggedIn?: boolean) => void;
  setPowerState: (state: PowerState) => void;
  powerOnLaptop: () => void;
  dismissLockScreen: () => void;
  signIn: () => void;
  signOut: () => void;
  toggleStartMenu: (force?: boolean) => void;
  setSearchQuery: (q: string) => void;
  setActiveTrayPanel: (panel: TrayPanelId) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setBrightness: (b: number) => void;
  connectWifi: (networkId: string | null) => void;
  toggleDevice: (deviceId: DeviceId, connect?: boolean) => void;
  selectDesktopItem: (id: string | null) => void;
  clearNotifications: () => void;

  // Window manager
  openApp: (appId: WinAppId, payload?: WinWindowState['payload'], title?: string) => void;
  focusWindow: (winId: string) => void;
  minimizeWindow: (winId: string) => void;
  toggleMaximizeWindow: (winId: string) => void;
  closeWindow: (winId: string) => void;
  updateWindowPayload: (winId: string, patch: Partial<NonNullable<WinWindowState['payload']>>, title?: string) => void;

  // Virtual File System
  createFolder: (parentId: string, name: string) => VFSNode;
  saveTextFile: (parentId: string, name: string, content: string, existingId?: string) => VFSNode;
  renameNode: (id: string, newName: string) => void;
  moveNode: (id: string, targetFolderId: string) => void;
  deleteNode: (id: string) => void;
  restoreNode: (id: string) => void;
  emptyRecycleBin: () => void;

  // Contextual help drawer
  helpDrawerOpen: boolean;
  setHelpDrawerOpen: (open: boolean) => void;
  currentInstructionText: string;
  setCurrentInstructionText: (text: string) => void;
  repeatTrigger: number;
  triggerRepeatInstruction: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const APP_TITLES: Record<WinAppId, string> = {
  'file-explorer': 'File Explorer',
  calculator: 'Calculator',
  notepad: 'Notepad',
  photos: 'Photos',
  browser: 'Web Browser',
  'win-settings': 'Windows Settings (Practice)',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => loadJSON(SETTINGS_KEY, DEFAULT_SETTINGS));
  const [progress, setProgress] = useState<LearningProgress>(() => loadJSON(PROGRESS_KEY, DEFAULT_PROGRESS));
  const [vm, setVm] = useState<VirtualComputerState>(() => {
    const initial = createInitialVMState();
    try {
      const raw = window.localStorage.getItem(VM_KEY);
      if (!raw) return initial;
      const parsed = JSON.parse(raw) as Partial<VirtualComputerState>;
      return {
        ...initial,
        ...parsed,
        powerState: parsed.powerState === 'booting' ? 'on' : parsed.powerState ?? 'on',
        files: Array.isArray(parsed.files) && parsed.files.length > 0 ? parsed.files : initial.files,
        windows: Array.isArray(parsed.windows) ? parsed.windows : [],
        activeTrayPanel: null,
        startMenuOpen: false,
      };
    } catch {
      return initial;
    }
  });

  const [activeModule, setActiveModule] = useState<ModuleId>('welcome');
  const [previousModule, setPreviousModule] = useState<ModuleId>('welcome');
  const [pendingShowMeTarget, setPendingShowMeTarget] = useState<string | null>(null);
  const [pendingExerciseId, setPendingExerciseId] = useState<string | null>(null);
  const [helpDrawerOpen, setHelpDrawerOpen] = useState(false);
  const [currentInstructionText, setCurrentInstructionText] = useState('');
  const [repeatTrigger, setRepeatTrigger] = useState(0);

  // Sync DOM attributes for theme, accessibility, typography, spacing
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.textSize = settings.textSize;
    root.dataset.spacing = settings.spacing;
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
    root.dataset.motion = settings.reducedMotion ? 'reduced' : 'normal';
    root.dataset.buttons = settings.largerButtons ? 'large' : 'standard';
    root.dataset.focus = settings.enhancedFocus ? 'enhanced' : 'standard';
    root.dataset.cursor = settings.cursorVisibility;
  }, [settings]);

  // Persist independently
  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VM_KEY, JSON.stringify(vm));
    } catch {
      // ignore
    }
  }, [vm]);

  const navigate = useCallback(
    (id: ModuleId, options?: { showMeTarget?: string; exerciseId?: string }) => {
      if (options?.showMeTarget) setPendingShowMeTarget(options.showMeTarget);
      if (options?.exerciseId) setPendingExerciseId(options.exerciseId);

      setActiveModule((prev) => {
        if (prev !== id) setPreviousModule(prev);
        return id;
      });

      setProgress((prev) => {
        const isLesson = LESSON_MODULE_IDS.includes(id);
        const alreadyDone = prev.completedModules.includes(id);
        const inProgressModules =
          isLesson && !alreadyDone && !prev.inProgressModules.includes(id)
            ? [...prev.inProgressModules, id]
            : prev.inProgressModules;
        const recentModules = [id, ...prev.recentModules.filter((m) => m !== id)].slice(0, 8);
        return {
          ...prev,
          inProgressModules,
          lastVisitedModule: isLesson ? id : prev.lastVisitedModule,
          recentModules,
        };
      });

      // Scroll content container to top gently
      const main = document.getElementById('lc-main-scroll');
      if (main) main.scrollTo({ top: 0, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
    },
    [settings.reducedMotion]
  );

  const goBack = useCallback(() => {
    setActiveModule(previousModule || 'welcome');
  }, [previousModule]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const restoreDefaultSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS, onboardingCompleted: true });
  }, []);

  const markModuleCompleted = useCallback((id: ModuleId) => {
    setProgress((prev) => ({
      ...prev,
      completedModules: prev.completedModules.includes(id)
        ? prev.completedModules
        : [...prev.completedModules, id],
      inProgressModules: prev.inProgressModules.filter((m) => m !== id),
    }));
  }, []);

  const markModuleInProgress = useCallback((id: ModuleId) => {
    setProgress((prev) => {
      if (prev.completedModules.includes(id) || prev.inProgressModules.includes(id)) return prev;
      return { ...prev, inProgressModules: [...prev.inProgressModules, id] };
    });
  }, []);

  const markExerciseCompleted = useCallback((exerciseId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedExercises: prev.completedExercises.includes(exerciseId)
        ? prev.completedExercises
        : [...prev.completedExercises, exerciseId],
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({ ...DEFAULT_PROGRESS });
  }, []);

  // Virtual computer actions
  const resetVirtualComputer = useCallback((keepLoggedIn = true) => {
    const fresh = createInitialVMState();
    fresh.isLoggedIn = keepLoggedIn;
    fresh.lockScreenDismissed = keepLoggedIn;
    setVm(fresh);
  }, []);

  const setPowerState = useCallback((state: PowerState) => {
    setVm((prev) => ({
      ...prev,
      powerState: state,
      isLoggedIn: state === 'off' ? false : state === 'sleeping' ? false : prev.isLoggedIn,
      lockScreenDismissed: state === 'off' || state === 'sleeping' ? false : prev.lockScreenDismissed,
      startMenuOpen: false,
      activeTrayPanel: null,
      windows: state === 'off' ? [] : prev.windows,
      lastEvent: { type: `power-${state}`, timestamp: Date.now() },
    }));
  }, []);

  const powerOnLaptop = useCallback(() => {
    setVm((prev) => {
      if (prev.powerState === 'on') return prev;
      if (prev.powerState === 'sleeping') {
        return {
          ...prev,
          powerState: 'on',
          lockScreenDismissed: false,
          lastEvent: { type: 'power-on', timestamp: Date.now() },
        };
      }
      return {
        ...prev,
        powerState: 'booting',
        isLoggedIn: false,
        lockScreenDismissed: false,
        lastEvent: { type: 'power-booting', timestamp: Date.now() },
      };
    });
    window.setTimeout(() => {
      setVm((prev) =>
        prev.powerState === 'booting'
          ? { ...prev, powerState: 'on', lastEvent: { type: 'power-on', timestamp: Date.now() } }
          : prev
      );
    }, 1400);
  }, []);

  const dismissLockScreen = useCallback(() => {
    setVm((prev) => ({
      ...prev,
      lockScreenDismissed: true,
      lastEvent: { type: 'lock-dismissed', timestamp: Date.now() },
    }));
  }, []);

  const signIn = useCallback(() => {
    setVm((prev) => ({
      ...prev,
      powerState: 'on',
      isLoggedIn: true,
      lockScreenDismissed: true,
      lastEvent: { type: 'signed-in', timestamp: Date.now() },
    }));
  }, []);

  const signOut = useCallback(() => {
    setVm((prev) => ({
      ...prev,
      isLoggedIn: false,
      lockScreenDismissed: false,
      startMenuOpen: false,
      activeTrayPanel: null,
      lastEvent: { type: 'signed-out', timestamp: Date.now() },
    }));
  }, []);

  const toggleStartMenu = useCallback((force?: boolean) => {
    setVm((prev) => {
      const next = typeof force === 'boolean' ? force : !prev.startMenuOpen;
      return {
        ...prev,
        startMenuOpen: next,
        activeTrayPanel: null,
        searchQuery: next ? prev.searchQuery : '',
        lastEvent: { type: next ? 'start-opened' : 'start-closed', timestamp: Date.now() },
      };
    });
  }, []);

  const setSearchQuery = useCallback((q: string) => {
    setVm((prev) => ({
      ...prev,
      searchQuery: q,
      startMenuOpen: true,
      lastEvent: { type: 'search-typed', target: q, timestamp: Date.now() },
    }));
  }, []);

  const setActiveTrayPanel = useCallback((panel: TrayPanelId) => {
    setVm((prev) => ({
      ...prev,
      activeTrayPanel: prev.activeTrayPanel === panel ? null : panel,
      startMenuOpen: false,
      lastEvent: { type: 'tray-toggled', target: panel ?? 'none', timestamp: Date.now() },
    }));
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(100, v));
    setVm((prev) => ({
      ...prev,
      volume: clamped,
      muted: clamped === 0,
      lastEvent: { type: 'volume-changed', target: String(clamped), timestamp: Date.now() },
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setVm((prev) => ({
      ...prev,
      muted: !prev.muted,
      lastEvent: { type: 'volume-changed', target: prev.muted ? 'unmuted' : 'muted', timestamp: Date.now() },
    }));
  }, []);

  const setBrightness = useCallback((b: number) => {
    setVm((prev) => ({ ...prev, brightness: Math.max(40, Math.min(100, b)) }));
  }, []);

  const connectWifi = useCallback((networkId: string | null) => {
    setVm((prev) => ({
      ...prev,
      connectedWifiId: networkId,
      notifications: networkId
        ? [
            {
              id: `notif-${Date.now()}`,
              title: 'Wi-Fi Connected (Practice)',
              body: `Connected to demo network.`,
              time: 'Just now',
            },
            ...prev.notifications.slice(0, 5),
          ]
        : prev.notifications,
      lastEvent: {
        type: networkId ? 'wifi-connected' : 'wifi-disconnected',
        target: networkId ?? undefined,
        timestamp: Date.now(),
      },
    }));
  }, []);

  const toggleDevice = useCallback((deviceId: DeviceId, connect?: boolean) => {
    setVm((prev) => {
      const exists = prev.connectedDevices.includes(deviceId);
      const shouldConnect = typeof connect === 'boolean' ? connect : !exists;
      if (shouldConnect === exists) return prev;
      const connectedDevices = shouldConnect
        ? [...prev.connectedDevices, deviceId]
        : prev.connectedDevices.filter((d) => d !== deviceId);
      const friendlyNames: Record<DeviceId, string> = {
        'usb-drive': 'USB Flash Drive (E:)',
        mouse: 'External Mouse',
        printer: 'Home Printer',
        keyboard: 'External Keyboard',
        headphones: 'Wired Headphones',
        phone: 'Smartphone',
        monitor: 'External Monitor',
      };
      return {
        ...prev,
        connectedDevices,
        notifications: [
          {
            id: `dev-${Date.now()}`,
            title: shouldConnect ? `${friendlyNames[deviceId]} Connected` : `${friendlyNames[deviceId]} Safely Removed`,
            body: shouldConnect
              ? deviceId === 'usb-drive'
                ? 'You can now open USB Drive (E:) inside File Explorer.'
                : 'Ready to use in this practice laptop.'
              : 'It is now safe to unplug this device.',
            time: 'Just now',
          },
          ...prev.notifications.slice(0, 5),
        ],
        lastEvent: {
          type: shouldConnect ? 'device-connected' : 'device-removed',
          target: deviceId,
          timestamp: Date.now(),
        },
      };
    });
  }, []);

  const selectDesktopItem = useCallback((id: string | null) => {
    setVm((prev) => ({
      ...prev,
      selectedDesktopIds: id ? [id] : [],
      startMenuOpen: false,
      activeTrayPanel: null,
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setVm((prev) => ({ ...prev, notifications: [] }));
  }, []);

  // Window manager
  const openApp = useCallback(
    (appId: WinAppId, payload?: WinWindowState['payload'], title?: string) => {
      setVm((prev) => {
        const existing = prev.windows.find((w) => w.appId === appId);
        const z = prev.nextZIndex + 1;
        if (existing) {
          return {
            ...prev,
            nextZIndex: z,
            startMenuOpen: false,
            activeTrayPanel: null,
            searchQuery: '',
            windows: prev.windows.map((w) =>
              w.id === existing.id
                ? {
                    ...w,
                    isMinimized: false,
                    zIndex: z,
                    title: title ?? w.title,
                    payload: payload ? { ...w.payload, ...payload } : w.payload,
                  }
                : w
            ),
            lastEvent: { type: 'app-opened', target: appId, timestamp: Date.now() },
          };
        }
        const newWin: WinWindowState = {
          id: `win-${appId}-${Date.now()}`,
          appId,
          title: title ?? APP_TITLES[appId],
          isMinimized: false,
          isMaximized: false,
          zIndex: z,
          payload:
            appId === 'file-explorer'
              ? { folderId: payload?.folderId ?? 'home', ...payload }
              : payload ?? {},
        };
        return {
          ...prev,
          nextZIndex: z,
          startMenuOpen: false,
          activeTrayPanel: null,
          searchQuery: '',
          windows: [...prev.windows, newWin],
          lastEvent: { type: 'app-opened', target: appId, timestamp: Date.now() },
        };
      });
    },
    []
  );

  const focusWindow = useCallback((winId: string) => {
    setVm((prev) => {
      const z = prev.nextZIndex + 1;
      return {
        ...prev,
        nextZIndex: z,
        startMenuOpen: false,
        activeTrayPanel: null,
        windows: prev.windows.map((w) => (w.id === winId ? { ...w, isMinimized: false, zIndex: z } : w)),
      };
    });
  }, []);

  const minimizeWindow = useCallback((winId: string) => {
    setVm((prev) => ({
      ...prev,
      windows: prev.windows.map((w) => (w.id === winId ? { ...w, isMinimized: true } : w)),
      lastEvent: { type: 'window-minimized', target: winId, timestamp: Date.now() },
    }));
  }, []);

  const toggleMaximizeWindow = useCallback((winId: string) => {
    setVm((prev) => ({
      ...prev,
      windows: prev.windows.map((w) => (w.id === winId ? { ...w, isMaximized: !w.isMaximized } : w)),
      lastEvent: { type: 'window-maximized', target: winId, timestamp: Date.now() },
    }));
  }, []);

  const closeWindow = useCallback((winId: string) => {
    setVm((prev) => ({
      ...prev,
      windows: prev.windows.filter((w) => w.id !== winId),
      lastEvent: { type: 'window-closed', target: winId, timestamp: Date.now() },
    }));
  }, []);

  const updateWindowPayload = useCallback(
    (winId: string, patch: Partial<NonNullable<WinWindowState['payload']>>, title?: string) => {
      setVm((prev) => ({
        ...prev,
        windows: prev.windows.map((w) =>
          w.id === winId
            ? { ...w, title: title ?? w.title, payload: { ...w.payload, ...patch } }
            : w
        ),
      }));
    },
    []
  );

  // Virtual file system operations
  const createFolder = useCallback((parentId: string, name: string): VFSNode => {
    const clean = name.trim() || 'New Folder';
    const node: VFSNode = {
      id: `folder-${Date.now()}`,
      name: clean,
      type: 'folder',
      parentId: parentId === 'home' ? 'documents' : parentId,
      size: '0 items',
      modified: 'Just now',
    };
    setVm((prev) => ({
      ...prev,
      files: [...prev.files, node],
      lastEvent: { type: 'folder-created', target: clean, timestamp: Date.now() },
    }));
    return node;
  }, []);

  const saveTextFile = useCallback(
    (parentId: string, name: string, content: string, existingId?: string): VFSNode => {
      const cleanName = name.trim()
        ? name.trim().endsWith('.txt')
          ? name.trim()
          : `${name.trim()}.txt`
        : 'Untitled Note.txt';
      const kb = Math.max(1, Math.ceil(content.length / 500));
      const newNode: VFSNode = {
        id: existingId ?? `file-${Date.now()}`,
        name: cleanName,
        type: 'text',
        parentId: parentId === 'home' ? 'documents' : parentId,
        content,
        size: `${kb} KB`,
        modified: 'Just now',
      };
      setVm((prev) => {
        const exists = existingId && prev.files.some((f) => f.id === existingId);
        return {
          ...prev,
          files: exists
            ? prev.files.map((f) => (f.id === existingId ? newNode : f))
            : [...prev.files, newNode],
          notifications: [
            {
              id: `save-${Date.now()}`,
              title: 'File Saved',
              body: `"${cleanName}" was saved inside your practice computer.`,
              time: 'Just now',
            },
            ...prev.notifications.slice(0, 5),
          ],
          lastEvent: { type: 'file-saved', target: cleanName, timestamp: Date.now() },
        };
      });
      return newNode;
    },
    []
  );

  const renameNode = useCallback((id: string, newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    setVm((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === id && !f.system ? { ...f, name: clean, modified: 'Just now' } : f)),
      lastEvent: { type: 'node-renamed', target: clean, timestamp: Date.now() },
    }));
  }, []);

  const moveNode = useCallback((id: string, targetFolderId: string) => {
    if (id === targetFolderId) return;
    setVm((prev) => ({
      ...prev,
      files: prev.files.map((f) =>
        f.id === id && !f.system ? { ...f, parentId: targetFolderId, modified: 'Just now' } : f
      ),
      lastEvent: { type: 'node-moved', target: targetFolderId, timestamp: Date.now() },
    }));
  }, []);

  const deleteNode = useCallback((id: string) => {
    setVm((prev) => {
      const target = prev.files.find((f) => f.id === id);
      if (!target || target.system) return prev;
      if (target.parentId === 'recycle-bin') {
        return {
          ...prev,
          files: prev.files.filter((f) => f.id !== id),
          lastEvent: { type: 'node-deleted-permanently', target: target.name, timestamp: Date.now() },
        };
      }
      return {
        ...prev,
        files: prev.files.map((f) =>
          f.id === id ? { ...f, deletedFromId: f.parentId, parentId: 'recycle-bin', modified: 'Just now' } : f
        ),
        lastEvent: { type: 'node-deleted', target: target.name, timestamp: Date.now() },
      };
    });
  }, []);

  const restoreNode = useCallback((id: string) => {
    setVm((prev) => ({
      ...prev,
      files: prev.files.map((f) =>
        f.id === id && f.parentId === 'recycle-bin'
          ? { ...f, parentId: f.deletedFromId || 'documents', deletedFromId: null, modified: 'Just now' }
          : f
      ),
      lastEvent: { type: 'node-restored', target: id, timestamp: Date.now() },
    }));
  }, []);

  const emptyRecycleBin = useCallback(() => {
    setVm((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.parentId !== 'recycle-bin'),
      lastEvent: { type: 'recycle-emptied', timestamp: Date.now() },
    }));
  }, []);

  const triggerRepeatInstruction = useCallback(() => {
    setRepeatTrigger((n) => n + 1);
  }, []);

  const clearPendingShowMeTarget = useCallback(() => setPendingShowMeTarget(null), []);
  const clearPendingExerciseId = useCallback(() => setPendingExerciseId(null), []);

  const value = useMemo<AppContextValue>(
    () => ({
      activeModule,
      previousModule,
      navigate,
      goBack,
      pendingShowMeTarget,
      clearPendingShowMeTarget,
      pendingExerciseId,
      clearPendingExerciseId,
      settings,
      updateSettings,
      restoreDefaultSettings,
      progress,
      markModuleCompleted,
      markModuleInProgress,
      markExerciseCompleted,
      resetProgress,
      vm,
      resetVirtualComputer,
      setPowerState,
      powerOnLaptop,
      dismissLockScreen,
      signIn,
      signOut,
      toggleStartMenu,
      setSearchQuery,
      setActiveTrayPanel,
      setVolume,
      toggleMute,
      setBrightness,
      connectWifi,
      toggleDevice,
      selectDesktopItem,
      clearNotifications,
      openApp,
      focusWindow,
      minimizeWindow,
      toggleMaximizeWindow,
      closeWindow,
      updateWindowPayload,
      createFolder,
      saveTextFile,
      renameNode,
      moveNode,
      deleteNode,
      restoreNode,
      emptyRecycleBin,
      helpDrawerOpen,
      setHelpDrawerOpen,
      currentInstructionText,
      setCurrentInstructionText,
      repeatTrigger,
      triggerRepeatInstruction,
    }),
    [
      activeModule,
      previousModule,
      navigate,
      goBack,
      pendingShowMeTarget,
      clearPendingShowMeTarget,
      pendingExerciseId,
      clearPendingExerciseId,
      settings,
      updateSettings,
      restoreDefaultSettings,
      progress,
      markModuleCompleted,
      markModuleInProgress,
      markExerciseCompleted,
      resetProgress,
      vm,
      resetVirtualComputer,
      setPowerState,
      powerOnLaptop,
      dismissLockScreen,
      signIn,
      signOut,
      toggleStartMenu,
      setSearchQuery,
      setActiveTrayPanel,
      setVolume,
      toggleMute,
      setBrightness,
      connectWifi,
      toggleDevice,
      selectDesktopItem,
      clearNotifications,
      openApp,
      focusWindow,
      minimizeWindow,
      toggleMaximizeWindow,
      closeWindow,
      updateWindowPayload,
      createFolder,
      saveTextFile,
      renameNode,
      moveNode,
      deleteNode,
      restoreNode,
      emptyRecycleBin,
      helpDrawerOpen,
      currentInstructionText,
      repeatTrigger,
      triggerRepeatInstruction,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
