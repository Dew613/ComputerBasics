import React, { useState } from 'react';
import { BookOpen, CloudSun, Flower2, Globe, Home, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

type PageId = 'home' | 'weather' | 'library' | 'garden';

export const BrowserApp: React.FC = () => {
  const { vm, setActiveTrayPanel } = useApp();
  const [page, setPage] = useState<PageId>('home');
  const [query, setQuery] = useState('');
  const isOnline = vm.connectedWifiId !== null;

  const urls: Record<PageId, string> = {
    home: 'practice://start.home',
    weather: 'practice://local-weather.example',
    library: 'practice://community-library.example',
    garden: 'practice://sunny-garden-tips.example',
  };

  return (
    <div className="flex flex-col h-full bg-surface text-ink text-xs">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-line bg-surface-subtle">
        <button
          type="button"
          onClick={() => setPage('home')}
          className="p-1.5 rounded hover:bg-surface cursor-pointer"
          aria-label="Browser home"
        >
          <Home className="w-3.5 h-3.5" />
        </button>
        <div className="flex-1 flex items-center gap-1.5 px-3 py-1 rounded-full border border-line bg-surface text-ink-muted font-mono text-[11px] truncate">
          <Globe className="w-3.5 h-3.5 text-accent shrink-0" />
          <span className="truncate">{urls[page]}</span>
        </div>
        <span className="text-[11px] text-ink-muted hidden sm:inline">Simulated Browser</span>
      </div>

      {!isOnline ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <WifiOff className="w-10 h-10 text-ink-muted mb-3 opacity-60" />
          <h3 className="text-base font-semibold">You are not connected to Wi-Fi</h3>
          <p className="text-xs text-ink-muted max-w-xs mt-1">
            To view practice webpages, click the Wi-Fi icon in the bottom-right corner and join a demo network.
          </p>
          <button
            type="button"
            onClick={() => setActiveTrayPanel('wifi')}
            className="mt-4 px-3.5 py-2 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover cursor-pointer"
          >
            Open Wi-Fi Panel
          </button>
        </div>
      ) : (
        <div className="flex-1 p-5 overflow-y-auto">
          {page === 'home' && (
            <div className="max-w-md mx-auto space-y-5 pt-2">
              <div className="text-center">
                <h3 className="text-lg font-semibold">Practice Web Home</h3>
                <p className="text-ink-muted mt-0.5">
                  Try clicking a bookmark below—these are safe offline demo pages.
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = query.toLowerCase();
                  if (q.includes('weather') || q.includes('rain') || q.includes('sun')) setPage('weather');
                  else if (q.includes('book') || q.includes('library')) setPage('library');
                  else setPage('garden');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Try typing weather, library, or garden..."
                  className="flex-1 px-3 py-2 rounded-lg border border-line bg-surface-subtle focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover cursor-pointer"
                >
                  Search
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPage('weather')}
                  className="p-3 rounded-lg border border-line hover:border-accent text-left space-y-1 cursor-pointer"
                >
                  <CloudSun className="w-5 h-5 text-amber-500" />
                  <p className="font-semibold">Local Weather</p>
                  <p className="text-[11px] text-ink-muted">Mild, 64°F today</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPage('library')}
                  className="p-3 rounded-lg border border-line hover:border-accent text-left space-y-1 cursor-pointer"
                >
                  <BookOpen className="w-5 h-5 text-sky-600" />
                  <p className="font-semibold">Public Library</p>
                  <p className="text-[11px] text-ink-muted">Hours & book club</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPage('garden')}
                  className="p-3 rounded-lg border border-line hover:border-accent text-left space-y-1 cursor-pointer"
                >
                  <Flower2 className="w-5 h-5 text-accent" />
                  <p className="font-semibold">Garden Tips</p>
                  <p className="text-[11px] text-ink-muted">Seasonal care</p>
                </button>
              </div>
            </div>
          )}

          {page === 'weather' && (
            <div className="max-w-md mx-auto space-y-3">
              <button type="button" onClick={() => setPage('home')} className="text-accent-ink hover:underline cursor-pointer">
                ← Back to Home
              </button>
              <h3 className="text-xl font-semibold">Maple Grove Weather (Demo)</h3>
              <p className="text-3xl font-semibold tabular-nums text-accent-ink">64°F · Mostly Sunny</p>
              <p className="text-ink-muted leading-relaxed">
                A calm, pleasant morning with a gentle breeze. Great afternoon for a walk at the park.
              </p>
            </div>
          )}

          {page === 'library' && (
            <div className="max-w-md mx-auto space-y-3">
              <button type="button" onClick={() => setPage('home')} className="text-accent-ink hover:underline cursor-pointer">
                ← Back to Home
              </button>
              <h3 className="text-xl font-semibold">Community Public Library (Demo)</h3>
              <p className="text-ink-muted">Open Monday–Saturday, 9:00 AM to 6:00 PM.</p>
              <ul className="space-y-1.5 border-t border-line pt-3">
                <li>· Tuesday 10:00 AM — Morning Coffee & Newspaper Circle</li>
                <li>· Thursday 2:00 PM — Friendly Book Club</li>
                <li>· Saturday 11:00 AM — Backyard Gardening Workshop</li>
              </ul>
            </div>
          )}

          {page === 'garden' && (
            <div className="max-w-md mx-auto space-y-3">
              <button type="button" onClick={() => setPage('home')} className="text-accent-ink hover:underline cursor-pointer">
                ← Back to Home
              </button>
              <h3 className="text-xl font-semibold">Easy Lavender & Daisy Care (Demo)</h3>
              <p className="text-ink-muted leading-relaxed">
                Water gently in the morning near the roots, give lavender plenty of direct sunshine, and snip faded blooms to encourage new flowers all season.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
