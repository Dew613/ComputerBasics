import React, { useEffect, useState } from 'react';
import { Check, FolderOpen, HardDrive, ShieldCheck, Usb, Wifi } from 'lucide-react';
import { LessonHeader } from '../components/LessonHeader';
import { WindowsOS } from '../components/windows/WindowsOS';
import { VirtualLaptop } from '../components/VirtualLaptop';
import { DEVICES_CATALOG, WIFI_NETWORKS } from '../data/curriculum';
import { useApp } from '../context/AppContext';

export const FileExplorerModule: React.FC = () => {
  const { vm, signIn, openApp } = useApp();

  useEffect(() => {
    if (vm.isLoggedIn && !vm.windows.some((w) => w.appId === 'file-explorer' && !w.isMinimized)) {
      openApp('file-explorer', { folderId: 'home' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <LessonHeader
        moduleId="file-explorer"
        kicker="Everyday Tasks"
        title="File Explorer"
        subtitle="Think of File Explorer as your laptop's filing cabinet. Any folder you create or file you rename here stays saved across all lessons."
        nextModule={{ id: 'saving-finding', label: 'Next: Saving & Finding' }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        {[
          { label: 'Documents', desc: 'Letters, notes, lists, and saved text files', folder: 'documents' },
          { label: 'Pictures', desc: 'Your saved family photos and camera imports', folder: 'pictures' },
          { label: 'Downloads', desc: 'Everything downloaded from websites or email', folder: 'downloads' },
          { label: 'Recycle Bin', desc: 'Deleted files wait safely here to be restored', folder: 'recycle-bin' },
        ].map((item) => (
          <button
            key={item.folder}
            type="button"
            onClick={() => {
              if (!vm.isLoggedIn) signIn();
              openApp('file-explorer', { folderId: item.folder });
            }}
            className="lc-card rounded-xl p-3.5 text-left hover:border-accent transition-colors cursor-pointer"
          >
            <p className="font-semibold text-ink flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
              {item.label}
            </p>
            <p className="text-ink-muted mt-1 leading-relaxed">{item.desc}</p>
          </button>
        ))}
      </div>

      <WindowsOS heightClass="h-[540px] sm:h-[580px]" />
    </div>
  );
};

export const SavingFindingFilesModule: React.FC = () => {
  const { vm, signIn, openApp } = useApp();
  const [stepTip, setStepTip] = useState(
    'Click "Open Notepad" below, type a short sentence, press "Save As", pick Documents, and give it a friendly name.'
  );

  const savedCount = vm.files.filter(
    (f) => f.type === 'text' && f.parentId === 'documents' && !['file-grocery', 'file-book-club'].includes(f.id)
  ).length;

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <LessonHeader
        moduleId="saving-finding"
        kicker="Everyday Tasks"
        title="Saving & Finding Files"
        subtitle="Practice writing a note in Notepad, saving it into Documents, finding it again in File Explorer, and locating files inside Downloads."
        nextModule={{ id: 'connecting-devices', label: 'Next: Devices & Ports' }}
      />

      <div className="lc-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 max-w-2xl">
          <p className="text-sm font-medium text-ink">{stepTip}</p>
          {savedCount > 0 && (
            <p className="text-xs text-accent-ink font-medium inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> You have saved {savedCount} custom file{savedCount === 1 ? '' : 's'} in Documents!
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (!vm.isLoggedIn) signIn();
              openApp(
                'notepad',
                { fileId: undefined, fileName: 'My Practice Note.txt', content: '' },
                'My Practice Note.txt — Notepad'
              );
              setStepTip('Step 1: Type a sentence in Notepad, then click the green "Save As" button.');
            }}
            className="px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
          >
            1. Open Notepad
          </button>
          <button
            type="button"
            onClick={() => {
              if (!vm.isLoggedIn) signIn();
              openApp('file-explorer', { folderId: 'documents' });
              setStepTip('Step 2: Look for your saved note right inside Documents!');
            }}
            className="px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer"
          >
            2. Check Documents
          </button>
          <button
            type="button"
            onClick={() => {
              if (!vm.isLoggedIn) signIn();
              openApp('file-explorer', { folderId: 'downloads' });
              setStepTip('Look! Files saved from websites appear right here in Downloads.');
            }}
            className="px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium cursor-pointer"
          >
            3. Check Downloads
          </button>
        </div>
      </div>

      <WindowsOS heightClass="h-[530px] sm:h-[570px]" />
    </div>
  );
};

export const ConnectingDevicesModule: React.FC = () => {
  const { vm, settings, toggleDevice, navigate, openApp, signIn } = useApp();
  const [selectedPort, setSelectedPort] = useState<string>('usb-a');
  const [message, setMessage] = useState<string>(
    'Click "Plug In" on any accessory below to see its matching port light up on the laptop.'
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <LessonHeader
        moduleId="connecting-devices"
        kicker="Everyday Tasks"
        title="Connecting Devices & Ports"
        subtitle="Practice plugging everyday accessories into your virtual laptop. Plugging in the USB Flash Drive even makes it appear inside your shared File Explorer!"
        nextModule={{ id: 'wifi', label: 'Next: Connecting to Wi-Fi' }}
      />

      <div className="lc-card rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-ink">{message}</p>
          {vm.connectedDevices.includes('usb-drive') && (
            <button
              type="button"
              onClick={() => {
                if (!vm.isLoggedIn) signIn();
                openApp('file-explorer', { folderId: 'usb' });
                navigate('file-explorer');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent-ink text-xs font-semibold hover:bg-accent hover:text-white transition-colors cursor-pointer"
            >
              <HardDrive className="w-3.5 h-3.5" />
              Open USB Drive (E:) in File Explorer →
            </button>
          )}
        </div>

        <VirtualLaptop
          view="side"
          selectedPartId={selectedPort}
          onSelectPart={(id) => setSelectedPort(id)}
        />
      </div>

      {/* Device Catalog */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DEVICES_CATALOG.map((dev) => {
          const isConnected = vm.connectedDevices.includes(dev.id);
          return (
            <div
              key={dev.id}
              onMouseEnter={() => setSelectedPort(dev.portId)}
              className={`lc-card rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                isConnected ? 'border-accent' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-ink flex items-center gap-2">
                      <Usb className="w-4 h-4 text-accent" />
                      {dev.name}
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Uses: {dev.portType} · {isConnected ? 'Connected' : 'Unplugged'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPort(dev.portId);
                      toggleDevice(dev.id);
                      if (!isConnected) {
                        setMessage(
                          `${dev.name} connected into the ${dev.portType}!${
                            dev.id === 'usb-drive'
                              ? ' USB Drive (E:) is now ready inside File Explorer.'
                              : ''
                          }`
                        );
                      } else {
                        setMessage(
                          dev.needsSafeEject
                            ? `${dev.name} safely ejected! It is now safe to unplug.`
                            : `${dev.name} unplugged gently.`
                        );
                      }
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer shrink-0 transition-colors ${
                      isConnected
                        ? 'border border-line bg-surface-subtle text-ink hover:bg-surface'
                        : 'bg-accent hover:bg-accent-hover text-white'
                    }`}
                  >
                    {isConnected ? (dev.needsSafeEject ? 'Safely Remove' : 'Unplug') : 'Plug In'}
                  </button>
                </div>

                <p className="text-sm text-ink leading-relaxed">
                  {settings.plainLanguage ? dev.plainDescription : dev.description}
                </p>
                <p className="text-xs text-ink-muted">
                  <strong>How to connect:</strong> {dev.howToConnect}
                </p>
                <p className="text-xs text-ink-muted">
                  <strong>Safe removal:</strong> {dev.safeRemoval}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-line bg-surface-subtle p-4 flex items-start gap-3 text-xs text-ink-muted">
        <ShieldCheck className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Gentle rule of thumb:</strong> Never force a cable into a port. If a plug does not slide in smoothly with light pressure, check the shape of the opening or flip a USB-A plug over.
        </p>
      </div>
    </div>
  );
};

export const WifiModule: React.FC = () => {
  const { vm, signIn, setActiveTrayPanel, connectWifi } = useApp();
  const currentNet = WIFI_NETWORKS.find((n) => n.id === vm.connectedWifiId);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <LessonHeader
        moduleId="wifi"
        kicker="Everyday Tasks"
        title="Connecting to Wi-Fi"
        subtitle="Practice opening the Wi-Fi panel in the bottom-right corner and connecting to a fictional wireless network."
        nextModule={{ id: 'guided-practice', label: 'Try Guided Practice' }}
      />

      <div className="lc-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2.5">
          <Wifi className={`w-5 h-5 ${currentNet ? 'text-accent' : 'text-ink-muted'}`} />
          <div>
            <p className="font-medium text-ink">
              {currentNet
                ? `Connected to ${currentNet.name} (practice)`
                : 'Not connected to Wi-Fi — click the Wi-Fi icon in the bottom-right corner to join.'}
            </p>
            <p className="text-xs text-ink-muted">
              Demo password for <strong>MapleHouse-WiFi</strong> is <span className="font-mono">sunny2026</span>. Guest networks need no password.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {currentNet && (
            <button
              type="button"
              onClick={() => connectWifi(null)}
              className="px-3 py-1.5 rounded-lg border border-line text-xs font-medium hover:bg-surface-subtle cursor-pointer"
            >
              Disconnect to Practice
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (!vm.isLoggedIn) signIn();
              setActiveTrayPanel('wifi');
            }}
            className="px-3.5 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
          >
            Open Wi-Fi Panel
          </button>
        </div>
      </div>

      <WindowsOS
        heightClass="h-[520px] sm:h-[560px]"
        highlightTarget={vm.activeTrayPanel !== 'wifi' ? 'wifi-icon' : null}
      />
    </div>
  );
};
