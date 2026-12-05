#!/usr/bin/env bash
# Run on an owner-controlled computer, never in CI. Keep the resulting directory backed up securely.
set -euo pipefail
umask 077
REPO=girodayzzzz/TTM-Tactical
KEY_DIR="${1:-$HOME/.wargrid-signing}"
for cmd in gh keytool openssl base64; do command -v "$cmd" >/dev/null || { echo "Missing $cmd"; exit 1; }; done
gh auth status >/dev/null 2>&1 || { echo 'Log in with gh auth login first.'; exit 1; }
# Refuse to replace any existing signing setup, including a partial one.
SECRETS="$(gh secret list -R "$REPO")"
VARIABLES="$(gh variable list -R "$REPO")"
if grep -Eq '^WARGRID_ANDROID_(KEYSTORE_B64|KEY_PASSWORD)[[:space:]]' <<< "$SECRETS" ||
   grep -Eq '^WARGRID_ANDROID_(CERT_SHA256|SIGNING_REQUIRED)[[:space:]]' <<< "$VARIABLES"; then
  echo 'A signing setup already exists or is partial. Do not rotate the key; recover the existing backups and configuration.' >&2
  exit 1
fi
mkdir -m 700 -- "$KEY_DIR" || { echo 'Signing directory already exists; refusing to overwrite.'; exit 1; }
KEY_DIR="$(cd "$KEY_DIR" && pwd)"
openssl rand -hex 32 > "$KEY_DIR/password.txt"
keytool -genkeypair -keystore "$KEY_DIR/wargrid.p12" -storetype PKCS12 -storepass:file "$KEY_DIR/password.txt" -alias wargrid -keyalg RSA -keysize 3072 -validity 10950 -dname 'CN=WARGRID'
keytool -exportcert -keystore "$KEY_DIR/wargrid.p12" -storepass:file "$KEY_DIR/password.txt" -alias wargrid -file "$KEY_DIR/certificate.der"
FINGERPRINT="$(openssl dgst -sha256 -r "$KEY_DIR/certificate.der" | cut -d ' ' -f 1)"
printf '%s\n' "$FINGERPRINT" > "$KEY_DIR/certificate.sha256"
echo "Back up the encrypted keystore AND password securely before continuing: $KEY_DIR"
read -r -p 'Type BACKUP to upload signing secrets to the private GitHub secret store: ' answer
[[ "$answer" == BACKUP ]] || { echo 'Stopped. The key is still stored locally.'; exit 1; }
gh variable set WARGRID_ANDROID_SIGNING_REQUIRED -R "$REPO" --body true
gh variable set WARGRID_ANDROID_CERT_SHA256 -R "$REPO" --body "$FINGERPRINT"
base64 < "$KEY_DIR/wargrid.p12" | tr -d '\r\n' | gh secret set WARGRID_ANDROID_KEYSTORE_B64 -R "$REPO"
tr -d '\r\n' < "$KEY_DIR/password.txt" | gh secret set WARGRID_ANDROID_KEY_PASSWORD -R "$REPO"
echo 'Stable key configured. Run WARGRID native previews from main to publish a signed build.'
echo 'Never commit or share the keystore or password. Retain your secure backup.'
