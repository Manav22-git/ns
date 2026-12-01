import { describe, expect, it, vi } from 'vitest';
import {
  formatDataViewHex,
  formatDataViewPrintableText,
  parseOptionalServiceUuids,
  SafeBleClient,
} from '../src/bluetooth/bleClient';
import type { WebBleNavigator } from '../src/bluetooth/types';

describe('SafeBleClient', () => {
  it('parses optional service UUIDs and merges safe discovery defaults', () => {
    const list = parseOptionalServiceUuids('0000fee7-0000-1000-8000-00805f9b34fb, BATTERY_SERVICE');
    expect(list).toContain('generic_access');
    expect(list).toContain('device_information');
    expect(list).toContain('battery_service');
    expect(list).toContain('0000fee7-0000-1000-8000-00805f9b34fb');
  });

  it('formats DataView hex and printable ASCII text', () => {
    const bytes = new Uint8Array([0x4e, 0x6f, 0x69, 0x73, 0x65]);
    const view = new DataView(bytes.buffer);
    expect(formatDataViewHex(view)).toBe('4e 6f 69 73 65');
    expect(formatDataViewPrintableText(view)).toBe('Noise');
  });

  it('connects, discovers services, reads a readable characteristic, and disconnects', async () => {
    const disconnectSpy = vi.fn();
    const bytes = new Uint8Array([0x50, 0x72, 0x6f]);
    const mockNav: WebBleNavigator = {
      bluetooth: {
        requestDevice: vi.fn(async () => ({
          id: 'dev-1',
          name: 'ColorFit Pro Test',
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          gatt: {
            connected: true,
            connect: vi.fn(async function (this: { connected: boolean }) {
              return this as never;
            }),
            disconnect: disconnectSpy,
            getPrimaryServices: vi.fn(async () => [
              {
                uuid: 'device_information',
                isPrimary: true,
                getCharacteristics: vi.fn(async () => [
                  {
                    uuid: 'manufacturer_name_string',
                    properties: {
                      read: true,
                      write: false,
                      writeWithoutResponse: false,
                      notify: false,
                      indicate: false,
                    },
                    readValue: vi.fn(async () => new DataView(bytes.buffer)),
                  },
                ]),
              },
            ]),
          },
        })),
      },
    };

    const client = new SafeBleClient();
    const info = await client.requestAndConnect('', undefined, mockNav);
    expect(info.name).toBe('ColorFit Pro Test');
    expect(info.services).toHaveLength(1);
    expect(info.services[0].characteristics[0].properties.read).toBe(true);

    const readRes = await client.readCharacteristic('device_information', 'manufacturer_name_string');
    expect(readRes.text).toBe('Pro');
    expect(readRes.hex).toBe('50 72 6f');

    client.disconnect();
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
  });
});
