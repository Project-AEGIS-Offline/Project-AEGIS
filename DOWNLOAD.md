# AEGIS v1.0 - Download

**Project AEGIS v1.0** (Aid, Emergency Guides, & Information System) - offline HTML app.

## Download

- Bootable live USB image (ISO): see [USB.md](USB.md) for the link, SHA256 and writing instructions.
- Full offline package: [AEGIS-offline-v1.0.zip](https://anondrop.net/hfzf5a4litzdg43ucwwa)
- Size: 1,646,963 bytes
- Version: v1.0 (round 3 audit build)
- SHA256: `c325c41149ddcfff16d0bfeec29bbaa9dd96811b209a9313772a2791d0e1872a`

The link opens an AnonDrop download page. Click the download button on that page. AnonDrop then asks one more click: **"I understand, download anyway"** before the file downloads.

This round the zip was fetched back through that page with a browser. The saved bytes are identical to the local zip and have the SHA256 shown above.

Check the file after download:

```
sha256sum AEGIS-offline-v1.0.zip
```

The SHA256 must match the value above.

## What a clone of this repository gets

The repository now holds the full app. All 28 files in `aegis/` are the round 3 build and match `dist/AEGIS-offline-v1.0.zip` byte for byte (SHA256 `c325c41149ddcfff16d0bfeec29bbaa9dd96811b209a9313772a2791d0e1872a`). A clone runs as it is: open `aegis/index.html` in a browser.

`tools/` also has the full scripts from that build: `fetch_maps.py`, `fetch_wikipedia.py`, `register_tiles.py`, `verify_offline.py`, `tools/test/audit.js`, `tools/test/smoke.js` and `tools/test/pdf_check.py`.

The live ISO (`dist/AEGIS-live-v1.0.iso`, 444,088,320 bytes) is **not** in the repository: it is over the GitHub 100 MB file limit. Get it from the AnonDrop link in `USB.md` and check its SHA256.
