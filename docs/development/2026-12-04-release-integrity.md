# Release integrity — 2026-12-04

Use `python tools/verify_release.py ARTIFACT SHA256` with a digest obtained through a trusted independent channel. Exit codes: 0 match, 1 mismatch, 2 invalid digest or unreadable file. Never install on mismatch. A matching digest does not establish authenticity or malware freedom; signed releases and scanning remain required.

Local CLI exercised with known SHA-256 of abc, wrong digest, invalid digest and missing file. No binaries released. Five earlier PRs remain open; required branch protection and CI verification unavailable, so no merges attempted.
