# WARGRID development log

## 2026-12-04 — Offline cache isolation
- Scope cache names to the application registration and restrict interception to known shell assets.
- Local Node syntax and mocked service-worker checks passed: precache, scoped cleanup, unrelated request bypass, offline fallback.
- Baseline CI PR #1 reported successful workflow; required branch protection and complete security checks not verified. No merge performed.
- Legacy unscoped cache intentionally left untouched to avoid deleting other applications' data.
- Browser/device tests, malware scanning, native builds and deployment remain unverified.

## 2026-12-05 — V2 premium preview
- Responsive dashboard, dated country crisis summaries and source directory, full-world NASA GIBS overview, NASA EONET natural-event list, and Open-Meteo city forecasts.
- Expanded readiness checklist, inventory, local planning notes, validated backup import/export and confirmed reset. Explicit local-storage and provider failure states.
- Scoped offline cache includes all local shell assets, including icon and data. No background polling or external data caching.
- No native installers or claims of emergency certification; external calls are opt-in and fail visibly.

## 2026-12-05 — V3 Cyber Edition
- New shield/globe identity with SVG and installable PNG icons. Responsive black/cyan workspace and source monitor.
- Direct NOAA GOES-East/West 678-pixel full-disk imagery, eight official scenic weather camera views, NASA global daily imagery and USGS recent earthquakes. All sources independently probed; availability remains provider-dependent.
- Automatic visible-page 10-minute refresh, pause/resume, manual refresh, selected-city weather, and stale status. No background tracking or automated armed-conflict monitoring.
- Unified PWA web shell; native APK/EXE remain unpublished. ReliefWeb approved API identifier is not configured.
- V3.1 cache fix: versioned shell/manifest asset URLs avoid stale V2 CSS or icons from browser/CDN caches. Scoped navigations use network first and fall back to the offline shell.
