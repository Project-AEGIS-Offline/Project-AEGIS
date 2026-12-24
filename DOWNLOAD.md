# AEGIS v1.0 - Download

**Project AEGIS v1.0** (Aid, Emergency Guides, & Information System) - offline HTML app.

## Download

- Bootable live USB image (ISO): see [USB.md](USB.md) for the link, SHA256 and writing instructions.
- Full offline package: [AEGIS-offline-v1.0.zip](https://anondrop.net/au4jaew6s47powuhyq6q)
- Size: 1,641,851 bytes
- Version: v1.0 (current build)
- SHA256: `aafce7c4d3eda2787a3cdaadfe639b93c7b8fe9f24f1043c9eede90314fd37ba`

The link opens an AnonDrop download page. Click the download button on that page. AnonDrop then asks one more click: **"I understand, download anyway"** before the file downloads.

The uploaded zip was fetched back through that page. The saved bytes match the local zip byte for byte and have the SHA256 shown above.

Check the file after download:

```
sha256sum AEGIS-offline-v1.0.zip
```

The SHA256 must match the value above.

## What a clone of this repository gets

The repository now holds 29 files in `aegis/`, including `aegis/quick-card.html`, the printable one-page summary. The published `dist/AEGIS-offline-v1.0.zip` is unchanged for now: it still contains the earlier 28-file build with SHA256 `aafce7c4d3eda2787a3cdaadfe639b93c7b8fe9f24f1043c9eede90314fd37ba`. A clone runs as it is: open `aegis/index.html` in a browser. The next zip rebuild will include the current repository files and the quick card.

`tools/` also has the full scripts from that build: `fetch_maps.py`, `fetch_wikipedia.py`, `register_tiles.py`, `verify_offline.py`, `tools/test/audit.js`, `tools/test/smoke.js` and `tools/test/pdf_check.py`.

## Rebuild the offline zip (not run for this card)

The offline zip file list is `offline-zip-files.txt`. From the repository root, rebuild the zip with:

```
zip -X -9 -@ dist/AEGIS-offline-v1.0.zip < offline-zip-files.txt
```

The live ISO (`dist/AEGIS-live-v1.0.iso`, 444,088,320 bytes) is **not** in the repository: it is over the GitHub 100 MB file limit. Get it from the AnonDrop link in `USB.md` and check its SHA256.
