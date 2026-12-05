export type ModuleId =
  | 'welcome'
  | 'meet-laptop'
  | 'power-on-off'
  | 'logging-in'
  | 'keyboard'
  | 'trackpad'
  | 'desktop-explorer'
  | 'windows-search'
  | 'file-explorer'
  | 'saving-finding'
  | 'connecting-devices'
  | 'wifi'
  | 'what-am-i-looking-at'
  | 'show-me-where'
  | 'guided-practice'
  | 'practice-playground'
  | 'help-center'
  | 'settings';

export type NavSectionId =
  | 'getting-started'
  | 'learn-basics'
  | 'everyday-tasks'
  | 'extra-help'
  | 'personalization';

export interface NavItem {
  id: ModuleId;
  label: string;
  section: NavSectionId;
  shortDesc: string;
  isLesson: boolean;
}

export type ThemeMode = 'light' | 'dark';
export type TextSize = 'standard' | 'large' | 'xl';
export type SpacingMode = 'comfortable' | 'spacious';
export type LearningStyle = 'read' | 'listen' | 'visual' | 'all';
export type InstructionStyle = 'slow' | 'normal' | 'short';
export type PracticeGuidance = 'every-step' | 'hints' | 'independent';
export type LearningMode = 'beginner' | 'exploration';
export type CursorVisibility = 'standard' | 'large' | 'highlight';

export interface AppSettings {
  theme: ThemeMode;
  textSize: TextSize;
  spacing: SpacingMode;
  reducedMotion: boolean;
  highContrast: boolean;
  largerButtons: boolean;
  cursorVisibility: CursorVisibility;
  enhancedFocus: boolean;
  plainLanguage: boolean;
  learningStyle: LearningStyle;
  instructionStyle: InstructionStyle;
  practiceGuidance: PracticeGuidance;
  voiceEnabled: boolean;
  voiceRate: number;
  voiceURI: string;
  showHints: boolean;
  showPointers: boolean;
  guidedHighlights: boolean;
  learningMode: LearningMode;
  onboardingCompleted: boolean;
}

export interface LearningProgress {
  completedModules: ModuleId[];
  inProgressModules: ModuleId[];
  completedExercises: string[];
  lastVisitedModule: ModuleId;
  recentModules: ModuleId[];
}

export type VFSNodeType = 'folder' | 'text' | 'image' | 'pdf' | 'audio' | 'video';

export interface VFSNode {
  id: string;
  name: string;
  type: VFSNodeType;
  parentId: string | null;
  content?: string;
  imageSrc?: string;
  size: string;
  modified: string;
  system?: boolean;
  deletedFromId?: string | null;
}

export type WinAppId =
  | 'file-explorer'
  | 'calculator'
  | 'notepad'
  | 'photos'
  | 'browser'
  | 'win-settings';

export interface WinWindowState {
  id: string;
  appId: WinAppId;
  title: string;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  payload?: {
    folderId?: string;
    fileId?: string;
    fileName?: string;
    content?: string;
    photoId?: string;
    url?: string;
    settingsTab?: string;
  };
}

export type DeviceId =
  | 'usb-drive'
  | 'mouse'
  | 'printer'
  | 'keyboard'
  | 'headphones'
  | 'phone'
  | 'monitor';

export interface WifiNetwork {
  id: string;
  name: string;
  strength: 1 | 2 | 3;
  secured: boolean;
  description: string;
  demoPassword?: string;
}

export type TrayPanelId = null | 'wifi' | 'volume' | 'battery' | 'notifications' | 'hidden';

export type PowerState = 'off' | 'booting' | 'on' | 'sleeping';

export interface VMEvent {
  type: string;
  target?: string;
  timestamp: number;
}

export interface VirtualComputerState {
  powerState: PowerState;
  isLoggedIn: boolean;
  lockScreenDismissed: boolean;
  userProfileName: string;
  userProfileHint: string;
  files: VFSNode[];
  windows: WinWindowState[];
  nextZIndex: number;
  startMenuOpen: boolean;
  searchQuery: string;
  activeTrayPanel: TrayPanelId;
  volume: number;
  muted: boolean;
  brightness: number;
  connectedWifiId: string | null;
  connectedDevices: DeviceId[];
  selectedDesktopIds: string[];
  notifications: { id: string; title: string; body: string; time: string }[];
  lastEvent: VMEvent | null;
}

export type LaptopViewMode = 'front' | 'keyboard' | 'side';

export interface LaptopPart {
  id: string;
  name: string;
  view: LaptopViewMode;
  side?: 'left' | 'right';
  location: string;
  summary: string;
  plainSummary: string;
  whenUsed: string;
  example: string;
  connectorTip?: string;
}

export interface KeyInfo {
  code: string;
  label: string;
  subLabel?: string;
  width?: number;
  name: string;
  location: string;
  purpose: string;
  plainPurpose: string;
  example: string;
  category: 'letter' | 'number' | 'action' | 'modifier' | 'navigation' | 'function' | 'special';
}

export interface VisualGuideItem {
  id: string;
  name: string;
  category: 'Hardware' | 'Desktop' | 'Taskbar' | 'Apps & Windows' | 'Keys & Input';
  location: string;
  whatItDoes: string;
  plainWhatItDoes: string;
  example: string;
  relatedModule: ModuleId;
  showMeTargetId?: string;
  iconName: string;
  keywords: string[];
}

export interface ShowMeTarget {
  id: string;
  name: string;
  surface: 'laptop-front' | 'laptop-keyboard' | 'laptop-side' | 'windows';
  targetKey: string;
  headline: string;
  explanation: string;
  plainExplanation: string;
  tip: string;
  relatedModule: ModuleId;
  practicePrompt: string;
}

export interface GuidedStep {
  id: string;
  instruction: string;
  plainInstruction: string;
  detail: string;
  hint: string;
  surface: 'laptop-front' | 'laptop-keyboard' | 'laptop-side' | 'windows' | 'devices' | 'trackpad';
  highlightTarget?: string;
  expectedActionLabel: string;
  /** Checks whether the user has completed this step in the shared VM or local action */
  verify?: (vm: VirtualComputerState, localAction: string | null) => boolean;
}

export interface GuidedExercise {
  id: string;
  title: string;
  category: 'Core Skills' | 'Files & Apps' | 'Everyday Scenarios';
  summary: string;
  estimatedSteps: number;
  requiresLoggedIn?: boolean;
  startsPoweredOff?: boolean;
  startsLoggedOut?: boolean;
  steps: GuidedStep[];
}

export interface HelpFAQ {
  id: string;
  question: string;
  category: 'Getting Started' | 'Files & Photos' | 'Internet & Devices' | 'Screen & Windows' | 'Accessibility';
  answer: string;
  plainAnswer: string;
  steps: string[];
  relatedModule: ModuleId;
  relatedLabel: string;
  keywords: string[];
}
