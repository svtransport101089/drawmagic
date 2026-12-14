import { jsPDF } from 'jspdf';

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function sanitizeFilename(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'drawmagic-artwork'
  );
}

export function exportCanvasAsPng(canvas: HTMLCanvasElement, title: string): void {
  const dataUrl = canvas.toDataURL('image/png');
  triggerDownload(dataUrl, `${sanitizeFilename(title)}.png`);
}

export function exportCanvasAsJpeg(canvas: HTMLCanvasElement, title: string): void {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
  }
  const dataUrl = out.toDataURL('image/jpeg', 0.94);
  triggerDownload(dataUrl, `${sanitizeFilename(title)}.jpg`);
}

export function exportCanvasAsPdf(canvas: HTMLCanvasElement, title: string): void {
  const isLandscape = canvas.width >= canvas.height;
  const pdf = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'pt',
    format: 'a4',
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 28;
  const maxWidth = pageWidth - margin * 2;
  const maxHeight = pageHeight - margin * 2;
  const ratio = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);
  const drawW = canvas.width * ratio;
  const drawH = canvas.height * ratio;
  const offsetX = (pageWidth - drawW) / 2;
  const offsetY = (pageHeight - drawH) / 2;

  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
  }
  const imgData = out.toDataURL('image/jpeg', 0.95);
  pdf.addImage(imgData, 'JPEG', offsetX, offsetY, drawW, drawH);
  pdf.save(`${sanitizeFilename(title)}.pdf`);
}

export function printDataUrl(dataUrl: string, title: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
  <title>${title.replace(/[<>&"]/g, '')}</title>
  <style>
    @page { margin: 16mm; }
    body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #fff; }
    img { max-width: 100%; max-height: 95vh; object-fit: contain; }
  </style>
</head>
<body>
  <img id="print-img" src="${dataUrl}" alt="Artwork" />
</body>
</html>`);
  doc.close();

  const img = doc.getElementById('print-img') as HTMLImageElement | null;
  const triggerPrint = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (iframe.parentNode) document.body.removeChild(iframe);
    }, 1500);
  };

  if (img && !img.complete) {
    img.onload = triggerPrint;
  } else {
    setTimeout(triggerPrint, 120);
  }
}

export function svgMarkupToDataUrl(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}
