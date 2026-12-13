# iOS Shortcuts — implementation notes

## Build and sign

- Generate `.shortcut` binary plists with Python `plistlib`, based on real exports from the target iOS version. Preserve action identifiers and parameter structure; replace app URLs and action UUIDs as needed.
- Build on GitHub Actions `ubuntu-latest` or in a Linux container with Python 3. No macOS runner or local Apple Account is required for generation.
- Remote signing: [Shortcuty Sign](https://sign.shortcuty.app/) ([API documentation](https://github.com/Shortcuty/Signing-Server-API-Documentation)). POST raw plist bytes to `https://sign.shortcuty.app/api/v1/sign?response=json`, `Content-Type: application/octet-stream`, `X-Filename: example.shortcut`. Decode the returned base64, verify AEA1 header, size, mode `anyone` and reported SHA-256 hashes. Handle 429/503 with bounded retries.
- Verified in a real Linux CI run: seven generated shortcuts signed successfully without an API key or Apple login. Availability and rate limits may change. Apple's own `shortcuts sign` on a clean macOS Intel runner failed because iCloud was not signed in; a paid developer membership is not the issue.
- Remote signing sends workflow contents to a third party. Never include secrets or publish device-specific identifiers in this public catalog.

## Packaging and installation

- Bundle signed `.shortcut` files, PNG Home Screen icons, a manifest mapping exact command names to icons, and brief installation instructions in a ZIP. Keep shortcut glyph/color metadata separate from custom Home Screen PNGs.
- On iOS 18, native **Add Shortcut to Home Screen** can be used in a batch helper: [example](https://matthewcassinelli.com/shortcuts/batch-add-to-home-screen-from-folder/). Prefer exact-name matching and explicit confirmation over ordering alone. Import commands first; do not promise silent installation or automatic folder assignment without device validation.
- Optional Web Clip `.mobileconfig` can embed icons and `shortcuts://run-shortcut?name=...` links, but custom-scheme behavior must be tested on-device. Prefer native Home Screen actions; avoid unnecessary configuration profiles.
- Signing and plist validation are verified; successful import, folder organization, Home Screen icon installation and app launch remain separate on-device acceptance checks.
