import type {
  BezelShape,
  DateOverlay,
  OverlayElement,
  ShapeOverlay,
  TextOverlay,
  TimeOverlay,
  WatchFaceDocument,
} from './editorTypes';

export interface RenderOptions {
  /** Clip output to the watch bezel shape (useful for live preview, optional for raw export). */
  clipToBezel?: boolean;
  /** Optional preview date/time to render in placeholders. Defaults to current time. */
  previewDate?: Date;
}

export function formatTimePlaceholder(format: TimeOverlay['format'], date: Date): string {
  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  if (format === '24h') {
    return `${String(hours24).padStart(2, '0')}:${minutes}`;
  }
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes} ${period}`;
}

export function formatDatePlaceholder(format: DateOverlay['format'], date: Date): string {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const month = months[date.getMonth()];
  const dayNum = String(date.getDate()).padStart(2, '0');
  const monthNum = String(date.getMonth() + 1).padStart(2, '0');
  const dayName = days[date.getDay()];

  switch (format) {
    case 'MMM DD':
      return `${month} ${dayNum}`;
    case 'DD/MM':
      return `${dayNum}/${monthNum}`;
    case 'DDD, MMM D':
      return `${dayName}, ${month} ${date.getDate()}`;
  }
}

export function applyBezelClipPath(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  shape: BezelShape
): void {
  ctx.beginPath();
  if (shape === 'circle') {
    const radius = Math.min(width, height) / 2;
    ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
  } else {
    const cornerRadius = Math.round(Math.min(width, height) * 0.16);
    ctx.roundRect(0, 0, width, height, cornerRadius);
  }
  ctx.clip();
}

function drawTextOverlay(
  ctx: CanvasRenderingContext2D,
  overlay: TimeOverlay | DateOverlay | TextOverlay,
  text: string
): void {
  ctx.save();
  ctx.globalAlpha = overlay.opacity;
  ctx.fillStyle = overlay.color;
  ctx.font = `${overlay.fontWeight} ${overlay.fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.textAlign = overlay.align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, overlay.x, overlay.y);
  ctx.restore();
}

function drawShapeOverlay(ctx: CanvasRenderingContext2D, overlay: ShapeOverlay): void {
  ctx.save();
  ctx.globalAlpha = overlay.opacity;
  ctx.fillStyle = overlay.color;
  ctx.strokeStyle = overlay.color;
  ctx.lineWidth = overlay.strokeWidth;

  if (overlay.shapeKind === 'rect') {
    const x = overlay.x - overlay.width / 2;
    const y = overlay.y - overlay.height / 2;
    if (overlay.filled) {
      ctx.fillRect(x, y, overlay.width, overlay.height);
    } else {
      ctx.strokeRect(x, y, overlay.width, overlay.height);
    }
  } else {
    const radius = Math.min(overlay.width, overlay.height) / 2;
    ctx.beginPath();
    ctx.arc(overlay.x, overlay.y, Math.max(1, radius), 0, Math.PI * 2);
    if (overlay.shapeKind === 'circle' && overlay.filled) {
      ctx.fill();
    } else {
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawOverlay(ctx: CanvasRenderingContext2D, overlay: OverlayElement, date: Date): void {
  if (!overlay.visible) return;
  switch (overlay.type) {
    case 'time':
      drawTextOverlay(ctx, overlay, formatTimePlaceholder(overlay.format, date));
      break;
    case 'date':
      drawTextOverlay(ctx, overlay, formatDatePlaceholder(overlay.format, date));
      break;
    case 'text':
      drawTextOverlay(ctx, overlay, overlay.content);
      break;
    case 'shape':
      drawShapeOverlay(ctx, overlay);
      break;
  }
}

export function renderWatchFaceToCanvas(
  canvas: HTMLCanvasElement,
  doc: WatchFaceDocument,
  loadedImage: HTMLImageElement | null,
  options: RenderOptions = {}
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = doc;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  ctx.clearRect(0, 0, width, height);
  ctx.save();

  if (options.clipToBezel) {
    applyBezelClipPath(ctx, width, height, doc.bezelShape);
  }

  // 1. Background fill
  ctx.fillStyle = doc.backgroundColor;
  ctx.fillRect(0, 0, width, height);

  // 2. Background photo with transforms
  if (doc.backgroundImage && loadedImage) {
    const img = doc.backgroundImage;
    ctx.save();
    ctx.translate(width / 2 + img.offsetX, height / 2 + img.offsetY);
    ctx.rotate((img.rotation * Math.PI) / 180);
    ctx.scale(img.scale, img.scale);
    ctx.drawImage(
      loadedImage,
      -img.naturalWidth / 2,
      -img.naturalHeight / 2,
      img.naturalWidth,
      img.naturalHeight
    );
    ctx.restore();
  }

  // 3. Optional color tint overlay
  if (doc.colorOverlay.enabled) {
    ctx.save();
    ctx.globalAlpha = doc.colorOverlay.opacity;
    ctx.fillStyle = doc.colorOverlay.color;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 4. Overlays (time, date, text, shapes)
  const previewDate = options.previewDate ?? new Date();
  for (const overlay of doc.overlays) {
    drawOverlay(ctx, overlay, previewDate);
  }

  ctx.restore();
}
