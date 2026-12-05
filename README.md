# WARGRID / TTM Tactical

Global preparedness & information workspace, V6.4 Focus Edition preview.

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

This is not an official warning system or certified emergency tool. Native preview APK and EXE downloads are available; upgrade-stable signing, malware scanning, external-provider checks and real-device acceptance testing remain required before a production-native release.

### Native clients (3.2 preview)

See [native client documentation](native/README.md) and [official releases](https://github.com/girodayzzzz/TTM-Tactical/releases). Android APK and Windows x64 EXE use the same hosted interface and coordinated 10-minute environmental update windows.

### Dedicated workspace screens (3.3)

Each module has its own shareable `?view=...` URL with browser history and mobile navigation. All screens share the same data refresh session and local workspace, so switching between them does not reload feeds or reset selections.

### Personal tools (3.4)

Notebook (create, edit, search and delete notes), local monthly calendar, device/world clock with manual IANA time zone and UTC comparison, and public internet radio. Journal/calendar/timezone are included in backwards-compatible workspace backups; they are not encrypted and must not contain confidential information. Audio streams use broadcaster-published HTTPS URLs; other broadcasters open their official sites. Radio is not an RF receiver. Scenic weather cameras can be searched by source/location, and official road information sites are linked for civil travel awareness. All modules run in the same web, Android and Windows workspace; internet radio and live environmental feeds require connectivity.

### V4.0 Field Preparedness

Ten new routed modules: emergency quick access, offline guidance/cache check/print, first-aid reminders, static coarse global relief, NOAA planetary geomagnetic observations, household equipment maintenance, civil preparedness quiz, low-power network pause, local encrypted note vault, and language settings. English/Slovenian/German navigation, key labels, and new guidance are supported; existing dynamic data/status and some older content remain English. The vault uses Web Crypto AES-GCM with a PBKDF2-SHA256-derived key (600,000 iterations), per-vault random salt, unique IV per save, and explicit lock; it is not a certified cryptographic product. Encrypted vault backup is separate from the ordinary unencrypted workspace backup. No passphrase recovery. Low-power mode is an app preference, not an OS power or safety guarantee. Civil preparedness guidance is not certified emergency advice; follow authorities. Global relief is static, world-scale educational imagery, not a navigation/surveillance map.

### V5 Hybrid Edition

Unified graphite, field-olive and mint interface, route-specific icons, a responsive collapsible menu, local module search, and a UTC header clock. All 30 routes are retained; existing workspace data and provider refresh behavior are unchanged. Browser layout checks cover 320, 390, 768 and 1440 pixel widths. Native preview clients display this same hosted interface with matching shell colors.

### V6 Focus Edition

Four additional workspaces: Focus Console (local favorites and amber/compact preferences), world environmental events (USGS M4.5+, NASA EONET and GDACS, 24/48-hour windows, 15-degree count cells; source records may duplicate), timestamped household field log (workspace backup), and local diagnostics. All new modules share the existing refresh cycle; no background operation. Coarse natural hazard records may be cached temporarily on-device; exact locations and provider titles are not retained. Country humanitarian context is separately dated, not a live incident feed. Land outline: Natural Earth public-domain 1:110m.

### V6.1 Readiness desk

A local, original civil preparedness board with fixed household task templates, optional review dates and three status columns. Task state is included in normal workspace backups without breaking older backups. A separate on-device history stores only aggregate public-source availability counts after refresh cycles (maximum 60 snapshots within seven days), with manual capture and clear. No external integration, sensor ingestion, asset control, private network data or telemetry.

### V6.2 data quality, map filters and native update center

Rule-based public natural-source audit shows input, accepted, excluded, repeated IDs and 48-hour eligibility, without storing raw records or providing truth/accuracy scores. World map retains 15-degree aggregation, with natural-hazard category, source/time filters, grid and count toggles, and provider record category counts. Native clients get a platform-matched update download link and installed build information. Updates require user initiation and system installation; preview signing restrictions remain.

### V6.3 native signing readiness

Optional persistent Android APK signing with certificate fingerprint checking and Microsoft Artifact Signing support for Windows. Activation requires owner-managed credentials; until then the builds remain previews. See native/README.md.

### V6.4 geography and scenic viewing

World events uses a bundled, generalized Natural Earth 1:110m administrative geography layer (v5.1.2; 177 geometries), with regional map views, optional geographical labels and borders and 24h/48h/7-day natural-hazard windows. Boundaries are illustrative, not navigation or endorsement; no incident-level conflict or protest data. Made with Natural Earth, public domain: https://www.naturalearthdata.com/about/terms-of-use/. Input data: https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_admin_0_countries.geojson.

Scenic camera center has country/search filters, refresh and enlarged viewer, plus official provider links when external embedding is not confirmed. No CCTV harvesting. SkylineWebcams permits its official refreshed image embed but restricts external live streams to the camera owner. NPS imagery endpoints returned HTTP 403 from the verification environment for additional Glacier views; only provider links were added for them. Skyline landscape page is linked because the official embed code could not be retrieved; ARSO Bovec returned an explicit image-unavailable placeholder and was not added.
