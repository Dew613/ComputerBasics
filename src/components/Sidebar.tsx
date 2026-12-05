import React from 'react';
import {
  BookOpen,
  Check,
  Compass,
  Eye,
  FileCheck2,
  FolderOpen,
  HelpCircle,
  Home,
  Keyboard,
  Laptop,
  Lock,
  Monitor,
  Moon,
  MousePointer2,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Power,
  Search,
  Settings,
  Sun,
  Usb,
  Wifi,
  X,
} from 'lucide-react';
import { ModuleId } from '../types';
import { NAV_ITEMS, NAV_SECTIONS } from '../data/curriculum';
import { useApp } from '../context/AppContext';

const MODULE_ICONS: Record<ModuleId, React.ComponentType<{ className?: string }>> = {
  welcome: Home,
  'meet-laptop': Laptop,
  'power-on-off': Power,
  'logging-in': Lock,
  keyboard: Keyboard,
  trackpad: MousePointer2,
  'desktop-explorer': Monitor,
  'windows-search': Search,
  'file-explorer': FolderOpen,
  'saving-finding': FileCheck2,
  'connecting-devices': Usb,
  wifi: Wifi,
  'what-am-i-looking-at': Eye,
  'show-me-where': Compass,
  'guided-practice': Play,
  'practice-playground': BookOpen,
  'help-center': HelpCircle,
  settings: Settings,
};

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { activeModule, navigate, settings, updateSettings, progress, setHelpDrawerOpen } = useApp();

  const handleSelect = (id: ModuleId) => {
    navigate(id);
    onCloseMobile();
  };

  const renderContent = (isMobile: boolean) => {
    const showLabels = isMobile || !collapsed;
    return (
      <div className="flex flex-col h-full bg-surface border-r border-line text-ink">
        {/* Branding Header */}
        <div
          className={`flex items-center justify-between gap-2 border-b border-line shrink-0 ${
            showLabels ? 'px-4 py-4' : 'px-2.5 py-4 justify-center'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelect('welcome')}
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-accent-soft text-accent-ink border border-accent/25 flex items-center justify-center shrink-0">
              <Laptop className="w-5 h-5" />
            </div>
            {showLabels && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate leading-tight">
                  Laptop Companion
                </p>
                <p className="text-[11px] text-ink-muted truncate leading-tight mt-0.5">
                  Learn at your own pace
                </p>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            showLabels && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed on desktop */}
        {!isMobile && collapsed && (
          <div className="flex justify-center py-2 border-b border-line">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrollable Sections */}
        <nav
          className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5"
          aria-label="Learning modules"
        >
          {NAV_SECTIONS.map((section) => {
            const items = NAV_ITEMS.filter((i) => i.section === section.id);
            return (
              <div key={section.id} className="space-y-1">
                {showLabels && (
                  <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wide text-ink-muted">
                    {section.label}
                  </p>
                )}
                {items.map((item) => {
                  const Icon = MODULE_ICONS[item.id];
                  const isActive = activeModule === item.id;
                  const isDone = progress.completedModules.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      title={!showLabels ? item.label : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center gap-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                        showLabels ? 'px-2.5 py-2 text-left' : 'p-2.5 justify-center'
                      } ${
                        isActive
                          ? 'bg-accent-soft text-accent-ink font-semibold'
                          : 'text-ink hover:bg-surface-subtle font-normal'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-accent' : 'text-ink-muted'
                        }`}
                      />
                      {showLabels && (
                        <>
                          <span className="flex-1 truncate leading-snug">{item.label}</span>
                          {isDone && (
                            <Check
                              className="w-3.5 h-3.5 text-accent shrink-0"
                              aria-label="Completed"
                            />
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Bottom Utility Shortcuts */}
        <div className="border-t border-line p-2.5 shrink-0 space-y-1">
          <button
            type="button"
            onClick={() =>
              updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
            }
            title={settings.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className={`w-full flex items-center gap-2.5 rounded-lg text-xs font-medium text-ink hover:bg-surface-subtle transition-colors cursor-pointer ${
              showLabels ? 'px-2.5 py-2' : 'p-2.5 justify-center'
            }`}
          >
            {settings.theme === 'light' ? (
              <Moon className="w-4 h-4 text-ink-muted shrink-0" />
            ) : (
              <Sun className="w-4 h-4 text-accent shrink-0" />
            )}
            {showLabels && (
              <span>{settings.theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            )}
          </button>

          <div className={`flex ${showLabels ? 'gap-1' : 'flex-col gap-1'}`}>
            <button
              type="button"
              onClick={() => handleSelect('settings')}
              title="Settings & Accessibility"
              className={`flex-1 flex items-center gap-2 rounded-lg text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer ${
                showLabels ? 'px-2.5 py-2' : 'p-2.5 justify-center'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              {showLabels && <span>Settings</span>}
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                setHelpDrawerOpen(true);
              }}
              title="Contextual Help"
              className={`flex-1 flex items-center gap-2 rounded-lg text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer ${
                showLabels ? 'px-2.5 py-2' : 'p-2.5 justify-center'
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0 text-accent" />
              {showLabels && <span>Help</span>}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[272px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="w-[290px] max-w-[85vw] h-full shadow-2xl">{renderContent(true)}</div>
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={onCloseMobile}
            className="flex-1 bg-black/40 cursor-pointer"
          />
        </div>
      )}
    </>
  );
};
