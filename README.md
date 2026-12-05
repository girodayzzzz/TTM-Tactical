# WARGRID / TTM Tactical

Global preparedness & information workspace, V2 premium preview.

**Web app:** https://girodayzzzz.github.io/TTM-Tactical/

- Offline-capable PWA for desktop and mobile; install via a compatible browser.
- Global NASA MODIS overview imagery (on demand, dated, not real-time).
- Selected country-level conflict and civil-crisis background dated 2026-12-05 with source links; no live conflict or protest locations.
- NASA EONET natural-event listing and city-based worldwide Open-Meteo weather forecasts, on demand.
- Local checklist, supplies inventory, non-sensitive notes, validated JSON backups, and official emergency information links.

## Development

No build dependencies. Run `python3 -m http.server 8000` and open `http://localhost:8000/`. Run `node --test tests/core.test.cjs` and `python3 tests/static_check.py`. The service worker requires HTTPS or localhost. After an update, close all app tabs then reopen to activate the new offline cache.

External providers require internet and may be unavailable. Weather API is for preview/non-commercial use under provider terms; verify licensing before commercial publication. No automated collection of personal information or precise user location. Device data is not encrypted; do not store sensitive details. Backups are plain JSON.

This is not an official warning system or certified emergency tool. No native APK or Windows installer is released. Native packaging, signing, malware scanning, external-provider checks, and real-device acceptance testing remain required before a production-native release.
