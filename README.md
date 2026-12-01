# Noise Custom Watch Face Studio

A local-first, zero-cost browser watch-face designer and safe Web Bluetooth (BLE) GATT discovery tool for the **Noise ColorFit Pro** family.

> **Important Compatibility Notice:**
> Direct watch-face installation is **currently disabled** because the exact ColorFit Pro generation, firmware, display dimensions, binary file format, and BLE upload protocol are not yet verified. The studio provides a complete local watch-face editor, PNG preview export, project JSON save/load, and read-only Web Bluetooth GATT inspection.

## Features

- **100% Local Editor (Phase 1):**
  - Import photos from your device (processed strictly in the browser; never uploaded).
  - Crop, zoom, rotate, and drag-to-reposition photos on the watch canvas.
  - Preview presets (clearly marked as unverified hardware dimensions) with rounded-rect and circular bezel previews.
  - Customizable overlays: Time (24h/12h), Date, custom text labels, shapes (rectangle, circle, ring), and color tint overlay.
  - Undo/Redo (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`), Reset, local browser storage persistence, and Project JSON export/import.
  - Local PNG preview export.
- **Safe Web Bluetooth Discovery (Phase 2):**
  - Feature-detects `navigator.bluetooth` and secure context (`HTTPS` or `localhost`).
  - Explicit user-initiated device selection (`Select Watch`), connect/disconnect, primary GATT service & characteristic discovery, and read-only characteristic inspection.
  - **No undocumented BLE writes** and **no fake installation progress or success states**.

## Local Setup & Commands

```bash
npm install
npm run dev        # Start local Vite dev server (http://localhost:5173)
npm run typecheck  # Run TypeScript type checking
npm run test:run   # Run Vitest unit & component tests
npm run build      # Typecheck and build static bundle to dist/
```

## Browser Requirements

- **Editor & PNG Export:** Any modern desktop or mobile browser.
- **Web Bluetooth Discovery:** Requires a secure context (`https://` or `http://localhost`) on a supporting browser such as **Desktop Chrome** or **Android Chrome**.
- **iOS Safari:** Web Bluetooth is not supported; the editor and PNG export remain available with a clear unsupported-BLE notice.

## Project Documentation

- [Hardware Identification Checklist](docs/HARDWARE_IDENTIFICATION.md)
- [BLE Protocol Notes](docs/BLE_PROTOCOL_NOTES.md)
- [Test Plan](docs/TEST_PLAN.md)
- [Protocols Directory Guide](src/protocols/README.md)
- [Third-Party Notices](THIRD_PARTY_NOTICES.md)

## Privacy

- All image editing and PNG generation occur locally in your browser.
- No backend, database, user account, analytics, or telemetry is used.
