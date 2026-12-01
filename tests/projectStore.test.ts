import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultDocument } from '../src/editor/editorTypes';
import {
  clearProjectFromLocalStorage,
  loadProjectFromLocalStorage,
  parseProjectJson,
  saveProjectToLocalStorage,
  serializeProjectJson,
} from '../src/storage/projectStore';

describe('projectStore', () => {
  beforeEach(() => {
    clearProjectFromLocalStorage();
  });

  it('saves and loads a valid WatchFaceDocument from localStorage', () => {
    const doc = createDefaultDocument();
    doc.name = 'Custom Test Face';
    const saveRes = saveProjectToLocalStorage(doc);
    expect(saveRes.ok).toBe(true);

    const loaded = loadProjectFromLocalStorage();
    expect(loaded).not.toBeNull();
    expect(loaded?.name).toBe('Custom Test Face');
    expect(loaded?.overlays.length).toBe(doc.overlays.length);
  });

  it('rejects malformed project JSON', () => {
    expect(() => parseProjectJson('{"version": 999}')).toThrow();
    const doc = createDefaultDocument();
    const roundTrip = parseProjectJson(serializeProjectJson(doc));
    expect(roundTrip.name).toBe(doc.name);
  });
});
