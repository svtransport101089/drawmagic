import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Brush,
  Download,
  Eraser,
  PaintBucket,
  Printer,
  Redo2,
  RotateCcw,
  Save,
  Search,
  Undo2,
} from 'lucide-react';
import { BUNDLED_COLOURING_PAGES, KIDS_COLOURING_CATEGORIES } from '../data/catalog';
import { useRouter } from '../context/RouterContext';
import {
  createThumbnailDataUrl,
  floodFillCanvas,
  loadImageElement,
  renderCompositeCanvas,
} from '../lib/canvasEngine';
import { exportCanvasAsPng, printDataUrl, svgMarkupToDataUrl } from '../lib/exportUtils';
import { getDrawing, recordRecentTemplate, saveDrawing } from '../lib/indexedDb';
import { CatalogTemplate, SavedDrawingProject } from '../types/drawmagic';

const KID_PALETTE = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#eab308',
  '#84cc16',
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#f43f5e',
  '#a16207',
  '#78350f',
  '#334155',
];

const KID_BRUSH_SIZES = [
  { label: 'Small', size: 10 },
  { label: 'Medium', size: 22 },
  { label: 'Large', size: 38 },
];

export function KidsColouringPage() {
  const { search } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activePage, setActivePage] = useState<CatalogTemplate>(BUNDLED_COLOURING_PAGES[0]);
  const [drawingId, setDrawingId] = useState<string | null>(null);

  const [tool, setTool] = useState<'fill' | 'brush' | 'eraser'>('fill');
  const [color, setColor] = useState('#ef4444');
  const [brushSize, setBrushSize] = useState(22);
  const [statusMessage, setStatusMessage] = useState('');

  const fillCanvasRef = useRef<HTMLCanvasElement>(null);
  const outlineCanvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<string[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const pushSnapshot = useCallback(() => {
    const c = fillCanvasRef.current;
    if (!c) return;
    const dataUrl = c.toDataURL('image/png');
    const next = historyRef.current.slice(0, historyIdxRef.current + 1);
    next.push(dataUrl);
    if (next.length > 25) next.shift();
    historyRef.current = next;
    historyIdxRef.current = next.length - 1;
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(false);
  }, []);

  const loadPageOntoCanvases = useCallback(
    async (page: CatalogTemplate, restoredFillUrl?: string) => {
      const fillCanvas = fillCanvasRef.current;
      const outlineCanvas = outlineCanvasRef.current;
      if (!fillCanvas || !outlineCanvas) return;

      const fillCtx = fillCanvas.getContext('2d');
      const outlineCtx = outlineCanvas.getContext('2d');
      if (!fillCtx || !outlineCtx) return;

      fillCtx.fillStyle = '#ffffff';
      fillCtx.fillRect(0, 0, page.width, page.height);
      if (restoredFillUrl) {
        try {
          const img = await loadImageElement(restoredFillUrl);
          fillCtx.drawImage(img, 0, 0, page.width, page.height);
        } catch {
          // ignore
        }
      }

      outlineCtx.clearRect(0, 0, page.width, page.height);
      if (page.svgMarkup) {
        const img = await loadImageElement(svgMarkupToDataUrl(page.svgMarkup));
        outlineCtx.drawImage(img, 0, 0, page.width, page.height);
      }

      historyRef.current = [];
      historyIdxRef.current = -1;
      pushSnapshot();
    },
    [pushSnapshot],
  );

  // Sync URL ?page=... or ?drawingId=...
  useEffect(() => {
    const params = new URLSearchParams(search);
    const savedId = params.get('drawingId');
    const pageParam = params.get('page');

    const init = async () => {
      if (savedId) {
        const saved = await getDrawing(savedId);
        if (saved) {
          setDrawingId(saved.id);
          const matchedTpl =
            BUNDLED_COLOURING_PAGES.find((p) => p.id === saved.templateId) ||
            ({
              id: saved.templateId || saved.id,
              title: saved.title,
              category: 'Animals',
              kind: 'colouring',
              description: 'Saved kids colouring page',
              width: saved.width,
              height: saved.height,
              svgMarkup: saved.overlaySvg,
              accentColor: '#4f46e5',
            } as CatalogTemplate);
          setActivePage(matchedTpl);
          await loadPageOntoCanvases(matchedTpl, saved.layers[0]?.dataUrl);
          return;
        }
      }

      const chosen =
        (pageParam && BUNDLED_COLOURING_PAGES.find((p) => p.id === pageParam)) ||
        BUNDLED_COLOURING_PAGES[0];
      setActivePage(chosen);
      setDrawingId(null);
      await loadPageOntoCanvases(chosen);
    };

    void init();
  }, [loadPageOntoCanvases, search]);

  const handleSelectPage = async (page: CatalogTemplate) => {
    setActivePage(page);
    setDrawingId(null);
    void recordRecentTemplate({
      id: page.id,
      title: page.title,
      kind: 'colouring',
      category: page.category,
    });
    await loadPageOntoCanvases(page);
  };

  const applySnapshot = async (dataUrl: string) => {
    const fillCanvas = fillCanvasRef.current;
    const ctx = fillCanvas?.getContext('2d');
    if (!fillCanvas || !ctx) return;
    const img = await loadImageElement(dataUrl);
    ctx.clearRect(0, 0, fillCanvas.width, fillCanvas.height);
    ctx.drawImage(img, 0, 0);
  };

  const handleUndo = async () => {
    if (historyIdxRef.current <= 0) return;
    historyIdxRef.current -= 1;
    await applySnapshot(historyRef.current[historyIdxRef.current]);
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(true);
  };

  const handleRedo = async () => {
    if (historyIdxRef.current >= historyRef.current.length - 1) return;
    historyIdxRef.current += 1;
    await applySnapshot(historyRef.current[historyIdxRef.current]);
    setCanUndo(true);
    setCanRedo(historyIdxRef.current < historyRef.current.length - 1);
  };

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * activePage.width) / rect.width,
      y: ((e.clientY - rect.top) * activePage.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const fillCanvas = fillCanvasRef.current;
    const outlineCanvas = outlineCanvasRef.current;
    if (!fillCanvas) return;

    const pt = getPoint(e);
    if (tool === 'fill') {
      const filled = floodFillCanvas(fillCanvas, pt.x, pt.y, color, 1, outlineCanvas);
      if (filled) pushSnapshot();
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    const ctx = fillCanvas.getContext('2d');
    if (ctx) {
      drawKidStroke(ctx, pt, pt, tool === 'eraser' ? '#ffffff' : color, brushSize);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === 'fill') return;
    const fillCanvas = fillCanvasRef.current;
    const ctx = fillCanvas?.getContext('2d');
    if (!ctx) return;

    const pt = getPoint(e);
    const prev = lastPointRef.current || pt;
    drawKidStroke(ctx, prev, pt, tool === 'eraser' ? '#ffffff' : color, brushSize);
    lastPointRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    lastPointRef.current = null;
    pushSnapshot();
  };

  const getComposite = () => {
    const fillCanvas = fillCanvasRef.current;
    const outlineCanvas = outlineCanvasRef.current;
    if (!fillCanvas) return null;
    return renderCompositeCanvas(
      activePage.width,
      activePage.height,
      'white',
      '#ffffff',
      [{ visible: true, canvas: fillCanvas }],
      outlineCanvas,
    );
  };

  const handleSaveLocally = async () => {
    const fillCanvas = fillCanvasRef.current;
    const composite = getComposite();
    if (!fillCanvas || !composite) return;

    const id = drawingId || `kc_${activePage.id}_${Date.now()}`;
    const existing = drawingId ? await getDrawing(drawingId) : null;
    const now = Date.now();
    const record: SavedDrawingProject = {
      id,
      title: `${activePage.title} (Coloured)`,
      kind: 'colouring',
      width: activePage.width,
      height: activePage.height,
      backgroundMode: 'white',
      backgroundColor: '#ffffff',
      layers: [
        {
          id: 'colour_layer',
          name: 'Colours',
          visible: true,
          dataUrl: fillCanvas.toDataURL('image/png'),
        },
      ],
      overlaySvg: activePage.svgMarkup,
      thumbnailDataUrl: createThumbnailDataUrl(composite),
      templateId: activePage.id,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    await saveDrawing(record);
    setDrawingId(id);
    setStatusMessage('Colouring progress saved in this browser');
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleDownload = () => {
    const composite = getComposite();
    if (composite) exportCanvasAsPng(composite, activePage.title);
  };

  const handlePrint = () => {
    const composite = getComposite();
    if (composite) printDataUrl(composite.toDataURL('image/png'), activePage.title);
  };

  const filteredPages = BUNDLED_COLOURING_PAGES.filter((page) => {
    const catOk = selectedCategory === 'All' || page.category === selectedCategory;
    const qOk =
      !searchTerm.trim() ||
      page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      page.category.toLowerCase().includes(searchTerm.toLowerCase());
    return catOk && qOk;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            Kids Colouring Studio
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {activePage.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {activePage.category} · Tap inside any shape with Fill or paint freely with Brush
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {statusMessage ? (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mr-2">
              {statusMessage}
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => void handleSaveLocally()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Progress</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Main Colouring Canvas + Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kid-friendly Controls */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              1. Pick a Tool
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'fill' as const, label: 'Click Fill', icon: PaintBucket },
                { id: 'brush' as const, label: 'Brush', icon: Brush },
                { id: 'eraser' as const, label: 'Eraser', icon: Eraser },
              ].map((item) => {
                const Icon = item.icon;
                const active = tool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTool(item.id)}
                    className={`py-3 px-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              2. Pick a Colour
            </h2>
            <div className="grid grid-cols-4 gap-2.5">
              {KID_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    if (tool === 'eraser') setTool('fill');
                  }}
                  aria-label={`Colour ${c}`}
                  className={`h-11 rounded-xl border-2 transition-transform cursor-pointer ${
                    color === c
                      ? 'border-slate-900 dark:border-white scale-105'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label="Custom colour picker"
                className="w-11 h-11 rounded-xl border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
              />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Custom shade ({color.toUpperCase()})
              </span>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              3. Brush Size
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {KID_BRUSH_SIZES.map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setBrushSize(b.size)}
                  className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    brushSize === b.size
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={!canUndo}
              onClick={() => void handleUndo()}
              className="py-2.5 px-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={() => void handleRedo()}
              className="py-2.5 px-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
              <span>Redo</span>
            </button>
            <button
              type="button"
              onClick={() => void loadPageOntoCanvases(activePage)}
              className="py-2.5 px-2 rounded-xl border border-red-200 dark:border-red-900 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Dual-Canvas Colouring Sheet */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 sm:p-5">
          <div className="relative w-full aspect-[9/7] bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm">
            <canvas
              ref={fillCanvasRef}
              width={activePage.width}
              height={activePage.height}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="absolute inset-0 w-full h-full touch-none select-none cursor-crosshair"
            />
            <canvas
              ref={outlineCanvasRef}
              width={activePage.width}
              height={activePage.height}
              className="pointer-events-none absolute inset-0 w-full h-full"
            />
          </div>
        </div>
      </div>

      {/* Category Browser across all 13 categories */}
      <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Choose a Colouring Page ({filteredPages.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search animals, letters, numbers..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {['All', ...KIDS_COLOURING_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredPages.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No colouring pages match your current filter. Try selecting &ldquo;All&rdquo;.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {filteredPages.map((page) => {
              const selected = activePage.id === page.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => void handleSelectPage(page)}
                  className={`text-left rounded-2xl border p-3 transition-colors cursor-pointer ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400'
                  }`}
                >
                  <div className="aspect-[9/7] bg-white rounded-xl border border-slate-100 overflow-hidden p-2">
                    {page.svgMarkup ? (
                      <img
                        src={svgMarkupToDataUrl(page.svgMarkup)}
                        alt={page.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : null}
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-slate-900 dark:text-white truncate">
                    {page.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {page.category}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function drawKidStroke(
  ctx: CanvasRenderingContext2D,
  from: { x: number; y: number },
  to: { x: number; y: number },
  color: string,
  size: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.restore();
}
