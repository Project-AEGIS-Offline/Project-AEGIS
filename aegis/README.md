# Project AEGIS — Aid, Emergency Guides, & Information System

**Offline field reference · HTML test build · Version 1.0 (December 2026)**

AEGIS is a set of emergency guides, a pre-downloaded Wikipedia library, maps, a wild food guide, a local helper and a radio reference. It runs from a folder or a USB drive in a web browser. It makes no network requests.

## Start AEGIS

| System | Action |
| --- | --- |
| Windows | Double-click `START-AEGIS.bat` |
| Linux | Run `./start-aegis.sh` (or `sh start-aegis.sh`) |
| macOS | Double-click `start-aegis.command` |
| Any system | Open `index.html` in Chrome, Edge, Firefox or Safari |

Keep `index.html` together with `assets/`, `data/` and `vendor/`. The launchers find `index.html` in their own folder, so the folder can sit on any drive.

## What is inside

| Module | Contents |
| --- | --- |
| Emergency Guides | 25 step-by-step protocols (CPR, choking, bleeding, shock, anaphylaxis, burns, fractures, hypothermia, heat illness, bites, poisoning and more) and emergency + poison numbers for 10 regions |
| Wikipedia Library | 157 English Wikipedia articles · 577,362 words · text only. Medical topics first: 52 emergency & first aid and 24 wilderness medicine. Also 42 wilderness food, 16 survival & navigation, 15 radio & comms and 8 emergency reference. Search, category filters, contents panel, find in article, text size and print |
| Offline AI | Local question helper. It ranks stored text and matches first aid guides and food entries. It is not a generative model and uses no cloud service |
| Offline Maps | Natural Earth 1:110m vector base map (177 countries, 24 lakes, 13 rivers, 243 places). City search, saved marks, straight-line measure, geolocate and optional XYZ tile packs |
| Wilderness Food Guide | 39 entries: 3 rules, 15 edible plants, 10 toxic look-alikes, 4 fish and game, 4 water and 3 preservation. Safety and look-alike warnings come first |
| Radio & Comms | 10 services, 85 channels, MAYDAY / PAN-PAN / plain-language scripts, Morse tone and lamp tool (5–25 WPM), station log with text export and a field guide |

## Offline by design

- Data ships as plain JavaScript files under `data/`. Scripts, styles, fonts and the map engine are local files under `assets/` and `vendor/`.
- The app works from `file://` (double-click `index.html`). No web server is needed.
- Run `python3 tools/verify_offline.py` to check that no page loads a remote resource and that all local references exist.
- Saved marks, the radio log, text size and region choice stay in this browser's local storage. Nothing is uploaded. Use **Export JSON** on the map page to keep a copy of your marks.

## Use from a USB drive

1. Copy the whole `aegis` folder to the USB drive. Keep the folder structure.
2. Open the drive on any computer and start AEGIS with the launcher or with `index.html`.
3. The project is also packed as `dist/AEGIS-offline-v1.0.zip` in the project folder. You can copy the zip to the USB drive and extract it there.
4. The browser must run scripts. Very old browsers are not supported. Private windows may not keep saved marks or the radio log after you close them.

## Add offline map tiles (optional)

The base map is a generalised world map (Natural Earth 1:110m). It is not for precise navigation. For local detail, add an XYZ tile pack that you have the right to store offline. Tiles use the folder layout `<zoom>/<x>/<y>.png` (`.jpg`, `.jpeg` and `.webp` also work).

```sh
# Copy tiles into data/maps/packs/<id>/ and register them in data/maps/tiles.js
python3 tools/register_tiles.py /path/to/tiles --name "Home area" \
  --bounds "46.0,-125.0,49.5,-116.0" --attribution "© OpenStreetMap contributors"

python3 tools/register_tiles.py --list
python3 tools/register_tiles.py --remove home-area
```

Options: `--id <pack-id>`, `--ext png|jpg|jpeg|webp`, `--in-place` (only reference a folder that is already inside `aegis/`). Bounds are `south,west,north,east`. Only store tiles offline when the tile provider or licence allows it. Reload the page after you register a pack. The map shows the pack over the base map inside its bounds.

## Refresh or rebuild the data (needs internet and Python 3)

Run these from the project root, one level above `aegis`:

| Command | What it does |
| --- | --- |
| `python3 tools/fetch_wikipedia.py` | Downloads the article list again from the English Wikipedia API and rebuilds `aegis/data/wiki.js`. Uses `tools/cache/wiki_raw.json` when present. Add `--refresh` to ignore the cache |
| `python3 tools/fetch_maps.py` | Downloads Leaflet 1.9.4 and Natural Earth 1:110m data and rebuilds `aegis/data/maps/world.js`. Add `--refresh` to ignore the cache |
| `python3 tools/verify_offline.py` | Static check: local file references exist, no remote loads or network APIs, no unexpected URL domains |
| `node tools/test/smoke.js http://127.0.0.1:3000/aegis/` | Optional browser smoke test (109 checks in Chromium and 109 in Firefox; needs Playwright with both engines: `npx playwright install chromium firefox`) |
| `node tools/test/audit.js http://127.0.0.1:3000/aegis/` | Optional deep audit: viewport edges, full tab pass, accessibility, A4/Letter print PDF on Chromium and on a real Firefox (`FIREFOX_BIN`), PDF text checks (`python3` with `pypdf`), data sanity and 44 helper questions |

To change the article list, edit `TOPICS` in `tools/fetch_wikipedia.py` and run it again. The Python tools use only the standard library. Cached downloads can be deleted at any time; they are not needed to run the app.

## Sources and licences

- **Wikipedia text:** English Wikipedia (en.wikipedia.org), licensed CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Retrieved 22 December 2026. Each article links to its source page. Article text is plain text, cleaned of reference and link sections.
- **Base map:** Natural Earth 1:110m (naturalearthdata.com), public domain.
- **Map engine:** Leaflet 1.9.4, BSD-2-Clause. Local copy in `vendor/leaflet/`; see `vendor/leaflet/LICENSE`.
- **First aid guides:** written for AEGIS with checks against public guidance from the American Heart Association (2025), European Resuscitation Council (2025), Red Cross, NHS and CDC, December 2026.
- **Wild food and water guide:** written for AEGIS with checks against CDC, EPA and FDA public guidance and Wikipedia articles in the library.
- **Radio reference:** checked against NOAA, USCG, FCC / eCFR, AMSA, ARRL and Wikipedia, December 2026.

AEGIS is not affiliated with these organisations.

## Limits and safety

- **Not a doctor.** Guides are a study and memory aid. They do not replace certified training, a clinician or your emergency dispatcher.
- **Wild food can kill.** Never eat a plant or mushroom unless you are sure of its identity. The guide does not cover every region or species.
- **The map is generalised.** Natural Earth 1:110m is not for precise navigation, surveying or border decisions. Carry a local map and compass.
- **The helper is retrieval only.** It searches stored text. It does not reason like a chatbot and can miss unusual questions.
- **Radio has no live tuner.** A web page cannot control radio hardware. Use this app with a battery radio, a licence-free handheld, an amateur transceiver or a computer SDR. For rescue far from roads, a PLB or satellite messenger is the strongest option.
- **Check local details.** Emergency numbers, poison lines, radio channels and radio laws differ by country and can change.

## Folder map

```
aegis/
├── index.html
├── quick-card.html        printable one-page summary
├── START-AEGIS.bat · start-aegis.sh · start-aegis.command
├── favicon.svg · README.md
├── assets/
│   ├── css/aegis.css
│   └── js/  core.js · app.js · wiki.js · food.js · maps.js · assistant.js · radio.js
├── data/
│   ├── wiki.js           157 articles, text only
│   ├── protocols.js      25 guides + emergency numbers
│   ├── food.js           39 entries
│   ├── radio.js          10 services, 85 channels
│   └── maps/             world.js · tiles.js · packs/ (optional tile packs)
└── vendor/leaflet/       Leaflet 1.9.4, images, LICENSE
```

Project tools sit one level above `aegis/` in `tools/`.
