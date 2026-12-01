import type {
  ConnectedBleDeviceInfo,
  DiscoveredCharacteristic,
  DiscoveredService,
  WebBleCharacteristic,
  WebBleDevice,
  WebBleNavigator,
} from './types';

/**
 * Standard Bluetooth SIG services that are safe to request for read-only
 * hardware identification (Generic Access, Device Information, Battery).
 */
export const SAFE_DISCOVERY_OPTIONAL_SERVICES: string[] = [
  'generic_access',
  'device_information',
  'battery_service',
];

export function formatDataViewHex(view: DataView): string {
  const bytes: string[] = [];
  for (let i = 0; i < view.byteLength; i += 1) {
    bytes.push(view.getUint8(i).toString(16).padStart(2, '0'));
  }
  return bytes.join(' ');
}

export function formatDataViewPrintableText(view: DataView): string | null {
  const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
  let printable = '';
  for (const byte of bytes) {
    if (byte >= 32 && byte <= 126) {
      printable += String.fromCharCode(byte);
    } else if (byte === 0) {
      continue;
    } else {
      return null;
    }
  }
  const trimmed = printable.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function parseOptionalServiceUuids(input: string): string[] {
  const extra = input
    .split(/[\s,;]+/)
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0);
  return Array.from(new Set([...SAFE_DISCOVERY_OPTIONAL_SERVICES, ...extra]));
}

export class SafeBleClient {
  private device: WebBleDevice | null = null;
  private characteristicMap = new Map<string, WebBleCharacteristic>();
  private disconnectListener: (() => void) | null = null;

  async requestAndConnect(
    optionalServicesInput: string = '',
    onDisconnected?: () => void,
    nav: WebBleNavigator = navigator as unknown as WebBleNavigator
  ): Promise<ConnectedBleDeviceInfo> {
    if (!nav.bluetooth) {
      throw new Error('Web Bluetooth is not supported in this browser.');
    }

    const optionalServices = parseOptionalServiceUuids(optionalServicesInput);
    const device = await nav.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices,
    });

    this.cleanupListeners();
    this.device = device;

    if (onDisconnected) {
      this.disconnectListener = () => onDisconnected();
      device.addEventListener('gattserverdisconnected', this.disconnectListener);
    }

    if (!device.gatt) {
      throw new Error('Selected Bluetooth device does not expose a GATT server.');
    }

    const server = await device.gatt.connect();
    const services = await this.discoverServices(server);

    return {
      id: device.id,
      name: device.name?.trim() || 'Unnamed BLE Device',
      gattConnected: server.connected,
      services,
    };
  }

  private async discoverServices(server: NonNullable<WebBleDevice['gatt']>): Promise<DiscoveredService[]> {
    this.characteristicMap.clear();
    const rawServices = await server.getPrimaryServices();
    const discovered: DiscoveredService[] = [];

    for (const service of rawServices) {
      const rawChars = await service.getCharacteristics();
      const characteristics: DiscoveredCharacteristic[] = [];

      for (const ch of rawChars) {
        const key = `${service.uuid}::${ch.uuid}`;
        this.characteristicMap.set(key, ch);
        characteristics.push({
          uuid: ch.uuid,
          properties: {
            read: Boolean(ch.properties.read),
            write: Boolean(ch.properties.write),
            writeWithoutResponse: Boolean(ch.properties.writeWithoutResponse),
            notify: Boolean(ch.properties.notify),
            indicate: Boolean(ch.properties.indicate),
          },
          lastReadHex: null,
          lastReadText: null,
        });
      }

      discovered.push({
        uuid: service.uuid,
        isPrimary: service.isPrimary,
        characteristics,
      });
    }

    return discovered;
  }

  async readCharacteristic(
    serviceUuid: string,
    characteristicUuid: string
  ): Promise<{ hex: string; text: string | null }> {
    const key = `${serviceUuid}::${characteristicUuid}`;
    const ch = this.characteristicMap.get(key);
    if (!ch || !ch.properties.read || !ch.readValue) {
      throw new Error('Characteristic is not readable or no longer connected.');
    }
    const view = await ch.readValue();
    return {
      hex: formatDataViewHex(view),
      text: formatDataViewPrintableText(view),
    };
  }

  disconnect(): void {
    this.cleanupListeners();
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.characteristicMap.clear();
  }

  private cleanupListeners(): void {
    if (this.device && this.disconnectListener) {
      this.device.removeEventListener('gattserverdisconnected', this.disconnectListener);
    }
    this.disconnectListener = null;
  }
}
