import React, { useState } from 'react';
import { HelpCircle, Menu } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { ContextualHelpDrawer } from './components/ContextualHelpDrawer';
import { Dashboard } from './modules/Dashboard';
import { LoggingIn, MeetYourLaptop, PowerOnOff } from './modules/GettingStartedModules';
import {
  DesktopExplorerModule,
  KeyboardModule,
  TrackpadModule,
  WindowsSearchModule,
} from './modules/BasicsModules';
import {
  ConnectingDevicesModule,
  FileExplorerModule,
  SavingFindingFilesModule,
  WifiModule,
} from './modules/EverydayModules';
import {
  GuidedPractice,
  HelpCenter,
  PracticePlayground,
  ShowMeWhere,
  WhatAmILookingAt,
} from './modules/ExtraHelpModules';
import { SettingsModule } from './modules/SettingsModule';
import { NAV_ITEMS } from './data/curriculum';

const AppShell: React.FC = () => {
  const { activeModule, settings, updateSettings, setHelpDrawerOpen } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule);

  const renderModule = () => {
    switch (activeModule) {
      case 'welcome':
        return <Dashboard />;
      case 'meet-laptop':
        return <MeetYourLaptop />;
      case 'power-on-off':
        return <PowerOnOff />;
      case 'logging-in':
        return <LoggingIn />;
      case 'keyboard':
        return <KeyboardModule />;
      case 'trackpad':
        return <TrackpadModule />;
      case 'desktop-explorer':
        return <DesktopExplorerModule />;
      case 'windows-search':
        return <WindowsSearchModule />;
      case 'file-explorer':
        return <FileExplorerModule />;
      case 'saving-finding':
        return <SavingFindingFilesModule />;
      case 'connecting-devices':
        return <ConnectingDevicesModule />;
      case 'wifi':
        return <WifiModule />;
      case 'what-am-i-looking-at':
        return <WhatAmILookingAt />;
      case 'show-me-where':
        return <ShowMeWhere />;
      case 'guided-practice':
        return <GuidedPractice />;
      case 'practice-playground':
        return <PracticePlayground />;
      case 'help-center':
        return <HelpCenter />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      <a
        href="#lc-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-accent focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Clean workspace utility bar (Mobile menu + Beginner/Exploration toggle + Universal Help button) */}
        <header className="h-14 shrink-0 border-b border-line bg-surface/90 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-line text-ink hover:bg-surface-subtle cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-ink truncate">
              {currentNav?.label || 'Welcome'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Accessible Beginner Mode / Exploration Mode switch */}
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-surface-subtle border border-line text-xs"
              role="group"
              aria-label="Learning mode"
            >
              <button
                type="button"
                onClick={() => updateSettings({ learningMode: 'beginner' })}
                aria-pressed={settings.learningMode === 'beginner'}
                className={`px-2.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  settings.learningMode === 'beginner'
                    ? 'bg-surface text-accent-ink shadow-xs border border-line'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Beginner
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ learningMode: 'exploration' })}
                aria-pressed={settings.learningMode === 'exploration'}
                className={`px-2.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  settings.learningMode === 'exploration'
                    ? 'bg-surface text-accent-ink shadow-xs border border-line'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Exploration
              </button>
            </div>

            {/* Universal Contextual Help button */}
            <button
              type="button"
              onClick={() => setHelpDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent-ink hover:bg-accent hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Help</span>
            </button>
          </div>
        </header>

        {/* Scrollable main stage */}
        <main
          id="lc-main-scroll"
          className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8"
        >
          <div id="lc-main-content">{renderModule()}</div>
        </main>
      </div>

      <ContextualHelpDrawer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
