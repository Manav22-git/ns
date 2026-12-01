# Noise Watch Protocols

This directory is reserved for **model-specific, evidence-backed** BLE watch-face protocols.

## Rules

1. **No guessing**: Do not invent UUIDs, command opcodes, packet sizes, checksums, pixel formats (e.g. RGB565 vs PNG/RLE), or binary headers.
2. **No cross-model assumptions**: Noise ColorFit Pro, Pro 2, Pro 3, Pro 4, Pro 5, and Pro 6 do not necessarily share a watch-face protocol or display resolution.
3. **Verification required**: A protocol file copied from `models/MODEL_TEMPLATE.ts` must keep `verified: false` until:
   - Exact watch model number and firmware version are recorded in `docs/HARDWARE_IDENTIFICATION.md`.
   - Observed BLE exchanges from the user's own watch and official NoiseFit app are documented in `docs/BLE_PROTOCOL_NOTES.md`.
   - Repeated watch-face uploads succeed and are independently verified on the target hardware.
