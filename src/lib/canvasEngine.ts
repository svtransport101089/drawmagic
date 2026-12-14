import { CanvasBackgroundMode } from '../types/drawmagic';

export type ShapeToolType = 'line' | 'rect' | 'circle' | 'triangle' | 'arrow';

export function hexToRgba(hex: string, alpha = 1): { r: number; g: number; b: number; a: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
    a: Math.round(Math.min(1, Math.max(0, alpha)) * 255),
  };
}

export function rgbaToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Fast scanline flood fill.
 * If `boundaryCanvas` is provided, pixels that are dark/opaque in `boundaryCanvas` act as walls
 * while colour is written exclusively onto `targetCanvas`.
 */
export function floodFillCanvas(
  targetCanvas: HTMLCanvasElement,
  startX: number,
  startY: number,
  fillHex: string,
  alpha = 1,
  boundaryCanvas?: HTMLCanvasElement | null,
): boolean {
  const width = targetCanvas.width;
  const height = targetCanvas.height;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return false;

  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;

  const targetImage = ctx.getImageData(0, 0, width, height);
  const targetData = targetImage.data;

  let boundaryData: Uint8ClampedArray | null = null;
  if (boundaryCanvas && boundaryCanvas.width === width && boundaryCanvas.height === height) {
    const bCtx = boundaryCanvas.getContext('2d', { willReadFrequently: true });
    if (bCtx) {
      boundaryData = bCtx.getImageData(0, 0, width, height).data;
    }
  }

  const startIdx = (sy * width + sx) * 4;
  // Don't fill if clicking directly onto a dark outline wall
  if (boundaryData) {
    const ba = boundaryData[startIdx + 3];
    const br = boundaryData[startIdx];
    const bg = boundaryData[startIdx + 1];
    const bb = boundaryData[startIdx + 2];
    if (ba > 120 && br < 95 && bg < 95 && bb < 95) {
      return false;
    }
  }

  const startR = targetData[startIdx];
  const startG = targetData[startIdx + 1];
  const startB = targetData[startIdx + 2];
  const startA = targetData[startIdx + 3];

  const fill = hexToRgba(fillHex, alpha);
  if (
    Math.abs(startR - fill.r) <= 4 &&
    Math.abs(startG - fill.g) <= 4 &&
    Math.abs(startB - fill.b) <= 4 &&
    Math.abs(startA - fill.a) <= 4
  ) {
    return false;
  }

  const tolerance = 38;
  const visited = new Uint8Array(width * height);

  const matchesStart = (pixelPos: number): boolean => {
    const idx = pixelPos * 4;
    if (boundaryData) {
      const ba = boundaryData[idx + 3];
      if (ba > 110 && boundaryData[idx] < 110 && boundaryData[idx + 1] < 110 && boundaryData[idx + 2] < 110) {
        return false;
      }
    }
    return (
      Math.abs(targetData[idx] - startR) <= tolerance &&
      Math.abs(targetData[idx + 1] - startG) <= tolerance &&
      Math.abs(targetData[idx + 2] - startB) <= tolerance &&
      Math.abs(targetData[idx + 3] - startA) <= tolerance
    );
  };

  const stack: number[] = [sx, sy];
  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    let currX = x;

    while (currX >= 0 && !visited[y * width + currX] && matchesStart(y * width + currX)) {
      currX--;
    }
    currX++;

    let spanAbove = false;
    let spanBelow = false;

    while (currX < width && !visited[y * width + currX] && matchesStart(y * width + currX)) {
      const pos = y * width + currX;
      visited[pos] = 1;
      const idx = pos * 4;
      targetData[idx] = fill.r;
      targetData[idx + 1] = fill.g;
      targetData[idx + 2] = fill.b;
      targetData[idx + 3] = fill.a;

      if (y > 0) {
        const upPos = (y - 1) * width + currX;
        const canUp = !visited[upPos] && matchesStart(upPos);
        if (!spanAbove && canUp) {
          stack.push(currX, y - 1);
          spanAbove = true;
        } else if (spanAbove && !canUp) {
          spanAbove = false;
        }
      }

      if (y < height - 1) {
        const downPos = (y + 1) * width + currX;
        const canDown = !visited[downPos] && matchesStart(downPos);
        if (!spanBelow && canDown) {
          stack.push(currX, y + 1);
          spanBelow = true;
        } else if (spanBelow && !canDown) {
          spanBelow = false;
        }
      }

      currX++;
    }
  }

  ctx.putImageData(targetImage, 0, 0);
  return true;
}

export function drawShapeOnContext(
  ctx: CanvasRenderingContext2D,
  tool: ShapeToolType,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth: number,
  opacity: number,
  filled: boolean,
): void {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();

  if (tool === 'line') {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  } else if (tool === 'rect') {
    const rx = Math.min(x1, x2);
    const ry = Math.min(y1, y2);
    const rw = Math.abs(x2 - x1);
    const rh = Math.abs(y2 - y1);
    if (filled) ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeRect(rx, ry, rw, rh);
  } else if (tool === 'circle') {
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    const rx = Math.abs(x2 - x1) / 2;
    const ry = Math.abs(y2 - y1) / 2;
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    if (filled) ctx.fill();
    ctx.stroke();
  } else if (tool === 'triangle') {
    const midX = (x1 + x2) / 2;
    ctx.moveTo(midX, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x1, y2);
    ctx.closePath();
    if (filled) ctx.fill();
    ctx.stroke();
  } else if (tool === 'arrow') {
    const headLen = Math.max(12, lineWidth * 3.5);
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(
      x2 - headLen * Math.cos(angle - Math.PI / 6),
      y2 - headLen * Math.sin(angle - Math.PI / 6),
    );
    ctx.lineTo(
      x2 - headLen * Math.cos(angle + Math.PI / 6),
      y2 - headLen * Math.sin(angle + Math.PI / 6),
    );
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function renderCompositeCanvas(
  width: number,
  height: number,
  backgroundMode: CanvasBackgroundMode,
  backgroundColor: string,
  layerCanvases: { visible: boolean; canvas: HTMLCanvasElement }[],
  overlayCanvas?: HTMLCanvasElement | null,
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) return out;

  if (backgroundMode === 'white') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  } else if (backgroundMode === 'color') {
    ctx.fillStyle = backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }

  for (const layer of layerCanvases) {
    if (layer.visible) {
      ctx.drawImage(layer.canvas, 0, 0, width, height);
    }
  }

  if (overlayCanvas) {
    ctx.drawImage(overlayCanvas, 0, 0, width, height);
  }

  return out;
}

export function createThumbnailDataUrl(source: HTMLCanvasElement, maxDim = 420): string {
  const ratio = Math.min(maxDim / source.width, maxDim / source.height, 1);
  const w = Math.max(1, Math.round(source.width * ratio));
  const h = Math.max(1, Math.round(source.height * ratio));
  const thumb = document.createElement('canvas');
  thumb.width = w;
  thumb.height = h;
  const ctx = thumb.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(source, 0, 0, w, h);
  }
  return thumb.toDataURL('image/jpeg', 0.82);
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load artwork image'));
    img.src = src;
  });
}
