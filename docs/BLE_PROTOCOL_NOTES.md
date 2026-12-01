# BLE Protocol Notes (Phase 3)

> **Status:** Unverified / Not yet captured.
> Do **not** hardcode UUIDs, command bytes, packet sizes, or checksums from unrelated Noise models.

## Safety & Verification Policy

1. Only observe legitimate watch-face transfers performed by the official NoiseFit app using your own watch and phone.
2. Do not send undocumented write commands to the watch.
3. Document every field below from repeated, reproducible captures before enabling a model protocol in `src/protocols/`.

## Protocol Specification Template

- **Confirmed Model & Firmware:** _TBD_
- **Target Image Format:** _TBD_ (width × height, pixel encoding e.g. RGB565/PNG, compression, byte order)
- **Watch-Face Container / Header:** _TBD_
- **GATT Service UUID:** _TBD_
- **Write Characteristic UUID & Mode:** _TBD_ (`write` vs `writeWithoutResponse`)
- **Notify / Indicate Characteristic UUID:** _TBD_
- **Command Sequence:**
  1. Handshake / start-transfer command: _TBD_
  2. Metadata / header packet: _TBD_
  3. Data chunk framing, MTU/chunk size, sequence numbering: _TBD_
  4. Checksum / CRC algorithm: _TBD_
  5. Finalize / commit command & watch acknowledgement: _TBD_
- **Error / Retry / Cancel Behaviour:** _TBD_

## Reference Links (For Context Only — Do Not Assume Compatibility)

- MDN Web Bluetooth API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API
- Noise ColorFit Pro 4 BLE research (sleep features only; not proof of face upload): https://github.com/garvitnxtdoor/noise-colorfit-ble-reverse-engineering
- Independent NoiseFit watch-face sender (model-specific; compatibility must be verified): https://github.com/riviangeralt/NoiseFitWatchfaceSender
