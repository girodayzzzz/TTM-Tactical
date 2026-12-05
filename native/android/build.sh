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
keytool -genkeypair -keystore "$OUT/preview.jks" -storepass android -keypass android -alias preview -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=WARGRID Preview"
"$BT/apksigner" sign --ks "$OUT/preview.jks" --ks-pass pass:android --key-pass pass:android --out "$OUT/WARGRID-Android-preview.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT/WARGRID-Android-preview.apk"
"$BT/zipalign" -c 4 "$OUT/WARGRID-Android-preview.apk"
