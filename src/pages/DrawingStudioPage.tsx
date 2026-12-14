import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Brush,
  Circle,
  Copy,
  Download,
  Eraser,
  Eye,
  EyeOff,
  FilePlus2,
  FolderOpen,
  Grid3x3,
  Highlighter,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  PaintBucket,
  Pencil,
  Pipette,
  Plus,
  Printer,
  Redo2,
  Save,
  Square,
  Trash2,
  Triangle,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
  ArrowUp,
  ArrowDown,
  Moon,
  Sun,
} from 'lucide-react';
import { BUNDLED_TEMPLATES } from '../data/catalog';
import { useRouter } from '../context/RouterContext';
import { useTheme } from '../context/ThemeContext';
import {
  ShapeToolType,
  createThumbnailDataUrl,
  drawShapeOnContext,
  floodFillCanvas,
  loadImageElement,
  renderCompositeCanvas,
  rgbaToHex,
} from '../lib/canvasEngine';
import {
  exportCanvasAsJpeg,
  exportCanvasAsPdf,
  exportCanvasAsPng,
  printDataUrl,
  svgMarkupToDataUrl,
} from '../lib/exportUtils';
import {
  duplicateDrawing,
  getDrawing,
  listDrawings,
  recordRecentTemplate,
  saveDrawing,
} from '../lib/indexedDb';
import { CanvasBackgroundMode, LayerSnapshot, SavedDrawingProject } from '../types/drawmagic';

type DrawingTool =
  | 'pencil'
  | 'brush'
  | 'marker'
  | 'eraser'
  | 'fill'
  | 'eyedropper'
  | 'text'
  | ShapeToolType;

interface StudioLayer {
  id: string;
  name: string;
  visible: boolean;
  canvas: HTMLCanvasElement;
}

interface HistorySnapshot {
  layers: LayerSnapshot[];
  activeLayerId: string;
}

const SWATCHES = [
  '#0f172a',
  '#475569',
  '#ffffff',
  '#dc2626',
  '#ea580c',
  '#eab308',
  '#16a34a',
  '#0284c7',
  '#4f46e5',
  '#9333ea',
  '#db2777',
  '#78350f',
];

const CANVAS_PRESETS = [
  { label: 'HD Studio (1200 × 800)', width: 1200, height: 800 },
  { label: 'Square Post (1080 × 1080)', width: 1080, height: 1080 },
  { label: 'A4 Print Portrait (1240 × 1754)', width: 1240, height: 1754 },
  { label: 'A4 Print Landscape (1754 × 1240)', width: 1754, height: 1240 },
];

function makeOffscreenCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function DrawingStudioPage() {
  const { search, navigate } = useRouter();
  const { theme, toggleTheme } = useTheme();
  const studioWrapperRef = useRef<HTMLDivElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);

  const [projectId, setProjectId] = useState<string>(
    () => `dm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  );
  const [title, setTitle] = useState('Untitled Artwork');
  const [canvasWidth, setCanvasWidth] = useState(1200);
  const [canvasHeight, setCanvasHeight] = useState(800);
  const [backgroundMode, setBackgroundMode] = useState<CanvasBackgroundMode>('white');
  const [backgroundColor, setBackgroundColor] = useState('#f8fafc');

  const [tool, setTool] = useState<DrawingTool>('brush');
  const [brushSize, setBrushSize] = useState(8);
  const [opacity, setOpacity] = useState(1);
  const [color, setColor] = useState('#4f46e5');
  const [fillShapes, setFillShapes] = useState(false);

  const [zoom, setZoom] = useState(0.75);
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const layersRef = useRef<StudioLayer[]>([]);
  const [layersMeta, setLayersMeta] = useState<{ id: string; name: string; visible: boolean }[]>([]);
  const [activeLayerId, setActiveLayerId] = useState<string>('');
  const activeLayerIdRef = useRef<string>('');

  const historyRef = useRef<HistorySnapshot[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const [saveMessage, setSaveMessage] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Modals & Popovers
  const [showNewModal, setShowNewModal] = useState(false);
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(800);
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [savedList, setSavedList] = useState<SavedDrawingProject[]>([]);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [textPrompt, setTextPrompt] = useState<{ x: number; y: number; value: string } | null>(null);
  const [renamingLayerId, setRenamingLayerId] = useState<string | null>(null);
  const [renameLayerDraft, setRenameLayerDraft] = useState('');

  // Pointer drawing state
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const shapeStartRef = useRef<{ x: number; y: number } | null>(null);
  const shapePreviewRef = useRef<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

  const syncLayerMeta = useCallback(() => {
    setLayersMeta(layersRef.current.map((l) => ({ id: l.id, name: l.name, visible: l.visible })));
  }, []);

  const redrawDisplay = useCallback(() => {
    const display = displayCanvasRef.current;
    if (!display) return;
    const ctx = display.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    if (backgroundMode === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    } else if (backgroundMode === 'color') {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvasWidth, heightFallback(canvasHeight));
    }

    for (const layer of layersRef.current) {
      if (layer.visible) {
        ctx.drawImage(layer.canvas, 0, 0);
      }
      if (
        layer.id === activeLayerIdRef.current &&
        shapePreviewRef.current &&
        isShapeTool(tool)
      ) {
        const p = shapePreviewRef.current;
        drawShapeOnContext(ctx, tool, p.x1, p.y1, p.x2, p.y2, color, brushSize, opacity, fillShapes);
      }
    }
  }, [backgroundColor, backgroundMode, brushSize, canvasHeight, canvasWidth, color, fillShapes, opacity, tool]);

  const pushHistory = useCallback(() => {
    const snapshot: HistorySnapshot = {
      activeLayerId: activeLayerIdRef.current,
      layers: layersRef.current.map((l) => ({
        id: l.id,
        name: l.name,
        visible: l.visible,
        dataUrl: l.canvas.toDataURL('image/png'),
      })),
    };
    const sliced = historyRef.current.slice(0, historyIndexRef.current + 1);
    sliced.push(snapshot);
    if (sliced.length > 30) sliced.shift();
    historyRef.current = sliced;
    historyIndexRef.current = sliced.length - 1;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
  }, []);

  const restoreHistorySnapshot = useCallback(
    async (snap: HistorySnapshot, w: number, h: number) => {
      const rebuilt: StudioLayer[] = [];
      for (const item of snap.layers) {
        const canvas = makeOffscreenCanvas(w, h);
        const ctx = canvas.getContext('2d');
        if (ctx && item.dataUrl) {
          const img = await loadImageElement(item.dataUrl);
          ctx.drawImage(img, 0, 0, w, h);
        }
        rebuilt.push({ id: item.id, name: item.name, visible: item.visible, canvas });
      }
      layersRef.current = rebuilt;
      activeLayerIdRef.current = snap.activeLayerId;
      setActiveLayerId(snap.activeLayerId);
      syncLayerMeta();
      redrawDisplay();
    },
    [redrawDisplay, syncLayerMeta],
  );

  const handleUndo = useCallback(async () => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    await restoreHistorySnapshot(historyRef.current[historyIndexRef.current], canvasWidth, canvasHeight);
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    setHasUnsavedChanges(true);
  }, [canvasHeight, canvasWidth, restoreHistorySnapshot]);

  const handleRedo = useCallback(async () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    await restoreHistorySnapshot(historyRef.current[historyIndexRef.current], canvasWidth, canvasHeight);
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    setHasUnsavedChanges(true);
  }, [canvasHeight, canvasWidth, restoreHistorySnapshot]);

  const initBlankCanvas = useCallback(
    (w: number, h: number, newTitle = 'Untitled Artwork') => {
      const id = `layer_${Date.now()}`;
      const baseLayer: StudioLayer = {
        id,
        name: 'Layer 1',
        visible: true,
        canvas: makeOffscreenCanvas(w, h),
      };
      layersRef.current = [baseLayer];
      activeLayerIdRef.current = id;
      setActiveLayerId(id);
      setCanvasWidth(w);
      setCanvasHeight(h);
      setTitle(newTitle);
      setProjectId(`dm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      syncLayerMeta();
      historyRef.current = [];
      historyIndexRef.current = -1;
      setTimeout(() => {
        redrawDisplay();
        pushHistory();
      }, 20);
      setHasUnsavedChanges(false);
    },
    [pushHistory, redrawDisplay, syncLayerMeta],
  );

  // Load initial drawing / template from URL query string
  useEffect(() => {
    const params = new URLSearchParams(search);
    const drawingIdParam = params.get('drawingId');
    const templateIdParam = params.get('templateId');

    const loadInitial = async () => {
      if (drawingIdParam) {
        const saved = await getDrawing(drawingIdParam);
        if (saved) {
          setProjectId(saved.id);
          setTitle(saved.title);
          setCanvasWidth(saved.width);
          setCanvasHeight(saved.height);
          setBackgroundMode(saved.backgroundMode);
          setBackgroundColor(saved.backgroundColor);

          const loadedLayers: StudioLayer[] = [];
          for (const l of saved.layers) {
            const c = makeOffscreenCanvas(saved.width, saved.height);
            const ctx = c.getContext('2d');
            if (ctx && l.dataUrl) {
              const img = await loadImageElement(l.dataUrl);
              ctx.drawImage(img, 0, 0, saved.width, saved.height);
            }
            loadedLayers.push({ id: l.id, name: l.name, visible: l.visible, canvas: c });
          }
          if (loadedLayers.length === 0) {
            loadedLayers.push({
              id: `layer_${Date.now()}`,
              name: 'Layer 1',
              visible: true,
              canvas: makeOffscreenCanvas(saved.width, saved.height),
            });
          }
          layersRef.current = loadedLayers;
          activeLayerIdRef.current = loadedLayers[0].id;
          setActiveLayerId(loadedLayers[0].id);
          syncLayerMeta();
          historyRef.current = [];
          historyIndexRef.current = -1;
          setTimeout(() => {
            redrawDisplay();
            pushHistory();
          }, 40);
          setHasUnsavedChanges(false);
          return;
        }
      }

      if (templateIdParam) {
        const tpl = BUNDLED_TEMPLATES.find((t) => t.id === templateIdParam);
        if (tpl) {
          void recordRecentTemplate({
            id: tpl.id,
            title: tpl.title,
            kind: tpl.kind,
            category: tpl.category,
          });
          const bgLayerId = `layer_tpl_${Date.now()}`;
          const drawLayerId = `layer_draw_${Date.now() + 1}`;
          const tplCanvas = makeOffscreenCanvas(tpl.width, tpl.height);
          const tplCtx = tplCanvas.getContext('2d');
          const imgSrc = tpl.imageUrl || (tpl.svgMarkup ? svgMarkupToDataUrl(tpl.svgMarkup) : '');
          if (tplCtx && imgSrc) {
            try {
              const img = await loadImageElement(imgSrc);
              tplCtx.drawImage(img, 0, 0, tpl.width, tpl.height);
            } catch {
              // ignore broken load
            }
          }
          layersRef.current = [
            { id: bgLayerId, name: 'Template', visible: true, canvas: tplCanvas },
            {
              id: drawLayerId,
              name: 'Artwork Layer',
              visible: true,
              canvas: makeOffscreenCanvas(tpl.width, tpl.height),
            },
          ];
          activeLayerIdRef.current = drawLayerId;
          setActiveLayerId(drawLayerId);
          setCanvasWidth(tpl.width);
          setCanvasHeight(tpl.height);
          setTitle(tpl.title);
          setBackgroundMode('white');
          setProjectId(`dm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
          syncLayerMeta();
          historyRef.current = [];
          historyIndexRef.current = -1;
          setTimeout(() => {
            redrawDisplay();
            pushHistory();
          }, 40);
          setHasUnsavedChanges(false);
          return;
        }
      }

      if (layersRef.current.length === 0) {
        initBlankCanvas(1200, 800, 'Untitled Artwork');
      }
    };

    void loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    redrawDisplay();
  }, [redrawDisplay]);

  const handleSaveProject = useCallback(
    async (silent = false) => {
      if (layersRef.current.length === 0) return;
      const composite = renderCompositeCanvas(
        canvasWidth,
        canvasHeight,
        backgroundMode,
        backgroundColor,
        layersRef.current,
      );
      const now = Date.now();
      const existing = await getDrawing(projectId);
      const record: SavedDrawingProject = {
        id: projectId,
        title: title.trim() || 'Untitled Artwork',
        kind: 'drawing',
        width: canvasWidth,
        height: canvasHeight,
        backgroundMode,
        backgroundColor,
        layers: layersRef.current.map((l) => ({
          id: l.id,
          name: l.name,
          visible: l.visible,
          dataUrl: l.canvas.toDataURL('image/png'),
        })),
        thumbnailDataUrl: createThumbnailDataUrl(composite),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await saveDrawing(record);
      setHasUnsavedChanges(false);
      setSaveMessage(silent ? 'Autosaved locally' : 'Saved to browser storage');
      setTimeout(() => setSaveMessage(''), 2500);
    },
    [backgroundColor, backgroundMode, canvasHeight, canvasWidth, projectId, title],
  );

  // Throttled autosave every 4 seconds when changes exist
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const timer = setTimeout(() => {
      void handleSaveProject(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [hasUnsavedChanges, handleSaveProject]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) void handleRedo();
        else void handleUndo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        void handleRedo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSaveProject(false);
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'p') setTool('pencil');
      else if (key === 'b') setTool('brush');
      else if (key === 'm') setTool('marker');
      else if (key === 'e') setTool('eraser');
      else if (key === 'g') setTool('fill');
      else if (key === 'i') setTool('eyedropper');
      else if (key === 't') setTool('text');
      else if (key === 'l') setTool('line');
      else if (key === 'r') setTool('rect');
      else if (key === 'o') setTool('circle');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedo, handleSaveProject, handleUndo]);

  const getActiveLayer = (): StudioLayer | undefined =>
    layersRef.current.find((l) => l.id === activeLayerIdRef.current) || layersRef.current[0];

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = canvasWidth / rect.width;
    const scaleY = canvasHeight / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const layer = getActiveLayer();
    if (!layer || !layer.visible) return;

    const pt = getCanvasPoint(e);

    if (tool === 'eyedropper') {
      const display = displayCanvasRef.current;
      const ctx = display?.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        const px = ctx.getImageData(Math.floor(pt.x), Math.floor(pt.y), 1, 1).data;
        setColor(rgbaToHex(px[0], px[1], px[2]));
        setTool('brush');
      }
      return;
    }

    if (tool === 'fill') {
      const changed = floodFillCanvas(layer.canvas, pt.x, pt.y, color, opacity);
      if (changed) {
        redrawDisplay();
        pushHistory();
        setHasUnsavedChanges(true);
      }
      return;
    }

    if (tool === 'text') {
      setTextPrompt({ x: pt.x, y: pt.y, value: '' });
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;

    if (isShapeTool(tool)) {
      shapeStartRef.current = pt;
      shapePreviewRef.current = { x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
      return;
    }

    lastPointRef.current = pt;
    const ctx = layer.canvas.getContext('2d');
    if (!ctx) return;

    const pressureScale = e.pointerType === 'pen' && e.pressure > 0 ? 0.5 + e.pressure : 1;
    strokeSegment(ctx, pt, pt, tool, color, brushSize * pressureScale, opacity);
    redrawDisplay();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const layer = getActiveLayer();
    if (!layer) return;
    const pt = getCanvasPoint(e);

    if (isShapeTool(tool) && shapeStartRef.current) {
      shapePreviewRef.current = {
        x1: shapeStartRef.current.x,
        y1: shapeStartRef.current.y,
        x2: pt.x,
        y2: pt.y,
      };
      redrawDisplay();
      return;
    }

    const prev = lastPointRef.current || pt;
    const ctx = layer.canvas.getContext('2d');
    if (!ctx) return;
    const pressureScale = e.pointerType === 'pen' && e.pressure > 0 ? 0.5 + e.pressure : 1;
    strokeSegment(ctx, prev, pt, tool, color, brushSize * pressureScale, opacity);
    lastPointRef.current = pt;
    redrawDisplay();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }

    const layer = getActiveLayer();
    if (layer && isShapeTool(tool) && shapePreviewRef.current) {
      const ctx = layer.canvas.getContext('2d');
      if (ctx) {
        const p = shapePreviewRef.current;
        drawShapeOnContext(ctx, tool, p.x1, p.y1, p.x2, p.y2, color, brushSize, opacity, fillShapes);
      }
    }

    shapeStartRef.current = null;
    shapePreviewRef.current = null;
    lastPointRef.current = null;
    redrawDisplay();
    pushHistory();
    setHasUnsavedChanges(true);
  };

  const handleCommitText = () => {
    if (!textPrompt || !textPrompt.value.trim()) {
      setTextPrompt(null);
      return;
    }
    const layer = getActiveLayer();
    const ctx = layer?.canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      const fontSize = Math.max(16, brushSize * 3);
      ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(textPrompt.value.trim(), textPrompt.x, textPrompt.y);
      ctx.restore();
      redrawDisplay();
      pushHistory();
      setHasUnsavedChanges(true);
    }
    setTextPrompt(null);
  };

  // Layer actions
  const handleAddLayer = () => {
    const newId = `layer_${Date.now()}`;
    const nextLayer: StudioLayer = {
      id: newId,
      name: `Layer ${layersRef.current.length + 1}`,
      visible: true,
      canvas: makeOffscreenCanvas(canvasWidth, canvasHeight),
    };
    layersRef.current = [...layersRef.current, nextLayer];
    activeLayerIdRef.current = newId;
    setActiveLayerId(newId);
    syncLayerMeta();
    pushHistory();
    redrawDisplay();
    setHasUnsavedChanges(true);
  };

  const handleDeleteLayer = (id: string) => {
    if (layersRef.current.length <= 1) return;
    const filtered = layersRef.current.filter((l) => l.id !== id);
    layersRef.current = filtered;
    if (activeLayerIdRef.current === id) {
      activeLayerIdRef.current = filtered[filtered.length - 1].id;
      setActiveLayerId(activeLayerIdRef.current);
    }
    syncLayerMeta();
    pushHistory();
    redrawDisplay();
    setHasUnsavedChanges(true);
  };

  const handleToggleLayerVisibility = (id: string) => {
    layersRef.current = layersRef.current.map((l) =>
      l.id === id ? { ...l, visible: !l.visible } : l,
    );
    syncLayerMeta();
    redrawDisplay();
    setHasUnsavedChanges(true);
  };

  const handleMoveLayer = (id: string, dir: 'up' | 'down') => {
    const idx = layersRef.current.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const swapIdx = dir === 'up' ? idx + 1 : idx - 1;
    if (swapIdx < 0 || swapIdx >= layersRef.current.length) return;
    const next = [...layersRef.current];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    layersRef.current = next;
    syncLayerMeta();
    pushHistory();
    redrawDisplay();
    setHasUnsavedChanges(true);
  };

  const handleClearActiveLayer = () => {
    const layer = getActiveLayer();
    if (!layer) return;
    const ctx = layer.canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      redrawDisplay();
      pushHistory();
      setHasUnsavedChanges(true);
    }
  };

  const handleDuplicateCurrent = async () => {
    await handleSaveProject(true);
    const copy = await duplicateDrawing(projectId);
    if (copy) {
      setProjectId(copy.id);
      setTitle(copy.title);
      setSaveMessage('Project duplicated');
      setTimeout(() => setSaveMessage(''), 2500);
    }
  };

  const handleOpenDrawer = async () => {
    const items = await listDrawings();
    setSavedList(items);
    setShowOpenModal(true);
  };

  const handleExport = (type: 'png' | 'jpeg' | 'pdf' | 'print') => {
    setShowExportMenu(false);
    const composite = renderCompositeCanvas(
      canvasWidth,
      canvasHeight,
      backgroundMode,
      backgroundColor,
      layersRef.current,
    );
    if (type === 'png') exportCanvasAsPng(composite, title);
    else if (type === 'jpeg') exportCanvasAsJpeg(composite, title);
    else if (type === 'pdf') exportCanvasAsPdf(composite, title);
    else if (type === 'print') printDataUrl(composite.toDataURL('image/png'), title);
  };

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      try {
        if (studioWrapperRef.current?.requestFullscreen) {
          await studioWrapperRef.current.requestFullscreen();
        }
      } catch {
        // Fallback to fixed overlay mode
      }
      setIsFullscreen(true);
    } else {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // ignore
      }
      setIsFullscreen(false);
    }
  };

  const TOOLS: { id: DrawingTool; label: string; icon: React.ComponentType<{ className?: string }>; shortcut: string }[] = [
    { id: 'pencil', label: 'Pencil', icon: Pencil, shortcut: 'P' },
    { id: 'brush', label: 'Brush', icon: Brush, shortcut: 'B' },
    { id: 'marker', label: 'Marker', icon: Highlighter, shortcut: 'M' },
    { id: 'eraser', label: 'Eraser', icon: Eraser, shortcut: 'E' },
    { id: 'fill', label: 'Fill', icon: PaintBucket, shortcut: 'G' },
    { id: 'eyedropper', label: 'Picker', icon: Pipette, shortcut: 'I' },
    { id: 'text', label: 'Text', icon: Type, shortcut: 'T' },
    { id: 'line', label: 'Line', icon: Minus, shortcut: 'L' },
    { id: 'rect', label: 'Rect', icon: Square, shortcut: 'R' },
    { id: 'circle', label: 'Circle', icon: Circle, shortcut: 'O' },
    { id: 'triangle', label: 'Triangle', icon: Triangle, shortcut: '' },
    { id: 'arrow', label: 'Arrow', icon: ArrowUpRight, shortcut: '' },
  ];

  return (
    <div
      ref={studioWrapperRef}
      className={`flex flex-col bg-slate-100 dark:bg-slate-950 ${
        isFullscreen ? 'fixed inset-0 z-50 h-screen' : 'min-h-[calc(100vh-4rem)]'
      }`}
    >
      {/* Studio Top Toolbar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <input
            type="text"
            value={title}
            maxLength={100}
            onChange={(e) => {
              setTitle(e.target.value);
              setHasUnsavedChanges(true);
            }}
            aria-label="Drawing title"
            className="w-40 sm:w-56 px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <span className="hidden lg:inline text-xs font-mono text-slate-500 dark:text-slate-400">
            {canvasWidth}×{canvasHeight}
          </span>
          {saveMessage ? (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
              {saveMessage}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New</span>
          </button>
          <button
            type="button"
            onClick={() => void handleOpenDrawer()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Open</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSaveProject(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={() => void handleDuplicateCurrent()}
            title="Duplicate drawing"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

          <button
            type="button"
            disabled={!canUndo}
            onClick={() => void handleUndo()}
            title="Undo (Ctrl+Z)"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={() => void handleRedo()}
            title="Redo (Ctrl+Y)"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            title="Toggle Grid"
            className={`p-2 rounded-lg border cursor-pointer ${
              showGrid
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Grid3x3 className="w-4 h-4" />
          </button>

          <div className="hidden sm:flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.15).toFixed(2)))}
              title="Zoom out"
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, +(z + 0.15).toFixed(2)))}
              title="Zoom in"
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            title="Toggle Fullscreen"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle Dark / Light Mode"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Export dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
            {showExportMenu ? (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1 z-30">
                <button
                  type="button"
                  onClick={() => handleExport('png')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('jpeg')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Download JPEG
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('pdf')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Export A4 PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('print')}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Drawing</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Tool Palette */}
        <aside className="bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-2.5 lg:w-20 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto shrink-0">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                title={`${t.label}${t.shortcut ? ` (${t.shortcut})` : ''}`}
                className={`flex flex-col items-center justify-center min-w-[56px] lg:w-full py-2 px-1 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="mt-1 truncate max-w-full">{t.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Center Canvas Viewport */}
        <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center relative checkerboard-bg min-h-[420px]">
          <div
            className="relative shadow-lg border border-slate-300 dark:border-slate-700"
            style={{
              width: `${canvasWidth * zoom}px`,
              height: `${canvasHeight * zoom}px`,
            }}
          >
            <canvas
              ref={displayCanvasRef}
              width={canvasWidth}
              height={canvasHeight}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ width: '100%', height: '100%' }}
              className={`block touch-none select-none ${
                tool === 'eyedropper' ? 'cursor-crosshair' : 'cursor-crosshair'
              }`}
            />

            {showGrid ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(99,102,241,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.18) 1px, transparent 1px)',
                  backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
                }}
              />
            ) : null}

            {textPrompt ? (
              <div
                className="absolute z-20 bg-white dark:bg-slate-900 border border-indigo-500 rounded-xl p-2.5 shadow-lg flex items-center gap-2"
                style={{
                  left: Math.min(Math.max(8, textPrompt.x * zoom), Math.max(8, canvasWidth * zoom - 240)),
                  top: Math.min(Math.max(8, textPrompt.y * zoom), Math.max(8, canvasHeight * zoom - 60)),
                }}
              >
                <input
                  type="text"
                  autoFocus
                  value={textPrompt.value}
                  onChange={(e) => setTextPrompt({ ...textPrompt, value: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCommitText();
                    if (e.key === 'Escape') setTextPrompt(null);
                  }}
                  placeholder="Type text..."
                  className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white w-36"
                />
                <button
                  type="button"
                  onClick={handleCommitText}
                  className="px-2.5 py-1 text-xs font-semibold bg-indigo-600 text-white rounded cursor-pointer"
                >
                  Place
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right Inspector: Brush, Colour, Background & Layers */}
        <aside className="bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 w-full lg:w-72 p-4 space-y-5 overflow-y-auto shrink-0">
          {/* Colour & Swatches */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Colour
              </h2>
              <span className="text-xs font-mono text-slate-500">{color.toUpperCase()}</span>
            </div>
            <div className="mt-2.5 grid grid-cols-6 gap-2">
              {SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Select colour ${swatch}`}
                  className={`w-8 h-8 rounded-lg border transition-transform cursor-pointer ${
                    color.toLowerCase() === swatch.toLowerCase()
                      ? 'ring-2 ring-indigo-600 scale-105 border-white'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label="Custom brush colour"
                className="w-10 h-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
              />
              <span className="text-xs text-slate-600 dark:text-slate-400">Custom colour</span>
            </div>
          </div>

          {/* Brush Settings */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Size</span>
                <span className="font-mono text-slate-500">{brushSize}px</span>
              </div>
              <input
                type="range"
                min={1}
                max={80}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Opacity</span>
                <span className="font-mono text-slate-500">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {isShapeTool(tool) && tool !== 'line' && tool !== 'arrow' ? (
              <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>Fill Shape Interior</span>
                <input
                  type="checkbox"
                  checked={fillShapes}
                  onChange={(e) => setFillShapes(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4"
                />
              </label>
            ) : null}
          </div>

          {/* Canvas Background */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Canvas Background
            </h2>
            <div className="grid grid-cols-3 gap-1.5">
              {(['white', 'transparent', 'color'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setBackgroundMode(m);
                    setHasUnsavedChanges(true);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-lg border capitalize cursor-pointer ${
                    backgroundMode === m
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            {backgroundMode === 'color' ? (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => {
                    setBackgroundColor(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-8 h-8 rounded border border-slate-300 dark:border-slate-700"
                />
                <span className="text-xs font-mono text-slate-500">{backgroundColor}</span>
              </div>
            ) : null}
          </div>

          {/* Layers Panel */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Layers ({layersMeta.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={handleAddLayer}
                title="Add Layer"
                className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {[...layersMeta].reverse().map((layer) => {
                const isActive = activeLayerId === layer.id;
                return (
                  <div
                    key={layer.id}
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border text-xs ${
                      isActive
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleLayerVisibility(layer.id)}
                      title={layer.visible ? 'Hide layer' : 'Show layer'}
                      className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>

                    {renamingLayerId === layer.id ? (
                      <input
                        type="text"
                        autoFocus
                        value={renameLayerDraft}
                        onChange={(e) => setRenameLayerDraft(e.target.value)}
                        onBlur={() => {
                          layersRef.current = layersRef.current.map((l) =>
                            l.id === layer.id
                              ? { ...l, name: renameLayerDraft.trim() || l.name }
                              : l,
                          );
                          syncLayerMeta();
                          setRenamingLayerId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                        }}
                        className="flex-1 min-w-0 px-1 py-0.5 bg-white dark:bg-slate-950 border border-indigo-400 rounded text-xs"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          activeLayerIdRef.current = layer.id;
                          setActiveLayerId(layer.id);
                        }}
                        onDoubleClick={() => {
                          setRenamingLayerId(layer.id);
                          setRenameLayerDraft(layer.name);
                        }}
                        title="Click to select, double-click to rename"
                        className="flex-1 min-w-0 text-left font-medium truncate text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        {layer.name}
                      </button>
                    )}

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveLayer(layer.id, 'up')}
                        title="Move layer up"
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveLayer(layer.id, 'down')}
                        title="Move layer down"
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={layersMeta.length <= 1}
                        onClick={() => handleDeleteLayer(layer.id)}
                        title="Delete layer"
                        className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleClearActiveLayer}
              className="mt-3 w-full py-2 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
            >
              Clear Active Layer
            </button>
          </div>
        </aside>
      </div>

      {/* New Canvas Modal */}
      {showNewModal ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">New Drawing Canvas</h2>
            <div className="space-y-2">
              {CANVAS_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setCustomW(preset.width);
                    setCustomH(preset.height);
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Width (px)
                </label>
                <input
                  type="number"
                  min={128}
                  max={2400}
                  value={customW}
                  onChange={(e) => setCustomW(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Height (px)
                </label>
                <input
                  type="number"
                  min={128}
                  max={2400}
                  value={customH}
                  onChange={(e) => setCustomH(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const w = Math.min(2400, Math.max(128, customW || 1200));
                  const h = Math.min(2400, Math.max(128, customH || 800));
                  initBlankCanvas(w, h, 'Untitled Artwork');
                  setShowNewModal(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white cursor-pointer"
              >
                Create Canvas
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Open Saved Drawing Modal */}
      {showOpenModal ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Open Local Drawing (IndexedDB)
              </h2>
              <button
                type="button"
                onClick={() => setShowOpenModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="mt-4 overflow-y-auto flex-1">
              {savedList.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No drawings saved in this browser yet. Click Save to store your current artwork locally.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {savedList.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setShowOpenModal(false);
                        navigate(
                          item.kind === 'colouring'
                            ? `/kids-colouring?drawingId=${item.id}`
                            : `/studio?drawingId=${item.id}`,
                        );
                      }}
                      className="text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-indigo-500 transition-colors cursor-pointer"
                    >
                      <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-950 rounded-lg overflow-hidden">
                        {item.thumbnailDataUrl ? (
                          <img
                            src={item.thumbnailDataUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.width}×{item.height} · {new Date(item.updatedAt).toLocaleDateString()}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function heightFallback(h: number) {
  return h > 0 ? h : 800;
}

function isShapeTool(tool: DrawingTool): tool is ShapeToolType {
  return tool === 'line' || tool === 'rect' || tool === 'circle' || tool === 'triangle' || tool === 'arrow';
}

function strokeSegment(
  ctx: CanvasRenderingContext2D,
  from: { x: number; y: number },
  to: { x: number; y: number },
  tool: DrawingTool,
  color: string,
  size: number,
  opacity: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = size;
  } else if (tool === 'pencil') {
    ctx.globalAlpha = opacity * 0.9;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, size * 0.45);
  } else if (tool === 'marker') {
    ctx.globalAlpha = Math.min(opacity, 0.55);
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 1.6;
    ctx.lineCap = 'square';
  } else {
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
  }

  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.restore();
}
