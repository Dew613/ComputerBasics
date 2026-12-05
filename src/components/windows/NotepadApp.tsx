import React, { useState } from 'react';
import { Check, FilePlus, Save } from 'lucide-react';
import { WinWindowState } from '../../types';
import { useApp } from '../../context/AppContext';

export const NotepadApp: React.FC<{ win: WinWindowState }> = ({ win }) => {
  const { vm, updateWindowPayload, saveTextFile } = useApp();
  const content = win.payload?.content ?? '';
  const currentFileId = win.payload?.fileId;
  const currentFileName = win.payload?.fileName ?? 'Untitled Note.txt';

  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveName, setSaveName] = useState(currentFileName.replace(/\.txt$/i, ''));
  const [saveFolder, setSaveFolder] = useState('documents');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const usbConnected = vm.connectedDevices.includes('usb-drive');
  const folders = vm.files.filter(
    (f) =>
      f.type === 'folder' &&
      f.id !== 'recycle-bin' &&
      (f.id !== 'usb' || usbConnected)
  );

  const handleQuickSave = () => {
    if (currentFileId) {
      const existing = vm.files.find((f) => f.id === currentFileId);
      const saved = saveTextFile(
        existing?.parentId || 'documents',
        currentFileName,
        content,
        currentFileId
      );
      setSavedNotice(`Saved "${saved.name}"!`);
      window.setTimeout(() => setSavedNotice(null), 2600);
    } else {
      setSaveName(currentFileName.replace(/\.txt$/i, ''));
      setSaveDialogOpen(true);
    }
  };

  const handleSaveAsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveTextFile(saveFolder, saveName || 'My Practice Note', content);
    updateWindowPayload(
      win.id,
      { fileId: saved.id, fileName: saved.name, content },
      `${saved.name} — Notepad`
    );
    setSaveDialogOpen(false);
    const folderName = folders.find((f) => f.id === saveFolder)?.name || 'Documents';
    setSavedNotice(`Saved "${saved.name}" inside ${folderName}!`);
    window.setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="flex flex-col h-full bg-surface text-ink">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-line bg-surface-subtle text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              updateWindowPayload(
                win.id,
                { fileId: undefined, fileName: 'Untitled Note.txt', content: '' },
                'Untitled Note.txt — Notepad'
              );
              setSavedNotice(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line bg-surface hover:bg-surface-subtle cursor-pointer"
          >
            <FilePlus className="w-3.5 h-3.5" />
            New
          </button>
          <button
            type="button"
            onClick={handleQuickSave}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line bg-surface hover:bg-surface-subtle cursor-pointer font-medium"
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setSaveName(currentFileName.replace(/\.txt$/i, ''));
              setSaveDialogOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent text-white hover:bg-accent-hover cursor-pointer font-medium"
          >
            Save As
          </button>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-accent-ink font-medium">
            <Check className="w-3.5 h-3.5" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* Inline Save As Modal */}
      {saveDialogOpen && (
        <form
          onSubmit={handleSaveAsSubmit}
          className="px-4 py-3 bg-accent-soft/75 border-b border-line text-xs space-y-2.5"
        >
          <p className="font-semibold text-accent-ink">Save your document to the practice computer</p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5">
              <span className="text-ink-muted">Folder:</span>
              <select
                value={saveFolder}
                onChange={(e) => setSaveFolder(e.target.value)}
                className="px-2 py-1 rounded border border-line bg-surface text-ink"
              >
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5 flex-1 min-w-[160px]">
              <span className="text-ink-muted">Name:</span>
              <input
                type="text"
                autoFocus
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="My Note"
                className="flex-1 px-2 py-1 rounded border border-line bg-surface text-ink"
              />
              <span className="text-ink-muted font-mono">.txt</span>
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                className="px-3 py-1 rounded bg-accent text-white font-medium hover:bg-accent-hover cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                className="px-2.5 py-1 rounded border border-line bg-surface cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Editor */}
      <textarea
        value={content}
        onChange={(e) => updateWindowPayload(win.id, { content: e.target.value })}
        placeholder="Start typing your practice note here..."
        className="flex-1 w-full p-4 bg-surface text-ink text-sm leading-relaxed resize-none focus:outline-none"
      />

      <div className="px-3 py-1 border-t border-line bg-surface-subtle text-[11px] text-ink-muted flex justify-between tabular-nums">
        <span>{currentFileName}</span>
        <span>{content.length} characters</span>
      </div>
    </div>
  );
};
