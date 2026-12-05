import React, { useState } from 'react';
import { Info, Monitor, Volume2, Wifi } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WIFI_NETWORKS } from '../../data/curriculum';

export const WinSettingsApp: React.FC = () => {
  const { vm, setVolume, toggleMute, setBrightness, connectWifi } = useApp();
  const [tab, setTab] = useState<'network' | 'sound' | 'display' | 'about'>('network');

  return (
    <div className="flex h-full bg-surface text-ink text-xs">
      <nav className="w-36 sm:w-44 border-r border-line bg-surface-subtle p-2 space-y-1 shrink-0">
        {[
          { id: 'network', label: 'Network & Wi-Fi', icon: Wifi },
          { id: 'sound', label: 'Sound', icon: Volume2 },
          { id: 'display', label: 'Display', icon: Monitor },
          { id: 'about', label: 'About Practice PC', icon: Info },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-left cursor-pointer ${
                tab === item.id ? 'bg-accent-soft text-accent-ink font-semibold' : 'hover:bg-surface'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        <p className="text-[11px] text-ink-muted border-b border-line pb-2">
          Simulated Windows Settings — changes here only affect your practice desktop, never your real computer.
        </p>

        {tab === 'network' && (
          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold">Practice Wi-Fi Networks</h4>
            {WIFI_NETWORKS.map((net) => {
              const connected = vm.connectedWifiId === net.id;
              return (
                <div key={net.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-line">
                  <div>
                    <p className="font-medium">{net.name}</p>
                    <p className="text-[11px] text-ink-muted">{net.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => connectWifi(connected ? null : net.id)}
                    className={`px-3 py-1 rounded text-xs font-medium cursor-pointer shrink-0 ${
                      connected ? 'border border-line hover:bg-surface-subtle' : 'bg-accent text-white hover:bg-accent-hover'
                    }`}
                  >
                    {connected ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'sound' && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Speaker Volume</h4>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={vm.muted ? 0 : vm.volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="flex-1 accent-accent"
                aria-label="Simulated speaker volume"
              />
              <span className="w-10 text-right font-mono tabular-nums">{vm.muted ? '0%' : `${vm.volume}%`}</span>
            </div>
            <button
              type="button"
              onClick={toggleMute}
              className="px-3 py-1.5 rounded border border-line hover:bg-surface-subtle cursor-pointer"
            >
              {vm.muted ? 'Unmute Sound' : 'Mute Sound'}
            </button>
          </div>
        )}

        {tab === 'display' && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Practice Screen Brightness</h4>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={50}
                max={100}
                value={vm.brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="flex-1 accent-accent"
                aria-label="Simulated screen brightness"
              />
              <span className="w-10 text-right font-mono tabular-nums">{vm.brightness}%</span>
            </div>
          </div>
        )}

        {tab === 'about' && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">About This Virtual Computer</h4>
            <p className="text-ink-muted">Profile: Margaret Brooks (Fictional Practice Account)</p>
            <p className="text-ink-muted">Environment: Safe Simulated Windows 11 Desktop</p>
            <p className="text-ink-muted">Connected practice devices: {vm.connectedDevices.length}</p>
          </div>
        )}
      </div>
    </div>
  );
};
