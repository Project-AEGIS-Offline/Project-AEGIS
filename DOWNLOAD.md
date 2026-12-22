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

The GitHub app tool limits each file it can send (about 70 KB and more fail). So this repository is **not** a complete copy of the app. A clone does not run as it is.

### In this repository

- Root: `README.md`, `DOWNLOAD.md`, `.gitignore`
- `aegis/`: `README.md`, `index.html`, `favicon.svg`, `START-AEGIS.bat`, `start-aegis.sh`, `start-aegis.command`
- `aegis/assets/js/`: `core.js`, `food.js`, `wiki.js` (current), plus **older copies** of `app.js`, `assistant.js`, `maps.js`, `radio.js`
- `aegis/data/`: `radio.js`, `maps/tiles.js`
- `aegis/vendor/leaflet/`: `LICENSE`, `leaflet.css`, `images/*.png`
- `tools/`: `fetch_maps.py`, `register_tiles.py`, `verify_offline.py`, plus an **older copy** of `fetch_wikipedia.py`
- `tools/test/`: `ai-probe.js`, `package.json`, `package-lock.json`, `pdf_check.py` (current), plus an **older copy** of `smoke.js`

"Older copy" means the file is in the repository, but it does not have the round 2 and round 3 fixes. The zip has the current version of every file.

### Only in the zip (not in this repository)

| File | Size (bytes) |
|---|---:|
| `aegis/assets/css/aegis.css` | 74,733 |
| `aegis/data/protocols.js` | 69,750 |
| `aegis/data/food.js` | 69,576 |
| `aegis/vendor/leaflet/leaflet.js` | 147,552 |
| `aegis/data/maps/world.js` | 328,811 |
| `aegis/data/wiki.js` | 3,788,508 |
| `tools/test/audit.js` | 51,485 |
| `dist/AEGIS-offline-v1.0.zip` | 1,646,963 |

`aegis/index.html` loads `aegis.css`, `data/protocols.js`, `data/food.js`, `data/wiki.js`, `leaflet.js` and `maps/world.js`. Without them the app page does not work. Download the zip for the full app.
