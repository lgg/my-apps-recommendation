<div align="center">
  <img src="assets/icon.svg" width="120" alt="LGG Recommended Apps">

  # LGG Recommended Apps

  A curated collection of apps across your devices.

  [**Open the catalog →**](https://lgg.github.io/my-apps-recommendation/) · [Follow me on GitHub](https://github.com/lgg)
</div>

## Sources

| Platform | Manager | Source |
| --- | --- | --- |
| iOS | AltStore Classic, LiveContainer | [JSON](https://lgg.github.io/my-apps-recommendation/sources/altstore.json) |
| Android | Obtainium | [JSON](https://lgg.github.io/my-apps-recommendation/sources/obtainium.json) |
| Windows | Updainium | [JSON](https://lgg.github.io/my-apps-recommendation/sources/updainium.json) |
| macOS | Updainium | [JSON](https://lgg.github.io/my-apps-recommendation/sources/updainium.json) |

The initial v0.1.0 is a catalog scaffold with no selected apps yet. All URLs are intended to remain stable. Obtainium imports a snapshot rather than subscribing to a remote collection. Each manager asks for review; no automatic installation is performed by this site.

## Maintaining the collection

Edit `packs/`, run `python3 scripts/build_sources.py`, review the generated files in `sources/`, and commit them. See [the maintainer guide](docs/maintaining.md) for upstream sources, platform variants and publication.

Independent personal curation, not affiliated with the app managers or listed publishers. Apps remain subject to their original licenses.
