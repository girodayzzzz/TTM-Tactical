# WARGRID native clients — 3.2 preview

Both clients use the existing HTTPS WARGRID civil-preparedness site, not Chrome extensions. Android starts immersive, with swipe-revealed system navigation and an exit confirmation. Windows starts fullscreen, F11 toggles and Escape restores the title bar; Alt+F4 exits. No GPS, camera, microphone, or background collection permission; only Android internet access.

All visible online clients refresh environmental sources in common ten-minute windows, with provider-specific timestamps and independent availability. This does not sync private workspace data between devices; each installation has a separate local browser profile. The dated country briefing is editorial, not a live feed. Native clients require internet on first launch. Android file import/export and runtime behavior require device testing; Android blob exports are not implemented in this preview. Windows requires the Evergreen WebView2 Runtime, even though the .NET executable is self-contained.

Build Android with JDK and Android SDK 35 / build-tools 35.0.0 using `bash native/android/build.sh`. Windows: `dotnet publish native/windows/WARGRID.csproj -c Release -r win-x64 --self-contained true`. CI builds and verifies the APK signature, packages the EXE, and publishes a prerelease with SHA-256 checksums on main. Android uses a freshly generated test signing key; uninstall/reinstall may be required for updates. Windows is unsigned (SmartScreen may warn). Neither build is production-certified or device-tested yet. Do not bypass device security warnings.

From the 3.5 web update onward, successful main-branch native builds publish a unique numbered prerelease with both APK and EXE and SHA-256 checksums. Native wrappers report their build number through an app identifier in the WebView user agent. The website checks for the latest complete official release and shows an update notice. Installation remains manual; preview signing is not upgrade-stable, and old 3.2 clients do not report a build. Production Android signing requires a privately managed persistent signing key, not a key committed to source control.

V6.2 adds a platform-specific update download button in the native-client update banner and an installed-build card in the download center. A visible, online client checks at startup and approximately every ten minutes, and can check manually. Existing system installation and signature requirements remain unchanged; no silent installation.

## Permanent signing (owner setup)

The pipeline can now sign production builds with a persistent Android PKCS#12 key and optionally a timestamped Microsoft-trusted Windows signature. PR builds use a disposable Android key and unsigned EXE. No signing credentials are used for pull requests.

### Android — free permanent signing, required for in-place updates

On an owner-controlled computer with Bash, JDK, OpenSSL and authenticated GitHub CLI, run `bash native/android/setup-signing.sh`. Use the provided secure-backup prompt and retain the encrypted keystore and its password in separate protected backups outside the repository. The script refuses to overwrite an existing configuration, generates a 3072-bit RSA key, sets the SHA-256 certificate fingerprint and required-signing flag, and uploads the keystore and password directly to GitHub Actions secrets. Do not use a disposable Codespace without taking the backup first. Do not share the private key in chat, source, logs or release assets.

The repository settings used are:

- Actions secrets: `WARGRID_ANDROID_KEYSTORE_B64`, `WARGRID_ANDROID_KEY_PASSWORD`
- Actions variables: `WARGRID_ANDROID_CERT_SHA256`, `WARGRID_ANDROID_SIGNING_REQUIRED=true`

If required configuration is missing or the actual signing certificate differs from the pinned fingerprint, the build fails rather than publishing a different key. If setup is interrupted, keep the original key files; complete the missing settings manually with `gh secret set` / `gh variable set` rather than generating another key. Older previews cannot generally upgrade in place to the first stable-key build: back up and verify local data before uninstalling an older APK. Subsequent builds must use the same key. Test on a device before relying on in-place updates.

### Windows — trusted public code signing

An Azure Artifact Signing account, completed identity validation, a Public Trust certificate profile, and an Entra workload identity federated to this repository's main branch are prerequisites. Grant the identity only the Artifact Signing Certificate Profile Signer role scoped to the profile. Configure these Actions variables: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `WARGRID_SIGNING_ENDPOINT`, `WARGRID_SIGNING_ACCOUNT`, `WARGRID_SIGNING_PROFILE`. Finally set `WARGRID_WINDOWS_SIGNING_REQUIRED=true`. The main workflow then signs the Windows release EXE via OIDC and validates its trusted, timestamped Authenticode signature; a signing failure blocks publication. Until the verified service is configured, the EXE remains an unsigned preview. Signing does not guarantee immediate SmartScreen reputation.

- [Microsoft Artifact Signing setup](https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart)
- [Android app signing guide](https://developer.android.com/studio/publish/app-signing)
