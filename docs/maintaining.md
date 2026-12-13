# Maintaining the catalog

The public site is https://lgg.github.io/my-apps-recommendation/. Keep published source paths and the desktop catalog ID stable. There is one root README; this is the maintenance guide.

## Layout

- `packs/desktop.json`: manually curated Updainium v1 manifest. [Schema](https://github.com/lgg/Updainium/blob/master/site/catalog-schema.json), [example](https://github.com/lgg/Updainium/blob/master/site/example-catalog.json), [publisher guide](https://lgg.github.io/Updainium/catalogs/).
- `packs/ios.json`: manually curated AltStore Classic-compatible manifest. [Format](https://faq.altstore.io/developers/make-a-source). Keep full upstream version metadata and direct HTTPS IPA links; do not host or re-sign binaries here.
- `packs/android.json`: Obtainium export wrapper, with `apps` and `settings: null`. [Deep links](https://wiki.obtainium.imranr.dev/deep_links/). Never publish device-specific settings, tokens, or private app exports.
- `packs/upstreams.json`: optional reviewed external source packs. Each platform has a list of objects with `source` (HTTPS or repository-relative JSON path) and `ids` (explicit list of app IDs; iOS uses bundleIdentifier). No wildcard import. Empty lists mean no upstream sources. Example entry: `{"source":"https://publisher.example/source.json","ids":["com.example.app"]}` (illustrative only).
- `sources/`: generated public files. Clients consume flattened, native-format JSON; there is no assumption that a client follows nested upstream URLs.

## Rebuild

Use Python 3.11+. Run `python3 scripts/build_sources.py` from the repository root. Remote packs are fetched only during an explicit rebuild; `--check` compares the checked-in outputs without accessing external publishers unless `--fetch` is also supplied. For remote packs, run `python3 scripts/build_sources.py --fetch`, review every changed download URL, publisher identity and release version, then commit the outputs. A failed fetch, missing selected ID or conflicting duplicate aborts before output is written. Local sources must be under the repository root. Remote sources must be public, trusted HTTPS URLs with no credentials. Do not add a private URL or a publisher you do not trust.

Desktop external collection groups are intentionally not imported; create local collections that reference stable imported app IDs. Preserve variant IDs and select Windows/macOS architecture and provider per the schema. Identical duplicate records are deduplicated; conflicting IDs require explicit reconciliation. iOS external news and source-level Patreon settings are not merged; do not include restricted apps requiring such settings without publisher authorization. Android imports are one-time snapshots; existing tracked apps then check their own original release sources. For very large Android lists use the file import instead of a URI.

## Site and publishing

The site automatically selects iOS, Android, Windows or macOS; Windows and macOS share a single catalog filtered by Updainium. On iPadOS desktop mode, touch-capable Mac-like user agents are treated as iOS. Use a URL hash to override platform selection. QR codes encode the stable HTTPS JSON URLs, not device-specific URI schemes.

The site uses no analytics or third-party QR service. The Pages workflow validates the checked-in manifests, generates static QR SVGs and the PNG source icon, then deploys only the public assets. Enable GitHub Actions under Settings → Pages if repository permissions prevent initial automatic enablement. No upstream auto-refresh is scheduled by default; review changes before publishing. Native client acceptance still needs testing on actual devices. This is a first version, not an endorsement of any future application.
