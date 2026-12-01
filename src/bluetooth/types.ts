export type ConnectionState =
  | 'not-connected'
  | 'permission-needed'
  | 'connecting'
  | 'connected'
  | 'transferring'
  | 'completed'
  | 'failed';

export interface BrowserBleSupport {
  supported: boolean;
  isSecureContext: boolean;
  hasNavigatorBluetooth: boolean;
  isLikelyIos: boolean;
  reason: string;
}

export interface CharacteristicPropertiesSummary {
  read: boolean;
  write: boolean;
  writeWithoutResponse: boolean;
  notify: boolean;
  indicate: boolean;
}

export interface DiscoveredCharacteristic {
  uuid: string;
  properties: CharacteristicPropertiesSummary;
  lastReadHex: string | null;
  lastReadText: string | null;
}

export interface DiscoveredService {
  uuid: string;
  isPrimary: boolean;
  characteristics: DiscoveredCharacteristic[];
}

export interface ConnectedBleDeviceInfo {
  id: string;
  name: string;
  gattConnected: boolean;
  services: DiscoveredService[];
}

/** Minimal Web Bluetooth structural types so TypeScript compiles without extra @types packages */
export interface WebBleCharacteristic {
  uuid: string;
  properties: CharacteristicPropertiesSummary;
  readValue?: () => Promise<DataView>;
  startNotifications?: () => Promise<WebBleCharacteristic>;
  stopNotifications?: () => Promise<WebBleCharacteristic>;
  addEventListener?: (type: string, listener: (ev: Event) => void) => void;
}

export interface WebBleService {
  uuid: string;
  isPrimary: boolean;
  getCharacteristics: () => Promise<WebBleCharacteristic[]>;
}

export interface WebBleGattServer {
  connected: boolean;
  connect: () => Promise<WebBleGattServer>;
  disconnect: () => void;
  getPrimaryServices: () => Promise<WebBleService[]>;
}

export interface WebBleDevice {
  id: string;
  name?: string;
  gatt?: WebBleGattServer;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

export interface WebBleNavigator {
  bluetooth?: {
    requestDevice: (options: {
      acceptAllDevices?: boolean;
      filters?: Array<{ namePrefix?: string; name?: string }>;
      optionalServices?: Array<string | number>;
    }) => Promise<WebBleDevice>;
  };
}
