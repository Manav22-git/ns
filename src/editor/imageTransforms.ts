import type { ImageLayer } from './editorTypes';

export const MIN_IMAGE_SCALE = 0.2;
export const MAX_IMAGE_SCALE = 5;

export function clampScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.min(MAX_IMAGE_SCALE, Math.max(MIN_IMAGE_SCALE, scale));
}

export function computeCoverScale(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number
): number {
  if (imageWidth <= 0 || imageHeight <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return 1;
  }
  return Math.max(canvasWidth / imageWidth, canvasHeight / imageHeight);
}

export function computeContainScale(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number
): number {
  if (imageWidth <= 0 || imageHeight <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return 1;
  }
  return Math.min(canvasWidth / imageWidth, canvasHeight / imageHeight);
}

export function fitImageToCanvas(
  image: ImageLayer,
  canvasWidth: number,
  canvasHeight: number,
  mode: 'cover' | 'contain'
): ImageLayer {
  const scale =
    mode === 'cover'
      ? computeCoverScale(image.naturalWidth, image.naturalHeight, canvasWidth, canvasHeight)
      : computeContainScale(image.naturalWidth, image.naturalHeight, canvasWidth, canvasHeight);

  return {
    ...image,
    scale: clampScale(scale),
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
  };
}

export function normalizeRotation(degrees: number): number {
  if (!Number.isFinite(degrees)) return 0;
  let normalized = ((degrees + 180) % 360 + 360) % 360 - 180;
  if (normalized === -180) normalized = 180;
  return Math.round(normalized * 10) / 10;
}
