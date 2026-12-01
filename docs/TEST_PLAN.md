# Test Plan

## 1. Automated Unit & Component Tests (`npm run test:run`)

- **History (`tests/history.test.ts`)**: push, undo, redo, max-depth bounding, reset.
- **Image Transforms (`tests/imageTransforms.test.ts`)**: cover/contain scale math, clamping, rotation normalization.
- **Local Project Store (`tests/projectStore.test.ts`)**: localStorage save/load/clear, JSON serialization/parsing, invalid document rejection.
- **BLE Browser Support (`tests/browserSupport.test.ts`)**: insecure context rejection, iOS Safari detection, missing `navigator.bluetooth`, supported Chrome detection.
- **Safe BLE Client (`tests/bleClient.test.ts`)**: optional service UUID parsing, hex/ASCII formatting, mocked GATT connect/discover/read/disconnect without any write calls.
- **App Integration (`tests/App.test.tsx`)**: renders studio, verifies Install button is disabled, verifies theme toggle and overlay creation.

## 2. Manual Browser & Hardware Verification

1. **Desktop Chrome (HTTPS or `http://localhost`)**:
   - Import a local photo (JPEG/PNG/WebP), pan/zoom/rotate, add time/date/label/shape overlays, undo/redo, save locally, reload page and confirm persistence, export PNG preview, export/import project JSON.
   - Click **Select Watch**, pair with watch, verify GATT service discovery and safe read-only characteristic inspection, then **Disconnect**.
2. **Android Chrome**:
   - Repeat editor and Web Bluetooth connect/disconnect flow over HTTPS.
3. **Unsupported Browsers (e.g. iOS Safari / Firefox)**:
   - Verify editor and PNG export work normally and Web Bluetooth panel displays a clear unsupported-browser notice without crashing.
4. **Error & Edge Cases**:
   - Invalid file upload, oversized (>20 MB) image, cancelled Bluetooth permission prompt, out-of-range disconnect.
