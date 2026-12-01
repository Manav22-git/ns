import type { BrowserBleSupport, WebBleNavigator } from './types';

export function detectBrowserBleSupport(
  nav: (WebBleNavigator & { userAgent?: string }) | undefined = typeof navigator !== 'undefined'
    ? (navigator as WebBleNavigator & { userAgent?: string })
    : undefined,
  secureContext: boolean = typeof window !== 'undefined' ? window.isSecureContext : false
): BrowserBleSupport {
  const ua = nav?.userAgent ?? '';
  const isLikelyIos = /iPad|iPhone|iPod/i.test(ua);
  const hasNavigatorBluetooth = Boolean(nav?.bluetooth && typeof nav.bluetooth.requestDevice === 'function');

  if (!secureContext) {
    return {
      supported: false,
      isSecureContext: false,
      hasNavigatorBluetooth,
      isLikelyIos,
      reason:
        'Web Bluetooth requires a secure context (HTTPS or http://localhost). Open this studio over HTTPS or localhost to enable watch connection.',
    };
  }

  if (isLikelyIos) {
    return {
      supported: false,
      isSecureContext: true,
      hasNavigatorBluetooth,
      isLikelyIos: true,
      reason:
        'iOS Safari does not support Web Bluetooth. You can still design and export PNG watch-face previews here; direct BLE transfer requires desktop Chrome or Android Chrome (and a verified watch protocol).',
    };
  }

  if (!hasNavigatorBluetooth) {
    return {
      supported: false,
      isSecureContext: true,
      hasNavigatorBluetooth: false,
      isLikelyIos: false,
      reason:
        'This browser does not expose navigator.bluetooth. Use Google Chrome on desktop or Android for Web Bluetooth device discovery.',
    };
  }

  return {
    supported: true,
    isSecureContext: true,
    hasNavigatorBluetooth: true,
    isLikelyIos: false,
    reason: 'Web Bluetooth is available. Click "Select Watch" to grant permission and inspect GATT services.',
  };
}
