import React, { useMemo, useRef, useState } from 'react';
import { detectBrowserBleSupport } from '../bluetooth/browserSupport';
import { SafeBleClient } from '../bluetooth/bleClient';
import type { ConnectedBleDeviceInfo, ConnectionState } from '../bluetooth/types';

const CONNECTION_LABELS: Record<ConnectionState, string> = {
  'not-connected': 'Not connected',
  'permission-needed': 'Permission needed',
  connecting: 'Connecting',
  connected: 'Connected',
  transferring: 'Transferring',
  completed: 'Completed',
  failed: 'Failed',
};

export const BluetoothPanel: React.FC = () => {
  const bleSupport = useMemo(() => detectBrowserBleSupport(), []);
  const clientRef = useRef<SafeBleClient | null>(null);
  if (!clientRef.current) {
    clientRef.current = new SafeBleClient();
  }

  const [connectionState, setConnectionState] = useState<ConnectionState>('not-connected');
  const [optionalUuids, setOptionalUuids] = useState('');
  const [deviceInfo, setDeviceInfo] = useState<ConnectedBleDeviceInfo | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectAndConnect = async () => {
    setErrorMessage(null);
    setConnectionState('permission-needed');
    try {
      setConnectionState('connecting');
      const info = await clientRef.current!.requestAndConnect(optionalUuids, () => {
        setConnectionState('not-connected');
        setDeviceInfo((prev) => (prev ? { ...prev, gattConnected: false } : null));
      });
      setDeviceInfo(info);
      setConnectionState('connected');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Bluetooth connection failed or was cancelled.';
      setErrorMessage(msg);
      setConnectionState('failed');
    }
  };

  const handleDisconnect = () => {
    clientRef.current?.disconnect();
    setDeviceInfo(null);
    setErrorMessage(null);
    setConnectionState('not-connected');
  };

  const handleReadCharacteristic = async (serviceUuid: string, characteristicUuid: string) => {
    setErrorMessage(null);
    try {
      const result = await clientRef.current!.readCharacteristic(serviceUuid, characteristicUuid);
      setDeviceInfo((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          services: prev.services.map((svc) =>
            svc.uuid !== serviceUuid
              ? svc
              : {
                  ...svc,
                  characteristics: svc.characteristics.map((ch) =>
                    ch.uuid !== characteristicUuid
                      ? ch
                      : { ...ch, lastReadHex: result.hex, lastReadText: result.text }
                  ),
                }
          ),
        };
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not read characteristic.';
      setErrorMessage(msg);
    }
  };

  const pillClass =
    connectionState === 'connected' || connectionState === 'completed'
      ? 'status-pill status-pill--success'
      : connectionState === 'failed'
        ? 'status-pill status-pill--danger'
        : 'status-pill';

  return (
    <div className="section-block">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
        <h3 className="section-title">Watch Connection (Safe BLE)</h3>
        <span className={pillClass}>{CONNECTION_LABELS[connectionState]}</span>
      </div>

      {!bleSupport.supported ? (
        <div className="notice-box notice-box--warning" role="status">
          {bleSupport.reason}
        </div>
      ) : (
        <>
          <p className="muted-note">{bleSupport.reason}</p>
          <label className="field">
            <span className="field-label">Optional Observed Service UUIDs (comma-separated)</span>
            <input
              type="text"
              className="input"
              placeholder="e.g. 0000fee7-0000-1000-8000-00805f9b34fb"
              value={optionalUuids}
              onChange={(e) => setOptionalUuids(e.target.value)}
            />
          </label>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSelectAndConnect}
              disabled={connectionState === 'connecting'}
            >
              {connectionState === 'connecting' ? 'Connecting…' : 'Select Watch'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={handleDisconnect}
              disabled={connectionState !== 'connected'}
            >
              Disconnect
            </button>
          </div>
        </>
      )}

      {errorMessage && (
        <p className="muted-note" style={{ color: 'var(--danger)' }} role="alert">
          {errorMessage}
        </p>
      )}

      {deviceInfo && (
        <div className="section-block">
          <div className="muted-note">
            <strong>Device:</strong> {deviceInfo.name} ·{' '}
            <strong>Protocol Status:</strong> Unverified (read-only GATT discovery)
          </div>
          <div className="gatt-list">
            {deviceInfo.services.length === 0 ? (
              <p className="muted-note">
                No accessible primary services discovered. Add observed vendor service UUIDs above before connecting.
              </p>
            ) : (
              deviceInfo.services.map((svc) => (
                <div key={svc.uuid} className="gatt-service">
                  <div className="gatt-uuid">
                    <strong>Service:</strong> {svc.uuid}
                  </div>
                  {svc.characteristics.map((ch) => (
                    <div key={ch.uuid} className="gatt-char">
                      <div className="gatt-uuid">{ch.uuid}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                        <span className="muted-note">
                          {[
                            ch.properties.read && 'read',
                            ch.properties.write && 'write',
                            ch.properties.writeWithoutResponse && 'writeNoResp',
                            ch.properties.notify && 'notify',
                            ch.properties.indicate && 'indicate',
                          ]
                            .filter(Boolean)
                            .join(', ') || 'no properties'}
                        </span>
                        {ch.properties.read && (
                          <button
                            type="button"
                            className="btn"
                            onClick={() => handleReadCharacteristic(svc.uuid, ch.uuid)}
                          >
                            Read
                          </button>
                        )}
                      </div>
                      {ch.lastReadHex !== null && (
                        <div className="gatt-uuid muted-note">
                          Hex: {ch.lastReadHex || '(empty)'}
                          {ch.lastReadText ? ` · "${ch.lastReadText}"` : ''}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
