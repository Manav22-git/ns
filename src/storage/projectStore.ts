import type { WatchFaceDocument } from '../editor/editorTypes';

const STORAGE_KEY = 'noise-watchface-studio.project.v1';

export function saveProjectToLocalStorage(doc: WatchFaceDocument): { ok: true } | { ok: false; error: string } {
  try {
    const serialized = JSON.stringify(doc);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to save project locally.';
    return { ok: false, error: message };
  }
}

export function loadProjectFromLocalStorage(): WatchFaceDocument | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isValidWatchFaceDocument(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearProjectFromLocalStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors when clearing
  }
}

export function isValidWatchFaceDocument(value: unknown): value is WatchFaceDocument {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<WatchFaceDocument>;
  return (
    candidate.version === 1 &&
    typeof candidate.name === 'string' &&
    typeof candidate.width === 'number' &&
    candidate.width > 0 &&
    typeof candidate.height === 'number' &&
    candidate.height > 0 &&
    (candidate.bezelShape === 'rounded-rect' || candidate.bezelShape === 'circle') &&
    typeof candidate.backgroundColor === 'string' &&
    Array.isArray(candidate.overlays) &&
    Boolean(candidate.colorOverlay)
  );
}

export function serializeProjectJson(doc: WatchFaceDocument): string {
  return JSON.stringify(doc, null, 2);
}

export function parseProjectJson(rawJson: string): WatchFaceDocument {
  const parsed = JSON.parse(rawJson) as unknown;
  if (!isValidWatchFaceDocument(parsed)) {
    throw new Error('Invalid watch-face project JSON file.');
  }
  return parsed;
}
