import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  FileAudio,
  FileImage,
  FileText,
  FileVideo,
  Folder,
  FolderInput,
  FolderPlus,
  HardDrive,
  Home,
  Image as ImageIcon,
  Monitor,
  Music,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  Usb,
  Video,
} from 'lucide-react';
import { VFSNode, WinWindowState } from '../../types';
import { useApp } from '../../context/AppContext';

interface FileExplorerAppProps {
  win: WinWindowState;
  highlightTarget?: string | null;
}

const SIDEBAR_LOCATIONS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'downloads', label: 'Downloads', icon: Download },
  { id: 'pictures', label: 'Pictures', icon: ImageIcon },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'videos', label: 'Videos', icon: Video },
  { id: 'this-pc', label: 'This PC', icon: HardDrive },
  { id: 'recycle-bin', label: 'Recycle Bin', icon: Trash2 },
];

export const FileExplorerApp: React.FC<FileExplorerAppProps> = ({ win, highlightTarget }) => {
  const {
    vm,
    settings,
    updateWindowPayload,
    createFolder,
    renameNode,
    moveNode,
    deleteNode,
    restoreNode,
    emptyRecycleBin,
    openApp,
  } = useApp();

  const currentFolderId = win.payload?.folderId || 'home';
  const [history, setHistory] = useState<string[]>([currentFolderId]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [newFolderMode, setNewFolderMode] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameMode, setRenameMode] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [moveMode, setMoveMode] = useState(false);
  const [moveTarget, setMoveTarget] = useState('documents');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const usbConnected = vm.connectedDevices.includes('usb-drive');

  const navigateFolder = (targetId: string) => {
    const nextHist = [...history.slice(0, historyIdx + 1), targetId];
    setHistory(nextHist);
    setHistoryIdx(nextHist.length - 1);
    setSelectedId(null);
    setRenameMode(false);
    setMoveMode(false);
    setNewFolderMode(false);
    setFilter('');
    setStatusMsg(null);
    updateWindowPayload(win.id, { folderId: targetId });
  };

  const goBack = () => {
    if (historyIdx <= 0) return;
    const prevId = history[historyIdx - 1];
    setHistoryIdx(historyIdx - 1);
    setSelectedId(null);
    updateWindowPayload(win.id, { folderId: prevId });
  };

  const goForward = () => {
    if (historyIdx >= history.length - 1) return;
    const nextId = history[historyIdx + 1];
    setHistoryIdx(historyIdx + 1);
    setSelectedId(null);
    updateWindowPayload(win.id, { folderId: nextId });
  };

  const currentFolderName = useMemo(() => {
    if (currentFolderId === 'home') return 'Home';
    if (currentFolderId === 'this-pc') return 'This PC';
    return vm.files.find((f) => f.id === currentFolderId)?.name || 'Folder';
  }, [currentFolderId, vm.files]);

  const visibleItems = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (currentFolderId === 'home') {
      const quick = vm.files.filter(
        (f) => f.parentId === 'documents' || f.parentId === 'downloads' || f.parentId === 'pictures'
      );
      return q ? vm.files.filter((f) => !f.system && f.name.toLowerCase().includes(q)) : quick.slice(0, 8);
    }
    if (currentFolderId === 'this-pc') {
      return [];
    }
    const items = vm.files.filter((f) => f.parentId === currentFolderId);
    return q ? items.filter((f) => f.name.toLowerCase().includes(q)) : items;
  }, [currentFolderId, filter, vm.files]);

  const selectedNode = vm.files.find((f) => f.id === selectedId) || null;

  const destinationFolders = useMemo(
    () =>
      vm.files.filter(
        (f) =>
          f.type === 'folder' &&
          f.id !== 'recycle-bin' &&
          (f.id !== 'usb' || usbConnected) &&
          f.id !== selectedId
      ),
    [vm.files, usbConnected, selectedId]
  );

  const openNode = (node: VFSNode) => {
    if (node.type === 'folder') {
      navigateFolder(node.id);
      return;
    }
    if (node.type === 'image') {
      openApp('photos', { photoId: node.id }, `Photos — ${node.name}`);
      return;
    }
    if (node.type === 'text' || node.type === 'pdf') {
      openApp(
        'notepad',
        { fileId: node.id, fileName: node.name, content: node.content || '' },
        `${node.name} — Notepad`
      );
      return;
    }
    setStatusMsg(`"${node.name}" is a sample media file inside your safe practice laptop.`);
  };

  const renderIcon = (node: VFSNode) => {
    switch (node.type) {
      case 'folder':
        return <Folder className="w-5 h-5 text-amber-500 fill-amber-400/35 shrink-0" />;
      case 'image':
        return <FileImage className="w-5 h-5 text-accent shrink-0" />;
      case 'audio':
        return <FileAudio className="w-5 h-5 text-violet-500 shrink-0" />;
      case 'video':
        return <FileVideo className="w-5 h-5 text-sky-500 shrink-0" />;
      default:
        return <FileText className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />;
    }
  };

  const isHighlighted = (target: string) =>
    settings.guidedHighlights && highlightTarget === target;

  return (
    <div className="flex flex-col h-full bg-surface text-ink text-xs select-none">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 border-b border-line bg-surface-subtle">
        <button
          type="button"
          onClick={goBack}
          disabled={historyIdx <= 0}
          className="p-1.5 rounded hover:bg-surface disabled:opacity-35 cursor-pointer disabled:cursor-default"
          aria-label="Go back"
          title="Back"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={historyIdx >= history.length - 1}
          className="p-1.5 rounded hover:bg-surface disabled:opacity-35 cursor-pointer disabled:cursor-default"
          aria-label="Go forward"
          title="Forward"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        {/* Address breadcrumb */}
        <div className="flex-1 min-w-[120px] px-2.5 py-1 rounded border border-line bg-surface font-medium truncate">
          {currentFolderName}
        </div>

        {/* Search inside folder */}
        <div className="relative w-36 sm:w-44">
          <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter files..."
            className="w-full pl-7 pr-2 py-1 rounded border border-line bg-surface text-xs focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-1.5 border-b border-line bg-surface">
        {currentFolderId !== 'recycle-bin' && currentFolderId !== 'this-pc' && (
          <button
            type="button"
            onClick={() => {
              setNewFolderMode(true);
              setNewFolderName('');
              setRenameMode(false);
              setMoveMode(false);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border font-medium cursor-pointer transition-colors ${
              isHighlighted('fe-new-folder')
                ? 'bg-accent text-white border-accent lc-target-ring'
                : 'border-line hover:bg-surface-subtle'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            + New Folder
          </button>
        )}

        {selectedNode && !selectedNode.system && currentFolderId !== 'recycle-bin' && (
          <>
            <button
              type="button"
              onClick={() => openNode(selectedNode)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line hover:bg-surface-subtle font-medium cursor-pointer"
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => {
                setRenameMode(true);
                setRenameText(selectedNode.name);
                setMoveMode(false);
                setNewFolderMode(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line hover:bg-surface-subtle cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Rename
            </button>
            <button
              type="button"
              onClick={() => {
                setMoveMode(true);
                setRenameMode(false);
                setNewFolderMode(false);
                setMoveTarget(destinationFolders[0]?.id || 'documents');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line hover:bg-surface-subtle cursor-pointer"
            >
              <FolderInput className="w-3.5 h-3.5" />
              Move
            </button>
            <button
              type="button"
              onClick={() => {
                const name = selectedNode.name;
                deleteNode(selectedNode.id);
                setSelectedId(null);
                setStatusMsg(`Moved "${name}" to the Recycle Bin. You can restore it anytime!`);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </>
        )}

        {currentFolderId === 'recycle-bin' && (
          <>
            {selectedNode && (
              <button
                type="button"
                onClick={() => {
                  restoreNode(selectedNode.id);
                  setStatusMsg(`Restored "${selectedNode.name}" back to its folder!`);
                  setSelectedId(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent text-white font-medium hover:bg-accent-hover cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Selected
              </button>
            )}
            {visibleItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  emptyRecycleBin();
                  setStatusMsg('Recycle Bin emptied (practice files only).');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line hover:bg-surface-subtle cursor-pointer"
              >
                Empty Recycle Bin
              </button>
            )}
          </>
        )}

        {!selectedNode && currentFolderId !== 'recycle-bin' && currentFolderId !== 'this-pc' && (
          <span className="text-[11px] text-ink-muted ml-1">
            Click an item to select · Double-click to open
          </span>
        )}
      </div>

      {/* Inline Dialog Bars */}
      {newFolderMode && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const created = createFolder(currentFolderId, newFolderName || 'New Folder');
            setNewFolderMode(false);
            setNewFolderName('');
            setStatusMsg(`Created folder "${created.name}"!`);
          }}
          className="flex flex-wrap items-center gap-2 px-3 py-2 bg-accent-soft/70 border-b border-line"
        >
          <span className="font-medium text-accent-ink">New folder name:</span>
          <input
            type="text"
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="e.g. Travel Plans"
            className="px-2 py-1 rounded border border-line bg-surface text-ink text-xs"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded bg-accent text-white font-medium hover:bg-accent-hover cursor-pointer"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => setNewFolderMode(false)}
            className="px-2 py-1 rounded border border-line bg-surface cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      {renameMode && selectedNode && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            renameNode(selectedNode.id, renameText);
            setRenameMode(false);
            setStatusMsg(`Renamed to "${renameText.trim()}".`);
          }}
          className="flex flex-wrap items-center gap-2 px-3 py-2 bg-accent-soft/70 border-b border-line"
        >
          <span className="font-medium text-accent-ink">Rename to:</span>
          <input
            type="text"
            autoFocus
            value={renameText}
            onChange={(e) => setRenameText(e.target.value)}
            className="px-2 py-1 rounded border border-line bg-surface text-ink text-xs"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded bg-accent text-white font-medium hover:bg-accent-hover cursor-pointer"
          >
            Save Name
          </button>
          <button
            type="button"
            onClick={() => setRenameMode(false)}
            className="px-2 py-1 rounded border border-line bg-surface cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      {moveMode && selectedNode && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-accent-soft/70 border-b border-line">
          <span className="font-medium text-accent-ink">Move "{selectedNode.name}" to:</span>
          <select
            value={moveTarget}
            onChange={(e) => setMoveTarget(e.target.value)}
            className="px-2 py-1 rounded border border-line bg-surface text-ink text-xs"
          >
            {destinationFolders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const destName = destinationFolders.find((f) => f.id === moveTarget)?.name || 'folder';
              moveNode(selectedNode.id, moveTarget);
              setMoveMode(false);
              setSelectedId(null);
              setStatusMsg(`Moved to "${destName}".`);
            }}
            className="px-2.5 py-1 rounded bg-accent text-white font-medium hover:bg-accent-hover cursor-pointer"
          >
            Move Here
          </button>
          <button
            type="button"
            onClick={() => setMoveMode(false)}
            className="px-2 py-1 rounded border border-line bg-surface cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="px-3 py-1.5 bg-surface-subtle border-b border-line text-accent-ink font-medium flex items-center justify-between">
          <span>{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-ink-muted hover:text-ink cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Split Pane */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Navigation */}
        <nav className="w-36 sm:w-44 shrink-0 border-r border-line bg-surface-subtle/60 p-1.5 overflow-y-auto space-y-0.5">
          {SIDEBAR_LOCATIONS.map((loc) => {
            const Icon = loc.icon;
            const active = currentFolderId === loc.id;
            const hl = isHighlighted(`fe-nav-${loc.id}`);
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => navigateFolder(loc.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
                  hl
                    ? 'bg-accent text-white font-semibold lc-target-ring'
                    : active
                    ? 'bg-accent-soft text-accent-ink font-semibold'
                    : 'text-ink hover:bg-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{loc.label}</span>
              </button>
            );
          })}

          {usbConnected && (
            <button
              type="button"
              onClick={() => navigateFolder('usb')}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors cursor-pointer mt-1 border-t border-line pt-2 ${
                currentFolderId === 'usb'
                  ? 'bg-accent-soft text-accent-ink font-semibold'
                  : 'text-ink hover:bg-surface'
              }`}
            >
              <Usb className="w-3.5 h-3.5 shrink-0 text-accent" />
              <span className="truncate">USB Drive (E:)</span>
            </button>
          )}
        </nav>

        {/* Main Content */}
        <div className="flex-1 p-3 overflow-y-auto">
          {currentFolderId === 'this-pc' ? (
            <div className="space-y-4">
              <p className="text-[11px] font-semibold text-ink-muted">Devices and Drives (Simulated)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onDoubleClick={() => navigateFolder('documents')}
                  onClick={() => navigateFolder('documents')}
                  className="flex items-center gap-3 p-3 rounded-lg border border-line hover:border-accent text-left cursor-pointer"
                >
                  <HardDrive className="w-7 h-7 text-ink-muted shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-ink">Local Disk (C:)</p>
                    <div className="w-full h-1.5 bg-surface-subtle rounded-full mt-1 overflow-hidden">
                      <div className="w-2/5 h-full bg-accent rounded-full" />
                    </div>
                    <p className="text-[10px] text-ink-muted mt-1 tabular-nums">148 GB free of 256 GB</p>
                  </div>
                </button>
                {usbConnected ? (
                  <button
                    type="button"
                    onClick={() => navigateFolder('usb')}
                    className="flex items-center gap-3 p-3 rounded-lg border border-accent bg-accent-soft/40 text-left cursor-pointer"
                  >
                    <Usb className="w-7 h-7 text-accent shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink">USB Drive (E:)</p>
                      <div className="w-full h-1.5 bg-surface rounded-full mt-1 overflow-hidden">
                        <div className="w-1/4 h-full bg-accent rounded-full" />
                      </div>
                      <p className="text-[10px] text-ink-muted mt-1 tabular-nums">24 GB free of 32 GB</p>
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-line text-ink-muted">
                    <Usb className="w-6 h-6 opacity-50 shrink-0" />
                    <p className="text-[11px]">
                      No USB drive plugged in. Try connecting one in Connecting Devices!
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {currentFolderId === 'home' && (
                <div className="mb-4">
                  <p className="text-[11px] font-semibold text-ink-muted mb-2">Quick Access Folders</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'desktop', label: 'Desktop' },
                      { id: 'documents', label: 'Documents' },
                      { id: 'downloads', label: 'Downloads' },
                      { id: 'pictures', label: 'Pictures' },
                    ].map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => navigateFolder(q.id)}
                        className="flex items-center gap-2 p-2 rounded-lg border border-line hover:border-accent hover:bg-surface-subtle text-left cursor-pointer"
                      >
                        <Folder className="w-4 h-4 text-amber-500 fill-amber-400/35 shrink-0" />
                        <span className="font-medium truncate">{q.label}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] font-semibold text-ink-muted mt-4 mb-2">Recent Sample Files</p>
                </div>
              )}

              {visibleItems.length === 0 ? (
                <div className="py-10 text-center text-ink-muted">
                  <Folder className="w-8 h-8 mx-auto mb-2 opacity-35" />
                  <p className="font-medium">This folder is empty</p>
                  <p className="text-[11px] mt-0.5">
                    {currentFolderId === 'recycle-bin'
                      ? 'Deleted practice files will appear here.'
                      : 'Use "+ New Folder" above or save a file from Notepad.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-line/60">
                  {visibleItems.map((node) => {
                    const isSel = selectedId === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedId(node.id)}
                        onDoubleClick={() => openNode(node)}
                        className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-md text-left transition-colors cursor-pointer ${
                          isSel ? 'bg-accent-soft text-accent-ink' : 'hover:bg-surface-subtle'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {node.type === 'image' && node.imageSrc ? (
                            <img
                              src={node.imageSrc}
                              alt={node.name}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded object-cover border border-line shrink-0"
                            />
                          ) : (
                            renderIcon(node)
                          )}
                          <span className="font-medium truncate">{node.name}</span>
                        </div>
                        <div className="flex items-center gap-4 text-[11px] text-ink-muted shrink-0 tabular-nums">
                          <span className="hidden sm:inline">{node.modified}</span>
                          <span className="w-14 text-right">{node.size}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Footer status count */}
      <div className="px-3 py-1 border-t border-line bg-surface-subtle text-[11px] text-ink-muted flex justify-between tabular-nums">
        <span>{visibleItems.length} item{visibleItems.length === 1 ? '' : 's'}</span>
        <span>Practice File System</span>
      </div>
    </div>
  );
};
