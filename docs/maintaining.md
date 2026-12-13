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

The site uses no analytics or third-party QR service. The Pages workflow validates the checked-in manifests, generates static QR SVGs and the PNG source icon, then deploys only the public assets. Enable GitHub Actions under Settings → Pages if repository permissions prevent initial automatic enablement. iOS refresh runs daily at 03:37 UTC and can also be started manually. The workflow retains the last published site if a required upstream fails. Android package identity discovery uses publisher APK metadata on a catalog build, not a daily version poll. Snapshot commits made by the workflow use the repository token and deploy in the same run. Native client acceptance still needs testing on actual devices. This is a first version, not an endorsement of any future application.

## Custom collections

Android selections are filtered in the browser, exported as native Obtainium JSON, or imported through the bulk deep link when short enough. Long links use file import. Share URLs carry explicit app identities, not positional indices. Termux and Termux Launcher are mutually exclusive. Track-only entries retain their Play Store links in the dialog. iOS uses one shared source; unavailable candidates are shown in the dialog, not fabricated as installable entries. All iOS app cards use local glass SVG glyphs and short presentation descriptions defined in `collections.js`, keyed by bundle ID (or candidate name when unavailable). Add matching metadata when curating a new app; release versions and installability stay separate from the description. The search indexes descriptions and availability reasons. The public source JSON and install links are unchanged by this presentation layer. Windows/macOS filtering and JSON export are client-side; current Updainium versions only accept an ordinary public HTTPS catalog and review selected entries in the manager. A persistent filtered native subscription requires a future client change or dynamic endpoint. No cloud worker or personal data store is used.

The iOS close button runs its two-strike sequence once per pointer entry, then uses staggered CSS-only stress loops for the cross, pressure waves, crack highlights and hover chips. Pointer leave/cancel and dismissal capture the current computed frame before changing state. Reduced Motion disables the stress animation; no recurring JavaScript timers are used.

Main-screen glass actions use delegated native click feedback: a local optical contact ring and elastic rebound, plus a bounded traveling impulse in the existing ambient mesh. Keyboard activation uses the button center; touch uses the contact coordinates. The effect does not delay navigation or alter modal-specific animations. Reduced Motion disables it.

On desktop (>700px), the main console reserves the largest natural panel height using transient inert measurement clones with the same action specifications as the live platform. Width and font changes trigger remeasurement; mobile remains content-sized. Contact sparks use randomized angular paths with bounded, dimmed highlights and preserve the original touch flash.

Android uses the same desktop grid as Windows/macOS, reserving the note row with an invisible aria-hidden placeholder; it is removed from mobile layout. Contact impulses now emit short, faster connected ambient particle strips along randomized angular routes, sharing the existing mesh topology and refraction rather than painting separate beams. A small independent contact budget bounds extra particles.

Empty areas of the main console have a separate self-healing fracture interaction. A primary press draws a randomized, edge-aware local crack network; holding 250/720 ms adds branches, with optional pen-pressure acceleration. Release retracts the live crack and shard frames; drag, cancel, resize, visibility and reduced-motion/transparency changes safely stop the interaction. At most three temporary, non-interactive overlays coexist; normal controls retain their existing press effects.

Fracture impacts use a damped whole-console rebound, including its contents, with lens geometry refreshed only during motion. Quick taps are capped to a local radius; holding extends already-visible roots from their tips in two bounded stages. Root count, micro-kinks, branches and irregular connecting facets vary per press. Pen pressure can advance the same stages; a mouse uses hold duration, not a fictitious pressure measurement.

Fracture directions sample the complete usable angular field, reserving opposing directions when glass is available on both sides, including clicks near horizontal edges. Recoil scales by hold stage (24%, 45%, 100% of the original full impact); strong holds retain the pronounced response.
