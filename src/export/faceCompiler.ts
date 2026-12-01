import type { WatchFaceDocument } from '../editor/editorTypes';
import { getVerifiedProtocolForModel } from '../protocols';

export type FaceCompileResult =
  | {
      supported: true;
      modelId: string;
      fileExtension: string;
      binary: Uint8Array;
    }
  | {
      supported: false;
      reason: string;
    };

/**
 * Compiles a WatchFaceDocument into a hardware-specific binary watch-face file.
 *
 * STRICT HARDWARE POLICY:
 * Binary watch-face compilation is intentionally blocked until an exact Noise
 * model, firmware, pixel format, container header, and checksum are verified
 * and registered in src/protocols/.
 */
export function compileWatchFaceBinary(
  doc: WatchFaceDocument,
  modelId: string | null
): FaceCompileResult {
  if (!modelId) {
    return {
      supported: false,
      reason:
        'No verified Noise watch model is selected. PNG preview export is available, but binary watch-face compilation requires a verified model specification.',
    };
  }

  const protocol = getVerifiedProtocolForModel(modelId);
  if (!protocol || !protocol.verified) {
    return {
      supported: false,
      reason: `Direct watch-face compilation for "${modelId}" is not supported yet: hardware dimensions, pixel format, binary header, and checksums are unverified.`,
    };
  }

  return protocol.compileFace(doc);
}
