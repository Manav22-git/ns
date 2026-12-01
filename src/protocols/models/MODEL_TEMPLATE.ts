import type { WatchFaceDocument } from '../../editor/editorTypes';
import type { FaceCompileResult } from '../../export/faceCompiler';

export interface NoiseModelProtocol {
  /** Unique identifier, e.g. 'colorfit-pro-4-v1' */
  modelId: string;
  /** Exact marketing name and model number from hardware identification */
  marketingName: string;
  /** Exact firmware version(s) verified against */
  verifiedFirmware: string;
  /** Must remain false until real BLE capture + repeated transfer verification succeeds */
  verified: boolean;
  /** Human-readable status note */
  statusNote: string;
  /** Verified target display dimensions */
  targetWidth?: number;
  targetHeight?: number;
  /** Verified GATT service and characteristic UUIDs */
  serviceUuid?: string;
  writeCharacteristicUuid?: string;
  notifyCharacteristicUuid?: string;
  compileFace: (doc: WatchFaceDocument) => FaceCompileResult;
}
