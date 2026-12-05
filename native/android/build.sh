#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Android SDK required}}"
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-35/android.jar"
OUT="$PWD/build"
mkdir -p "$OUT/classes" "$OUT/dex" "$OUT/res"
"$BT/aapt2" compile --dir res -o "$OUT/res/resources.zip"
BUILD_NUMBER="${GITHUB_RUN_NUMBER:-0}"
[[ "$BUILD_NUMBER" =~ ^[0-9]+$ ]] || exit 1
"$BT/aapt2" link --version-code "$((100000+BUILD_NUMBER))" --version-name "1.0.$BUILD_NUMBER" -I "$JAR" --manifest AndroidManifest.xml -o "$OUT/unsigned.apk" "$OUT/res/resources.zip"
javac --release 8 -classpath "$JAR" -d "$OUT/classes" $(find src -name '*.java')
"$BT/d8" --min-api 26 --lib "$JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q "$OUT/unsigned.apk" classes.dex)
"$BT/zipalign" -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
# Never put signing material in the build directory or published artifacts.
umask 077
SIGN_DIR="$(mktemp -d)"
trap 'rm -rf "$SIGN_DIR"' EXIT
MODE=preview
if [[ -n "${WARGRID_ANDROID_KEYSTORE_B64:-}" || -n "${WARGRID_ANDROID_KEY_PASSWORD:-}" || -n "${WARGRID_ANDROID_CERT_SHA256:-}" || "${WARGRID_ANDROID_SIGNING_REQUIRED:-}" == true ]]; then
  : "${WARGRID_ANDROID_KEYSTORE_B64:?Missing signing keystore}"
  : "${WARGRID_ANDROID_KEY_PASSWORD:?Missing signing password}"
  : "${WARGRID_ANDROID_CERT_SHA256:?Missing expected certificate digest}"
  [[ "$WARGRID_ANDROID_CERT_SHA256" =~ ^[a-fA-F0-9]{64}$ ]] || { echo 'Invalid expected certificate digest'; exit 1; }
  printf '%s' "$WARGRID_ANDROID_KEYSTORE_B64" | base64 --decode > "$SIGN_DIR/key.p12"
  export WARGRID_SIGN_PASSWORD="$WARGRID_ANDROID_KEY_PASSWORD"
  ALIAS=wargrid
  MODE=stable
else
  export WARGRID_SIGN_PASSWORD="$(openssl rand -hex 32)"
  ALIAS=preview
  keytool -genkeypair -keystore "$SIGN_DIR/key.p12" -storetype PKCS12 -storepass:env WARGRID_SIGN_PASSWORD -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=WARGRID Preview"
fi
"$BT/apksigner" sign --ks "$SIGN_DIR/key.p12" --ks-key-alias "$ALIAS" --ks-pass env:WARGRID_SIGN_PASSWORD --key-pass env:WARGRID_SIGN_PASSWORD --out "$OUT/WARGRID-Android-preview.apk" "$OUT/aligned.apk"
REPORT="$("$BT/apksigner" verify --verbose --print-certs "$OUT/WARGRID-Android-preview.apk")"
printf '%s\n' "$REPORT"
if [[ "$MODE" == stable ]]; then
  ACTUAL="$(printf '%s\n' "$REPORT" | sed -n 's/^Signer #1 certificate SHA-256 digest: //p')"
  [[ "${ACTUAL,,}" == "${WARGRID_ANDROID_CERT_SHA256,,}" ]] || { echo 'Signing certificate mismatch; refusing release'; exit 1; }
fi
"$BT/zipalign" -c 4 "$OUT/WARGRID-Android-preview.apk"
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then printf 'mode=%s\n' "$MODE" >> "$GITHUB_OUTPUT"; fi
