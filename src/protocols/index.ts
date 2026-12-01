import type { NoiseModelProtocol } from './models/MODEL_TEMPLATE';

/**
 * Registry of Noise watch-face protocols.
 *
 * IMPORTANT:
 * Do NOT add unverified protocols or copy UUIDs/commands from other Noise models.
 * A protocol may only be marked `verified: true` after Phase 0 hardware
 * identification and Phase 3 BLE traffic verification on the exact model/firmware.
 */
const REGISTERED_PROTOCOLS: NoiseModelProtocol[] = [];

export function listRegisteredProtocols(): NoiseModelProtocol[] {
  return [...REGISTERED_PROTOCOLS];
}

export function getVerifiedProtocolForModel(modelId: string): NoiseModelProtocol | null {
  const match = REGISTERED_PROTOCOLS.find((p) => p.modelId === modelId);
  if (!match || !match.verified) return null;
  return match;
}
