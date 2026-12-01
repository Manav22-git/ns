import type { WatchFaceDocument } from '../editor/editorTypes';
import { renderWatchFaceToCanvas } from '../editor/canvasRenderer';

export function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'noise-watch-face';
}

export async function exportWatchFacePng(
  doc: WatchFaceDocument,
  loadedImage: HTMLImageElement | null,
  clipToBezel: boolean = false
): Promise<Blob> {
  const offscreen = document.createElement('canvas');
  offscreen.width = doc.width;
  offscreen.height = doc.height;
  renderWatchFaceToCanvas(offscreen, doc, loadedImage, { clipToBezel });

  return new Promise<Blob>((resolve, reject) => {
    offscreen.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to encode PNG preview from canvas.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
