#!/usr/bin/env python3
"""Project AEGIS - download the offline map engine and base-map data.

Usage:
    python3 tools/fetch_maps.py            # download (uses cache if present)
    python3 tools/fetch_maps.py --refresh  # ignore the local cache

Outputs:
    aegis/vendor/leaflet/*                 Leaflet 1.9.4 (BSD-2-Clause)
    aegis/data/maps/world.js               Natural Earth 1:110m countries, lakes,
                                           rivers and populated places (public domain)
    aegis/data/maps/tiles.js               empty tile-pack manifest (kept if it exists)
"""
from __future__ import annotations

import json
import pathlib
import sys
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
VENDOR = ROOT / "aegis" / "vendor" / "leaflet"
OUT = ROOT / "aegis" / "data" / "maps" / "world.js"
TILES = ROOT / "aegis" / "data" / "maps" / "tiles.js"
CACHE = ROOT / "tools" / "cache" / "maps"
UA = "AEGIS-offline-USB-builder/1.0 (educational offline archive; local test build)"

LEAFLET_BASE = "https://unpkg.com/leaflet@1.9.4/dist/"
LEAFLET_FILES = [
    "leaflet.js", "leaflet.css",
    "images/marker-icon.png", "images/marker-icon-2x.png",
    "images/marker-shadow.png", "images/layers.png", "images/layers-2x.png",
]

NE_BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
NE_FILES = {
    "countries": "ne_110m_admin_0_countries.geojson",
    "lakes": "ne_110m_lakes.geojson",
    "rivers": "ne_110m_rivers_lake_centerlines.geojson",
    "places": "ne_110m_populated_places_simple.geojson",
}


def fetch(url: str, dest: pathlib.Path, refresh: bool = False, binary: bool = True) -> bytes:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and not refresh and dest.stat().st_size > 0:
        return dest.read_bytes()
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    last = None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
            dest.write_bytes(data)
            time.sleep(0.2)
            return data
        except Exception as exc:  # noqa: BLE001
            last = exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Download failed: {url}: {last}")


def slim_feature(feature: dict, keys: list[str]) -> dict:
    props = feature.get("properties", {}) or {}
    out_props = {}
    for k in keys:
        if k in props:
            out_props[k] = props[k]
    return {"type": "Feature", "properties": out_props, "geometry": feature.get("geometry")}


def main() -> int:
    refresh = "--refresh" in sys.argv
    print("Fetching Leaflet 1.9.4...")
    for f in LEAFLET_FILES:
        data = fetch(LEAFLET_BASE + f, VENDOR / f, refresh)
        print(f"  {f:<28} {len(data) / 1024:7.1f} KB")
    try:
        data = fetch("https://unpkg.com/leaflet@1.9.4/LICENSE", VENDOR / "LICENSE", refresh)
        print(f"  {'LICENSE':<28} {len(data) / 1024:7.1f} KB")
    except RuntimeError as exc:
        print(f"  LICENSE download skipped ({exc}); keeping the existing copy if present")

    print("Fetching Natural Earth 1:110m base data...")
    raw = {}
    for key, fname in NE_FILES.items():
        data = fetch(NE_BASE + fname, CACHE / fname, refresh)
        raw[key] = json.loads(data.decode("utf-8"))
        print(f"  {fname:<44} {len(data) / 1024:7.1f} KB")

    countries = {
        "type": "FeatureCollection",
        "features": [
            slim_feature(f, ["NAME", "ISO_A2", "CONTINENT", "SUBREGION", "POP_EST"])
            for f in raw["countries"]["features"]
        ],
    }
    lakes = {
        "type": "FeatureCollection",
        "features": [slim_feature(f, ["name", "scalerank"]) for f in raw["lakes"]["features"]],
    }
    rivers = {
        "type": "FeatureCollection",
        "features": [slim_feature(f, ["name", "scalerank"]) for f in raw["rivers"]["features"]],
    }
    places = []
    for f in raw["places"]["features"]:
        p = f.get("properties", {}) or {}
        geom = f.get("geometry", {}) or {}
        coords = geom.get("coordinates") or [None, None]
        places.append({
            "n": p.get("name") or p.get("NAME"),
            "c": p.get("adm0name") or p.get("SOV0NAME") or "",
            "lat": p.get("latitude", coords[1]),
            "lon": p.get("longitude", coords[0]),
            "pop": int(p.get("pop_max") or 0),
            "rank": p.get("scalerank"),
        })
    places = [p for p in places if p["n"] and p["lat"] is not None and p["lon"] is not None]
    places.sort(key=lambda p: (-p["pop"], p["n"]))

    payload = {
        "meta": {
            "base": "Natural Earth 1:110m (public domain, naturalearthdata.com)",
            "engine": "Leaflet 1.9.4 (BSD-2-Clause)",
            "note": "Generalised vector base map for planning and orientation only. Not for survey or precise navigation.",
        },
        "countries": countries,
        "lakes": lakes,
        "rivers": rivers,
        "places": places,
    }
    js = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    header = (
        "/* Project AEGIS - offline base map data.\n"
        " * Natural Earth 1:110m (public domain). Built by tools/fetch_maps.py. Do not edit by hand. */\n"
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(header + "window.AEGIS_MAPS = " + js + ";\n", encoding="utf-8")
    print(f"\nWrote {OUT.relative_to(ROOT)}: {OUT.stat().st_size / 1024:.0f} KB, "
          f"{len(countries['features'])} countries, {len(places)} places")

    if not TILES.exists():
        TILES.write_text(
            "/* Project AEGIS - offline tile pack manifest.\n"
            " * Add tile packs with: python3 tools/register_tiles.py <tiles_dir> --name \"My area\"\n"
            " * Each pack is an XYZ folder: <tiles_dir>/{z}/{x}/{y}.png (or .jpg). */\n"
            "window.AEGIS_TILE_PACKS = [];\n",
            encoding="utf-8",
        )
        print(f"Wrote {TILES.relative_to(ROOT)} (empty manifest)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
