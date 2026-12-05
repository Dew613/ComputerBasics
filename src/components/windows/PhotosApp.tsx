import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { WinWindowState } from '../../types';
import { useApp } from '../../context/AppContext';

export const PhotosApp: React.FC<{ win: WinWindowState }> = ({ win }) => {
  const { vm, updateWindowPayload } = useApp();
  const photos = vm.files.filter((f) => f.type === 'image' && f.parentId !== 'recycle-bin');
  const activeIdx = Math.max(
    0,
    photos.findIndex((p) => p.id === win.payload?.photoId)
  );
  const current = photos[activeIdx] || photos[0];
  const [zoomed, setZoomed] = useState(false);

  if (!current) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-ink-muted p-6">
        No sample pictures available.
      </div>
    );
  }

  const selectByIndex = (idx: number) => {
    const wrapped = (idx + photos.length) % photos.length;
    setZoomed(false);
    updateWindowPayload(win.id, { photoId: photos[wrapped].id }, `Photos — ${photos[wrapped].name}`);
  };

  return (
    <div className="h-full flex flex-col bg-[#151917] text-white">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-xs">
        <span className="font-medium truncate">{current.name}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            {zoomed ? 'Fit' : 'Zoom'}
          </button>
          <span className="text-white/60 tabular-nums">
            {activeIdx + 1} / {photos.length}
          </span>
        </div>
      </div>

      <div className="relative flex-1 flex items-center justify-center overflow-hidden p-3">
        <button
          type="button"
          onClick={() => selectByIndex(activeIdx - 1)}
          aria-label="Previous photo"
          className="absolute left-3 z-10 p-2 rounded-full bg-black/55 hover:bg-black/80 text-white cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {current.imageSrc && (
          <img
            src={current.imageSrc}
            alt={current.name}
            referrerPolicy="no-referrer"
            className={`max-h-full max-w-full rounded-md object-contain transition-transform duration-200 ${
              zoomed ? 'scale-125' : 'scale-100'
            }`}
          />
        )}

        <button
          type="button"
          onClick={() => selectByIndex(activeIdx + 1)}
          aria-label="Next photo"
          className="absolute right-3 z-10 p-2 rounded-full bg-black/55 hover:bg-black/80 text-white cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-2.5 bg-black/35 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-white/80">{current.content || 'Sample photo from your Pictures folder.'}</p>
        <div className="flex items-center gap-1.5">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectByIndex(i)}
              className={`w-9 h-7 rounded overflow-hidden border cursor-pointer ${
                i === activeIdx ? 'border-accent ring-1 ring-accent' : 'border-white/25 opacity-65 hover:opacity-100'
              }`}
            >
              {p.imageSrc && (
                <img src={p.imageSrc} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
