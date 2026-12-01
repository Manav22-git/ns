import { describe, expect, it } from 'vitest';
import {
  clampScale,
  computeContainScale,
  computeCoverScale,
  fitImageToCanvas,
  normalizeRotation,
} from '../src/editor/imageTransforms';
import type { ImageLayer } from '../src/editor/editorTypes';

describe('imageTransforms', () => {
  it('computes cover and contain scales accurately', () => {
    expect(computeCoverScale(1000, 500, 300, 400)).toBeCloseTo(0.8);
    expect(computeContainScale(1000, 500, 300, 400)).toBeCloseTo(0.3);
  });

  it('clamps scale within allowed bounds', () => {
    expect(clampScale(0.01)).toBe(0.2);
    expect(clampScale(100)).toBe(5);
    expect(clampScale(Number.NaN)).toBe(1);
  });

  it('resets offsets and rotation when fitting image to canvas', () => {
    const layer: ImageLayer = {
      dataUrl: 'data:image/png;base64,AA==',
      fileName: 'photo.png',
      naturalWidth: 800,
      naturalHeight: 800,
      scale: 2.5,
      offsetX: 40,
      offsetY: -20,
      rotation: 33,
    };
    const fitted = fitImageToCanvas(layer, 400, 200, 'cover');
    expect(fitted.scale).toBeCloseTo(0.5);
    expect(fitted.offsetX).toBe(0);
    expect(fitted.offsetY).toBe(0);
    expect(fitted.rotation).toBe(0);
  });

  it('normalizes rotation to [-180, 180]', () => {
    expect(normalizeRotation(370)).toBe(10);
    expect(normalizeRotation(-190)).toBe(170);
  });
});
