import { describe, expect, it } from 'vitest';
import { detectBrowserBleSupport } from '../src/bluetooth/browserSupport';

describe('detectBrowserBleSupport', () => {
  it('requires a secure context', () => {
    const res = detectBrowserBleSupport(
      { bluetooth: { requestDevice: async () => ({} as never) }, userAgent: 'Chrome/125' },
      false
    );
    expect(res.supported).toBe(false);
    expect(res.isSecureContext).toBe(false);
  });

  it('marks iOS Safari as unsupported for Web Bluetooth', () => {
    const res = detectBrowserBleSupport(
      { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' },
      true
    );
    expect(res.supported).toBe(false);
    expect(res.isLikelyIos).toBe(true);
  });

  it('detects missing navigator.bluetooth', () => {
    const res = detectBrowserBleSupport({ userAgent: 'Mozilla/5.0 Firefox/126.0' }, true);
    expect(res.supported).toBe(false);
    expect(res.hasNavigatorBluetooth).toBe(false);
  });

  it('returns supported when secure context and navigator.bluetooth exist on non-iOS', () => {
    const res = detectBrowserBleSupport(
      { bluetooth: { requestDevice: async () => ({} as never) }, userAgent: 'Chrome/125' },
      true
    );
    expect(res.supported).toBe(true);
  });
});
