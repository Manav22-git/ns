# Hardware Identification Checklist (Phase 0)

Before implementing any BLE watch-face upload or binary file compiler, record the **exact** hardware and software details of the target Noise watch. Do not assume different generations of the Noise ColorFit Pro family share a protocol or display resolution.

## Watch Details

| Field | Value | Where to Find |
| --- | --- | --- |
| Exact Marketing Name | Noise ColorFit Victor | Box / NoiseFit app |
| Model Number | `NSW-125` | Watch Settings -> About / Rear label |
| Serial Number | `SWCFV0847191` | Watch Settings -> About / Rear label |
| Bluetooth Advertised Name | `colorfit victor_C4EF` | BLE scan / Chrome chooser |
| Bluetooth MAC Address | `0E:0B:7A:A9:C4:EF` | Watch Settings -> About / NoiseFit app |
| Firmware Version | _TBD_ | Watch Settings -> About / NoiseFit app |
| NoiseFit App Version | _TBD_ | Phone App Store / App Info |
| Display Resolution (px) | _TBD_ | Official specs / verified face asset |
| Display Shape | _TBD_ (Rect / Round) | Physical watch |

## Test Environment

| Field | Value |
| --- | --- |
| Phone OS & Version | _TBD_ (e.g. Android 14) |
| Mobile Browser & Version | _TBD_ (e.g. Chrome for Android) |
| Desktop OS & Browser | _TBD_ (e.g. macOS + Chrome) |

## Baseline GATT Inventory (Read-Only)

Use nRF Connect (or the Studio's **Watch Connection (Safe BLE)** panel) to record:
- Advertised local name and manufacturer data
- Discovered primary GATT Service UUIDs
- Discovered Characteristic UUIDs and properties (`read`, `write`, `writeWithoutResponse`, `notify`, `indicate`)
- Standard Device Information (`0x180a`) values if exposed
