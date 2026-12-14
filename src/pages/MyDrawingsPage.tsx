import React, { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  FolderUp,
  Grid,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { loadImageElement } from '../lib/canvasEngine';
import { exportCanvasAsPng } from '../lib/exportUtils';
import {
  deleteDrawing,
  duplicateDrawing,
  exportDrawingsBackup,
  importDrawingsBackup,
  listDrawings,
  renameDrawing,
} from '../lib/indexedDb';
import { SavedDrawingProject } from '../types/drawmagic';

export function MyDrawingsPage() {
  const { navigate } = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [drawings, setDrawings] = useState<SavedDrawingProject[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [notice, setNotice] = useState('');

  const reload = async () => {
    const items = await listDrawings();
    setDrawings(items);
  };

  useEffect(() => {
    void reload();
  }, []);

  const filtered = drawings
    .filter((d) => !searchTerm.trim() || d.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'oldest') return a.updatedAt - b.updatedAt;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return b.updatedAt - a.updatedAt;
    });

  const handleRenameSave = async (id: string) => {
    await renameDrawing(id, renameDraft);
    setRenamingId(null);
    await reload();
  };

  const handleDuplicate = async (id: string) => {
    await duplicateDrawing(id);
    await reload();
    setNotice('Drawing duplicated.');
    setTimeout(() => setNotice(''), 2500);
  };

  const handleDelete = async (id: string) => {
    await deleteDrawing(id);
    await reload();
  };

  const handleDownload = async (d: SavedDrawingProject) => {
    const canvas = document.createElement('canvas');
    canvas.width = d.width;
    canvas.height = d.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (d.backgroundMode !== 'transparent') {
      ctx.fillStyle = d.backgroundMode === 'color' ? d.backgroundColor : '#ffffff';
      ctx.fillRect(0, 0, d.width, d.height);
    }
    for (const l of d.layers) {
      if (l.visible && l.dataUrl) {
        const img = await loadImageElement(l.dataUrl);
        ctx.drawImage(img, 0, 0, d.width, d.height);
      }
    }
    exportCanvasAsPng(canvas, d.title);
  };

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await importDrawingsBackup(file);
      await reload();
      setNotice(`Restored ${count} drawing(s) from backup.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to import backup file.');
    }
    e.target.value = '';
    setTimeout(() => setNotice(''), 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            Local Browser Library (IndexedDB)
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My Drawings ({drawings.length})
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Stored locally in this browser. Export a backup file to transfer projects across devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void exportDrawingsBackup()}
            disabled={drawings.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FolderUp className="w-3.5 h-3.5" />
            <span>Restore Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.drawmagic.json,application/json"
            onChange={(e) => void handleBackupImport(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Drawing</span>
          </button>
        </div>
      </div>

      {notice ? (
        <div className="p-3 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 text-xs font-medium text-indigo-800 dark:text-indigo-200">
          {notice}
        </div>
      ) : null}

      {/* Filter & View Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved drawings..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'title')}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title (A–Z)</option>
          </select>

          <div className="flex border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <p className="text-sm text-slate-500">
            {drawings.length === 0
              ? 'You have not saved any drawings yet. Create your first artwork in the studio!'
              : 'No drawings matched your search.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className="mt-4 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg cursor-pointer"
          >
            Open Drawing Studio
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800">
                {d.thumbnailDataUrl ? (
                  <img
                    src={d.thumbnailDataUrl}
                    alt={d.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : null}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  {renamingId === d.id ? (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleRenameSave(d.id);
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        className="flex-1 px-2 py-1 text-sm rounded border border-indigo-500 bg-white dark:bg-slate-950"
                      />
                      <button
                        type="button"
                        onClick={() => void handleRenameSave(d.id)}
                        className="px-2.5 py-1 text-xs font-semibold bg-indigo-600 text-white rounded cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {d.title}
                    </h2>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    {d.kind === 'colouring' ? 'Kids Colouring' : 'Studio'} · {d.width}×{d.height} ·{' '}
                    {new Date(d.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        d.kind === 'colouring'
                          ? `/kids-colouring?drawingId=${d.id}`
                          : `/studio?drawingId=${d.id}`,
                      )
                    }
                    className="flex-1 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer"
                  >
                    Open in Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(d.id);
                      setRenameDraft(d.title);
                    }}
                    title="Rename"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDuplicate(d.id)}
                    title="Duplicate"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownload(d)}
                    title="Download PNG"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(d.id)}
                    title="Delete"
                    className="p-2 rounded-lg border border-red-200 dark:border-red-900 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {filtered.map((d) => (
            <div key={d.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-12 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0">
                  {d.thumbnailDataUrl ? (
                    <img
                      src={d.thumbnailDataUrl}
                      alt={d.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{d.title}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {d.width}×{d.height} · Updated {new Date(d.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      d.kind === 'colouring'
                        ? `/kids-colouring?drawingId=${d.id}`
                        : `/studio?drawingId=${d.id}`,
                    )
                  }
                  className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg cursor-pointer"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownload(d)}
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  PNG
                </button>
                <button
                  type="button"
                  onClick={() => void handleDuplicate(d.id)}
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(d.id)}
                  className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 dark:border-red-900 rounded-lg cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
