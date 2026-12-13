<div align="center">
  <img src="assets/icon.svg" width="120" alt="LGG Recommended Apps">
  <h1><a href="https://github.com/lgg">lgg</a> Recommended Apps</h1>
  <p>One collection. All your devices.</p>
  <p>
    <a href="https://lgg.github.io/my-apps-recommendation/"><img src="assets/readme/catalog.svg" height="44" alt="Open the catalog"></a>
    <a href="https://github.com/lgg"><img src="assets/readme/follow.svg" height="44" alt="Follow me on GitHub"></a>
  </p>
</div>

<h2 align="center">Sources</h2>

<table align="center" width="100%">
  <tr>
    <td align="center" width="50%" valign="top">
      <h3>Windows</h3>
      <p><strong>Updainium</strong></p>
      <a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json"><img src="assets/qr-updainium.svg" width="144" height="144" alt="Scan Windows source URL"></a>
      <p><a href="https://lgg.github.io/my-apps-recommendation/open.html?app=windows"><img src="assets/readme/updainium.svg" height="40" alt="Add to Updainium"></a></p>
      <pre><code>https://lgg.github.io/my-apps-recommendation/sources/updainium.json</code></pre>
      <p><a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json">Open JSON ↗</a></p>
    </td>
    <td align="center" width="50%" valign="top">
      <h3>macOS</h3>
      <p><strong>Updainium</strong></p>
      <a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json"><img src="assets/qr-updainium.svg" width="144" height="144" alt="Scan macOS source URL"></a>
      <p><a href="https://lgg.github.io/my-apps-recommendation/open.html?app=macos"><img src="assets/readme/updainium.svg" height="40" alt="Add to Updainium"></a></p>
      <pre><code>https://lgg.github.io/my-apps-recommendation/sources/updainium.json</code></pre>
      <p><a href="https://lgg.github.io/my-apps-recommendation/sources/updainium.json">Open JSON ↗</a></p>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <h3>Android</h3>
      <p><strong>Obtainium</strong></p>
      <a href="https://lgg.github.io/my-apps-recommendation/sources/obtainium.json"><img src="assets/qr-obtainium.svg" width="144" height="144" alt="Scan Android source URL"></a>
      <p><a href="https://lgg.github.io/my-apps-recommendation/open.html?app=obtainium"><img src="assets/readme/obtainium.svg" height="40" alt="Import into Obtainium"></a></p>
      <pre><code>https://lgg.github.io/my-apps-recommendation/sources/obtainium.json</code></pre>
      <p><a href="https://lgg.github.io/my-apps-recommendation/sources/obtainium.json">Open JSON ↗</a></p>
    </td>
    <td align="center" width="50%" valign="top">
      <h3>iOS</h3>
      <p><strong>LiveContainer · AltStore Classic</strong></p>
      <a href="https://lgg.github.io/my-apps-recommendation/sources/altstore.json"><img src="assets/qr-altstore.svg" width="144" height="144" alt="Scan iOS source URL"></a>
      <p><a href="https://lgg.github.io/my-apps-recommendation/open.html?app=livecontainer"><img src="assets/readme/livecontainer.svg" height="40" alt="Add to LiveContainer"></a><br><a href="https://lgg.github.io/my-apps-recommendation/open.html?app=altstore"><img src="assets/readme/altstore.svg" height="40" alt="Add to AltStore"></a></p>
      <pre><code>https://lgg.github.io/my-apps-recommendation/sources/altstore.json</code></pre>
      <p><a href="https://lgg.github.io/my-apps-recommendation/sources/altstore.json">Open JSON ↗</a></p>
    </td>
  </tr>
</table>

<p align="center">Scan a QR code or copy the source URL. The app buttons open the corresponding native import via the public site.<br>Obtainium imports a snapshot; Windows and macOS share a platform-aware Updainium catalog.<br>The initial collection is empty while apps are being curated.</p>

<h2 align="center">Maintaining the collection</h2>

Edit the curated manifests in [`packs/`](packs/) and the upstream source list in [`packs/upstreams.json`](packs/upstreams.json). Rebuild and review the generated files before publishing:

```sh
python3 scripts/build_sources.py
```

See the [maintainer guide](docs/maintaining.md) for source formats, merging external catalogs and publication.

<p align="center"><sub>Independent personal curation · Apps retain their original licenses</sub></p>
