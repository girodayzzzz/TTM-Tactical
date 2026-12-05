# WARGRID / TTM Tactical

Global preparedness & information workspace, V3 Cyber Edition preview.

**Web app:** https://girodayzzzz.github.io/TTM-Tactical/

- Offline-capable PWA for desktop and mobile; install via a compatible browser.
- Global NASA MODIS overview imagery (on demand, dated, not real-time).
- Selected country-level conflict and civil-crisis background dated 2026-12-05 with source links; no live conflict or protest locations.
- NASA EONET natural-event listing and city-based worldwide Open-Meteo weather forecasts, on demand.
- Local checklist, supplies inventory, non-sensitive notes, validated JSON backups, and official emergency information links.

## Development

No build dependencies. Run `python3 -m http.server 8000` and open `http://localhost:8000/`. Run `node --test tests/*.test.cjs` and `python3 tests/static_check.py`. The service worker requires HTTPS or localhost. The service worker updates the shared web app shell; reload or close and reopen installed app windows to see new versions.

Live center: two direct NOAA weather satellite images, eight public scenic snapshots (ARSO and NPS), NASA daily global imagery, EONET natural events, USGS M4.5+ earthquakes, and selected city weather. Refresh every ten minutes while visible/online; pause manually. Fetch failure and stale provider timestamps are displayed, not treated as current data. Local briefs remain dated until independently reviewed; ReliefWeb reports require approved API appname.

External providers require internet and may be unavailable. Weather API is for preview/non-commercial use under provider terms; verify licensing before commercial publication. No automated collection of personal information or precise user location. Device data is not encrypted; do not store sensitive details. Backups are plain JSON.

This is not an official warning system or certified emergency tool. No native APK or Windows installer is released. Native packaging, signing, malware scanning, external-provider checks, and real-device acceptance testing remain required before a production-native release.

### Native clients (3.2 preview)

See [native client documentation](native/README.md) and [official releases](https://github.com/girodayzzzz/TTM-Tactical/releases). Android APK and Windows x64 EXE use the same hosted interface and coordinated 10-minute environmental update windows.

### Dedicated workspace screens (3.3)

Each module has its own shareable `?view=...` URL with browser history and mobile navigation. All screens share the same data refresh session and local workspace, so switching between them does not reload feeds or reset selections.

### Personal tools (3.4)

Notebook (create, edit, search and delete notes), local monthly calendar, device/world clock with manual IANA time zone and UTC comparison, and public internet radio. Journal/calendar/timezone are included in backwards-compatible workspace backups; they are not encrypted and must not contain confidential information. Audio streams use broadcaster-published HTTPS URLs; other broadcasters open their official sites. Radio is not an RF receiver. Scenic weather cameras can be searched by source/location, and official road information sites are linked for civil travel awareness. All modules run in the same web, Android and Windows workspace; internet radio and live environmental feeds require connectivity.
