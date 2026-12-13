<div align="center">
  <a href="https://github.com/lgg/my-apps-recommendation"><img src="assets/icon.svg" width="120" alt="LGG Recommended Apps repository"></a>
  <h1><a href="https://github.com/lgg"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/lgg-dark.svg"><img src="assets/readme/lgg-light.svg" width="45" height="35" alt="lgg"></picture></a> Recommended Apps</h1>
  <p>One collection. All your devices.</p>
  <p>
    <a href="https://lgg.github.io/my-apps-recommendation/"><img src="https://img.shields.io/badge/Open%20the%20catalog-181717?style=for-the-badge" height="28" alt="Open the catalog"></a>
    <a href="https://github.com/lgg"><img src="https://img.shields.io/badge/Follow%20me%20on%20GitHub-30363D?style=for-the-badge&amp;logo=github&amp;logoColor=white" height="28" alt="Follow me on GitHub"></a>
  </p>
</div>

<h2 align="center">Sources</h2>

<div align="center">
  <h3>Windows</h3>
  <p>Updainium</p>
</div>

```text
https://lgg.github.io/my-apps-recommendation/sources/updainium.json
```

<div align="center">
  <p>
    <a href="https://lgg.github.io/my-apps-recommendation/open.html?app=windows"><img src="https://img.shields.io/badge/Add%20to%20Updainium-181717?style=for-the-badge" height="28" alt="Add to Updainium"></a>
    <a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json"><img src="https://img.shields.io/badge/Open%20JSON-30363D?style=for-the-badge&amp;logo=json&amp;logoColor=white" height="28" alt="Open JSON"></a>
  </p>
  <a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json"><img src="assets/qr-updainium.svg" width="225" height="225" alt="QR code for Windows source"></a>
</div>

---

<div align="center">
  <h3>macOS</h3>
  <p>Updainium</p>
</div>

```text
https://lgg.github.io/my-apps-recommendation/sources/updainium.json
```

<div align="center">
  <p>
    <a href="https://lgg.github.io/my-apps-recommendation/open.html?app=macos"><img src="https://img.shields.io/badge/Add%20to%20Updainium-181717?style=for-the-badge" height="28" alt="Add to Updainium"></a>
    <a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json"><img src="https://img.shields.io/badge/Open%20JSON-30363D?style=for-the-badge&amp;logo=json&amp;logoColor=white" height="28" alt="Open JSON"></a>
  </p>
  <a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json"><img src="assets/qr-updainium.svg" width="225" height="225" alt="QR code for macOS source"></a>
</div>

---

<div align="center">
  <h3>Android</h3>
  <p>Obtainium</p>
</div>

```text
https://lgg.github.io/my-apps-recommendation/sources/obtainium.json
```

<div align="center">
  <p>
    <a href="https://lgg.github.io/my-apps-recommendation/open.html?app=obtainium"><img src="https://img.shields.io/badge/Import%20into%20Obtainium-181717?style=for-the-badge&amp;logo=android&amp;logoColor=white" height="28" alt="Import into Obtainium"></a>
    <a href="https://lgg.github.io/my-apps-recommendation/sources/obtainium.json"><img src="https://img.shields.io/badge/Open%20JSON-30363D?style=for-the-badge&amp;logo=json&amp;logoColor=white" height="28" alt="Open JSON"></a>
  </p>
  <a href="https://lgg.github.io/my-apps-recommendation/sources/obtainium.json"><img src="assets/qr-obtainium.svg" width="225" height="225" alt="QR code for Android source"></a>
</div>

---

<div align="center">
  <h3>iOS</h3>
  <p>LiveContainer · AltStore Classic</p>
</div>

```text
https://lgg.github.io/my-apps-recommendation/sources/altstore.json
```

<div align="center">
  <p>
    <a href="https://lgg.github.io/my-apps-recommendation/open.html?app=livecontainer"><img src="https://img.shields.io/badge/Add%20to%20LiveContainer-181717?style=for-the-badge" height="28" alt="Add to LiveContainer"></a>
    <a href="https://lgg.github.io/my-apps-recommendation/open.html?app=altstore"><img src="https://img.shields.io/badge/Add%20to%20AltStore-181717?style=for-the-badge" height="28" alt="Add to AltStore"></a>
    <a href="https://lgg.github.io/my-apps-recommendation/sources/altstore.json"><img src="https://img.shields.io/badge/Open%20JSON-30363D?style=for-the-badge&amp;logo=json&amp;logoColor=white" height="28" alt="Open JSON"></a>
  </p>
  <a href="https://lgg.github.io/my-apps-recommendation/sources/altstore.json"><img src="assets/qr-altstore.svg" width="225" height="225" alt="QR code for iOS source"></a>
</div>

<p align="center"><sub>Obtainium imports a snapshot; Windows and macOS share a platform-aware Updainium catalog.<br>The initial collection is empty while apps are being curated.</sub></p>

<h2 align="center">Maintaining the collection</h2>

Edit the curated manifests in [`packs/`](packs/) and the upstream source list in [`packs/upstreams.json`](packs/upstreams.json). Rebuild and review the generated files before publishing:

```sh
python3 scripts/build_sources.py
```

See the [maintainer guide](docs/maintaining.md) for source formats, merging external catalogs and publication.

<p align="center"><sub>Independent personal curation · Apps retain their original licenses</sub></p>
