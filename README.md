# Project AEGIS — Aid, Emergency Guides, & Information System

Offline USB environment, built first as an HTML test build (v1.0, December 2026).

**Open the app:** [aegis/index.html](aegis/index.html). You can also run `aegis/START-AEGIS.bat` (Windows), `aegis/start-aegis.sh` (Linux) or `aegis/start-aegis.command` (macOS).

The full user guide is in [aegis/README.md](aegis/README.md).

## What it includes

- **Wikipedia Library:** 157 pre-downloaded English Wikipedia articles (577,362 words, text only). Medical topics come first: 52 emergency & first aid and 24 wilderness medicine articles. Wilderness food, survival, radio and emergency reference articles follow.
- **Emergency Guides:** 25 step-by-step first aid protocols and emergency + poison numbers for 10 regions.
- **Offline AI:** a local retrieval helper over the built-in guides and articles. No cloud service and no generative model.
- **Offline Maps:** Natural Earth 1:110m vector base map (177 countries, 243 places), city search, saved marks, measure tool and optional offline tile packs.
- **Wilderness Food Guide:** 39 entries: edible plants, toxic look-alikes, fish and game, water treatment and preservation.
- **Radio & Comms:** 10 services, 85 channels, MAYDAY / PAN-PAN scripts, a working Morse tone and light tool, and a station log.

## Verification

- `python3 tools/verify_offline.py`: **PASS**. All local files exist. No remote resource loads, no network APIs and no external requests.
- Browser smoke test (`tools/test/smoke.js`, Playwright with **Chromium and Firefox**): **109 of 109 checks pass in each engine** over HTTP, over `file://` and in a 390×844 mobile viewport. There were no console errors and no external requests. The checks cover every module, the map tools, the offline helper's positive and negative questions, the skip link, and phone layout. Run it with `node tools/test/smoke.js <baseUrl>`; both engines run every time (`ENGINES=chromium` or `ENGINES=firefox` runs one).
- Deep audit (`tools/test/audit.js`): **325 of 325 checks pass on Chromium**. On Firefox **324 of 326 pass**; 2 checks are listed as a known gap (Firefox ignores `break-after: avoid` and leaves an article heading at the bottom of a page, in the A4 and Letter PDF). It checks four viewports (320×568, 768×1024, 1440×900, 844×390 landscape), a full tab pass (all tab stops to the end) and accessibility checks on every page, the Morse tool and map tools from the keyboard, A4 and Letter print/PDF output for an article, a guide and a food entry on Chromium and on a real Firefox (page count, contrast, heading orphans, step splits, no skip link in the PDF), data sanity on 20 random items of each kind, and 44 realistic helper questions. The Firefox PDF checks and the PDF text checks need a system Firefox (`FIREFOX_BIN`) and Python 3 with `pypdf` (`tools/test/pdf_check.py`).

## USB use

Copy the `aegis/` folder to a USB drive and open `index.html` (or use a launcher). A ready zip is at `dist/AEGIS-offline-v1.0.zip`.

**Bootable live USB:** `dist/AEGIS-live-v1.0.iso` starts a PC straight into AEGIS from a USB stick (legacy BIOS and UEFI, read-only, no install, no network). See [USB.md](USB.md) for the download link, SHA256, how to write the stick, how to boot, the keys and the known limits. Build it with `bash iso/build-iso.sh`.

## Rebuild tools

- `tools/fetch_wikipedia.py`: download or refresh the Wikipedia library.
- `tools/fetch_maps.py`: download Leaflet and Natural Earth, then build the map data.
- `tools/register_tiles.py`: add an offline XYZ tile pack.
- `tools/verify_offline.py`: check that the build stays offline.
