import { SavedDrawingProject } from '../types/drawmagic';

const DB_NAME = 'drawmagic_local_v1';
const DB_VERSION = 1;
const DRAWINGS_STORE = 'drawings';
const RECENT_TEMPLATES_STORE = 'recentTemplates';

export interface RecentTemplateEntry {
  id: string;
  title: string;
  kind: 'drawing' | 'colouring';
  category: string;
  usedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DRAWINGS_STORE)) {
        const store = db.createObjectStore(DRAWINGS_STORE, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
        store.createIndex('kind', 'kind', { unique: false });
      }
      if (!db.objectStoreNames.contains(RECENT_TEMPLATES_STORE)) {
        const tplStore = db.createObjectStore(RECENT_TEMPLATES_STORE, { keyPath: 'id' });
        tplStore.createIndex('usedAt', 'usedAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

export async function listDrawings(): Promise<SavedDrawingProject[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAWINGS_STORE, 'readonly');
    const store = tx.objectStore(DRAWINGS_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as SavedDrawingProject[]) || [];
      items.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error || new Error('Failed to list drawings'));
  });
}

export async function getDrawing(id: string): Promise<SavedDrawingProject | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAWINGS_STORE, 'readonly');
    const store = tx.objectStore(DRAWINGS_STORE);
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as SavedDrawingProject) || null);
    req.onerror = () => reject(req.error || new Error('Failed to load drawing'));
  });
}

export async function saveDrawing(project: SavedDrawingProject): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAWINGS_STORE, 'readwrite');
    const store = tx.objectStore(DRAWINGS_STORE);
    const req = store.put(project);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save drawing'));
  });
}

export async function deleteDrawing(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAWINGS_STORE, 'readwrite');
    const store = tx.objectStore(DRAWINGS_STORE);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete drawing'));
  });
}

export async function renameDrawing(id: string, title: string): Promise<SavedDrawingProject | null> {
  const existing = await getDrawing(id);
  if (!existing) return null;
  const updated: SavedDrawingProject = {
    ...existing,
    title: title.trim().slice(0, 100) || existing.title,
    updatedAt: Date.now(),
  };
  await saveDrawing(updated);
  return updated;
}

export async function duplicateDrawing(id: string): Promise<SavedDrawingProject | null> {
  const existing = await getDrawing(id);
  if (!existing) return null;
  const now = Date.now();
  const copy: SavedDrawingProject = {
    ...existing,
    id: `dm_${now}_${Math.random().toString(36).slice(2, 7)}`,
    title: `${existing.title} (Copy)`.slice(0, 100),
    createdAt: now,
    updatedAt: now,
  };
  await saveDrawing(copy);
  return copy;
}

export async function recordRecentTemplate(entry: Omit<RecentTemplateEntry, 'usedAt'>): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(RECENT_TEMPLATES_STORE, 'readwrite');
    const store = tx.objectStore(RECENT_TEMPLATES_STORE);
    const req = store.put({ ...entry, usedAt: Date.now() });
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to record template usage'));
  });
}

export async function listRecentTemplates(): Promise<RecentTemplateEntry[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(RECENT_TEMPLATES_STORE, 'readonly');
    const store = tx.objectStore(RECENT_TEMPLATES_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as RecentTemplateEntry[]) || [];
      items.sort((a, b) => b.usedAt - a.usedAt);
      resolve(items.slice(0, 12));
    };
    req.onerror = () => reject(req.error || new Error('Failed to read recent templates'));
  });
}

export async function exportDrawingsBackup(): Promise<void> {
  const drawings = await listDrawings();
  const payload = {
    app: 'DrawMagic',
    version: 1,
    exportedAt: new Date().toISOString(),
    drawings,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `drawmagic-backup-${new Date().toISOString().slice(0, 10)}.drawmagic.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importDrawingsBackup(file: File): Promise<number> {
  const text = await file.text();
  const parsed = JSON.parse(text) as { app?: string; drawings?: unknown[] };
  if (!parsed || parsed.app !== 'DrawMagic' || !Array.isArray(parsed.drawings)) {
    throw new Error('Invalid DrawMagic backup file.');
  }
  let importedCount = 0;
  for (const raw of parsed.drawings) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Partial<SavedDrawingProject>;
    if (
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.width === 'number' &&
      typeof item.height === 'number' &&
      Array.isArray(item.layers)
    ) {
      await saveDrawing({
        id: item.id,
        title: item.title.slice(0, 100),
        kind: item.kind === 'colouring' ? 'colouring' : 'drawing',
        width: Math.min(4096, Math.max(128, item.width)),
        height: Math.min(4096, Math.max(128, item.height)),
        backgroundMode:
          item.backgroundMode === 'transparent' || item.backgroundMode === 'color'
            ? item.backgroundMode
            : 'white',
        backgroundColor: typeof item.backgroundColor === 'string' ? item.backgroundColor : '#ffffff',
        layers: item.layers,
        overlaySvg: typeof item.overlaySvg === 'string' ? item.overlaySvg : undefined,
        thumbnailDataUrl: typeof item.thumbnailDataUrl === 'string' ? item.thumbnailDataUrl : '',
        templateId: typeof item.templateId === 'string' ? item.templateId : undefined,
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        updatedAt: Date.now(),
      });
      importedCount++;
    }
  }
  return importedCount;
}
