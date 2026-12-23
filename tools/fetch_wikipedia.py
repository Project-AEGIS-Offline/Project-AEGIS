#!/usr/bin/env python3
"""Project AEGIS - download pre-selected English Wikipedia articles as plain text.

Usage:
    python3 tools/fetch_wikipedia.py            # download (uses cache if present)
    python3 tools/fetch_wikipedia.py --refresh  # ignore the local cache

Output:
    aegis/data/wiki.js   -> window.AEGIS_WIKI (plain-text articles + metadata)
    tools/cache/wiki_raw.json

Wikipedia text is licensed CC BY-SA 4.0. Each article keeps its source URL.
"""
from __future__ import annotations

import datetime as dt
import json
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "aegis" / "data" / "wiki.js"
CACHE = ROOT / "tools" / "cache" / "wiki_raw.json"
API = "https://en.wikipedia.org/w/api.php"
UA = "AEGIS-offline-USB-builder/1.0 (educational offline archive; local test build)"

CATEGORIES = [
    {"id": "emergency", "name": "Emergency & First Aid", "group": "Medical", "icon": "cross"},
    {"id": "wilderness", "name": "Wilderness Medicine", "group": "Medical", "icon": "mountain"},
    {"id": "food", "name": "Wilderness Food", "group": "Field Guide", "icon": "leaf"},
    {"id": "survival", "name": "Survival & Navigation", "group": "Field Skills", "icon": "compass"},
    {"id": "comms", "name": "Radio & Comms", "group": "Reference", "icon": "radio"},
    {"id": "reference", "name": "Emergency Reference", "group": "Reference", "icon": "book"},
]

TOPICS = {
    "emergency": [
        "First aid", "Cardiopulmonary resuscitation", "Basic life support",
        "Automated external defibrillator", "Choking", "Recovery position",
        "Emergency bleeding control", "Hemorrhage", "Tourniquet", "Shock (circulatory)",
        "Burn", "Anaphylaxis", "Epinephrine autoinjector", "Poisoning", "Snakebite",
        "Animal bite", "Wound", "Bone fracture", "Splint (medicine)", "Sprain",
        "Stroke", "Myocardial infarction", "Seizure", "Drowning", "Triage",
        "Head injury", "Spinal cord injury", "Electrical injury", "Carbon monoxide poisoning",
        "First aid kit", "Glasgow Coma Scale", "Airway management", "Pneumothorax",
        "Sepsis", "Crush syndrome", "Rhabdomyolysis", "Sunburn", "Photokeratitis",
        "Lightning injury", "Nosebleed", "Joint dislocation", "Concussion", "Eye injury",
        "Hypoglycemia", "Fever", "Dehydration", "Oral rehydration therapy",
        "Opioid overdose", "Naloxone", "Epilepsy", "Angina",
        "Transient ischemic attack",
    ],
    "wilderness": [
        "Wilderness medicine", "Altitude sickness", "High-altitude pulmonary edema",
        "High-altitude cerebral edema", "Decompression sickness", "Hypothermia",
        "Frostbite", "Hyperthermia", "Heat stroke", "Heat exhaustion", "Giardiasis",
        "Cryptosporidiosis", "Travelers' diarrhea", "Foodborne illness", "Typhoid fever",
        "Rabies", "Tetanus", "Lyme disease", "Rocky Mountain spotted fever", "Malaria",
        "Dengue fever", "Tick", "Scorpion sting", "Trench foot",
    ],
    "survival": [
        "Survival skills", "Fire making", "Navigation", "Orienteering", "Compass", "Map",
        "Global Positioning System", "Distress signal", "Search and rescue", "Morse code",
        "Survival kit", "Water purification", "Solar water disinfection", "Water filter",
        "Space blanket", "Knot",
    ],
    "food": [
        "Foraging", "Edible mushroom", "Mushroom poisoning", "List of poisonous plants",
        "Taraxacum", "Typha", "Clover", "Plantago major", "Urtica dioica", "Rubus",
        "Pine nut", "Acorn", "Rumex", "Viola (plant)", "Oxalis", "Allium tricoccum",
        "Amaranthus", "Chenopodium album", "Portulaca oleracea", "Vaccinium",
        "Fragaria vesca", "Conium maculatum", "Cicuta", "Atropa belladonna", "Aconitum",
        "Heracleum mantegazzianum", "Toxicodendron radicans", "Amanita phalloides",
        "Gyromitra esculenta", "Hunting", "Fishing", "Trapping", "Game (hunting)",
        "Insects as food", "Food preservation", "Smoking (cooking)", "Drying (food)",
        "Salting (food)", "Jerky", "Rabbit starvation", "Water intoxication", "Taxus",
    ],
    "comms": [
        "NOAA Weather Radio", "Family Radio Service", "General Mobile Radio Service",
        "Multi-Use Radio Service", "PMR446", "Citizens band radio", "UHF CB",
        "Marine VHF radio", "International distress frequency", "Aircraft emergency frequency",
        "Emergency position-indicating radiobeacon", "Amateur radio",
        "Amateur radio emergency communications", "Emergency Alert System",
        "Wireless Emergency Alerts",
    ],
    "reference": [
        "Emergency telephone number", "List of emergency telephone numbers",
        "Emergency management", "Emergency evacuation", "Wildfire", "Earthquake", "Flood",
        "Hurricane",
    ],
}

# Sections that add little value in a plain-text offline extract.
DROP_SECTIONS = {
    "references", "external links", "further reading", "see also", "notes",
    "bibliography", "citations", "sources", "footnotes", "works cited",
    "explanatory notes", "general and cited references", "literature",
    "notes and references", "external links and further reading",
}

HEADING_RE = re.compile(r"^==\s*([^=\n].*?)\s*==\s*$")
SECTION_SPLIT_RE = re.compile(r"^(==\s*[^=\n].*?\s*==)\s*$", re.MULTILINE)


def slugify(title: str) -> str:
    s = title.lower().replace("'", "").replace("’", "")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def clean_extract(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\u00a0", " ").replace("\u200b", "")
    parts = SECTION_SPLIT_RE.split(text)
    intro, rest = parts[0], parts[1:]
    kept = [intro.rstrip()]
    i = 0
    while i + 1 < len(rest):
        heading, body = rest[i], rest[i + 1]
        m = HEADING_RE.match(heading.strip())
        name = (m.group(1) if m else "").strip().lower()
        if name not in DROP_SECTIONS:
            kept.append(heading.strip() + "\n" + body.strip())
        i += 2
    out = "\n\n".join(p for p in kept if p.strip())
    # Plain-text extracts can still carry an empty image caption block.
    out = re.sub(r"\[\[\s*(?:File|Image):[^\]]*\]\]", "", out)
    out = re.sub(r"[ \t]+\n", "\n", out)
    out = re.sub(r"\n{3,}", "\n\n", out)
    return out.strip()


def api_get(params: dict) -> dict:
    params = {**params, "format": "json", "formatversion": "2"}
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    last_err = None
    for attempt in range(7):
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:  # rate limits need a longer pause
            last_err = exc
            retry_after = exc.headers.get("Retry-After") if exc.headers else None
            try:
                wait = float(retry_after)
            except (TypeError, ValueError):
                wait = 10.0 * (attempt + 1)
            wait = min(max(wait, 5.0), 90.0)
            print(f"    HTTP {exc.code}; waiting {wait:.0f}s...", flush=True)
            time.sleep(wait)
        except Exception as exc:  # noqa: BLE001 - keep retrying network errors
            last_err = exc
            time.sleep(2.0 * (attempt + 1))
    raise RuntimeError(f"Wikipedia API request failed: {last_err}")


def save_cache(raw: dict) -> None:
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    tmp = CACHE.with_suffix(".tmp")
    tmp.write_text(json.dumps(raw, ensure_ascii=False), encoding="utf-8")
    tmp.replace(CACHE)


def download(refresh: bool) -> dict:
    raw = {"retrieved": dt.date.today().isoformat(), "pages": {}, "missing": []}
    if CACHE.exists() and not refresh:
        raw = json.loads(CACHE.read_text(encoding="utf-8"))
        raw.setdefault("pages", {})
        raw.setdefault("missing", [])
        if raw["pages"]:
            print(f"  resuming: {len(raw['pages'])} pages already cached", flush=True)

    titles: list[str] = []
    for cat_id, items in TOPICS.items():
        for t in items:
            if t not in titles:
                titles.append(t)
    # The TextExtracts API returns a full (non-intro) extract for only ONE title
    # per request, so fetch each title on its own. Empty cached entries are retried.
    pages: dict[str, dict] = raw["pages"]
    missing: list[str] = raw["missing"]
    todo = [
        t for t in titles
        if t not in raw["missing"] and not (pages.get(t) or {}).get("extract")
    ]
    print(f"  {len(todo)} titles to fetch ({len(pages)} cached)", flush=True)

    for i, original in enumerate(todo, start=1):
        data = api_get({
            "action": "query",
            "prop": "extracts|info",
            "inprop": "url",
            "explaintext": "1",
            "redirects": "1",
            "titles": original,
        })
        query = data.get("query", {})
        pages_list = query.get("pages", [])
        page = pages_list[0] if pages_list else None
        if page is None or page.get("missing"):
            if original not in missing:
                missing.append(original)
        else:
            pages[original] = {
                "requested": original,
                "title": page.get("title"),
                "pageid": page.get("pageid"),
                "url": page.get("fullurl"),
                "extract": page.get("extract", ""),
            }
        if i % 5 == 0 or i == len(todo):
            save_cache({"retrieved": raw["retrieved"], "pages": pages, "missing": missing})
            print(f"  {i}/{len(todo)} fetched ({len(pages)} pages cached)", flush=True)
        time.sleep(0.55)

    raw = {"retrieved": raw["retrieved"], "pages": pages, "missing": missing}
    save_cache(raw)
    return raw


def build(raw: dict) -> dict:
    articles = []
    seen_titles: set[str] = set()
    seen_ids: set[str] = set()
    skipped: list[dict] = []
    for cat in CATEGORIES:
        for requested in TOPICS[cat["id"]]:
            page = raw["pages"].get(requested)
            if not page:
                continue
            title = page["title"]
            if title in seen_titles:
                continue
            text = clean_extract(page.get("extract", ""))
            low = text[:600].lower()
            if len(text) < 350 or ("may refer to" in low and len(text) < 4000) or "can refer to" in low[:400]:
                skipped.append({"title": title, "reason": "empty/disambiguation", "chars": len(text)})
                continue
            art_id = slugify(title)
            while art_id in seen_ids:
                art_id += "-2"
            seen_ids.add(art_id)
            seen_titles.add(title)
            headings = [m.group(1).strip() for m in (HEADING_RE.match(l) for l in text.splitlines()) if m]
            articles.append({
                "id": art_id,
                "title": title,
                "category": cat["id"],
                "url": page.get("url") or f"https://en.wikipedia.org/?curid={page.get('pageid')}",
                "pageid": page.get("pageid"),
                "text": text,
                "words": len(text.split()),
                "chars": len(text),
                "headings": headings,
            })
    payload = {
        "source": "English Wikipedia (en.wikipedia.org)",
        "license": "CC BY-SA 4.0",
        "license_url": "https://creativecommons.org/licenses/by-sa/4.0/",
        "retrieved": raw.get("retrieved") or dt.date.today().isoformat(),
        "categories": CATEGORIES,
        "articles": articles,
    }
    return {"payload": payload, "missing": raw.get("missing", []), "skipped": skipped}


def main() -> int:
    refresh = "--refresh" in sys.argv
    print("Fetching Wikipedia extracts (plain text)...")
    raw = download(refresh)
    result = build(raw)
    payload = result["payload"]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    js = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    js = js.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    header = (
        "/* Project AEGIS - offline Wikipedia library.\n"
        " * Text from English Wikipedia, licensed CC BY-SA 4.0.\n"
        f" * Retrieved {payload['retrieved']}. Built by tools/fetch_wikipedia.py. Do not edit by hand. */\n"
    )
    OUT.write_text(header + "window.AEGIS_WIKI = " + js + ";\n", encoding="utf-8")

    by_cat: dict[str, list[int]] = {}
    for a in payload["articles"]:
        by_cat.setdefault(a["category"], []).append(a["chars"])
    print(f"\nWrote {OUT.relative_to(ROOT)}: {len(payload['articles'])} articles, "
          f"{sum(a['chars'] for a in payload['articles']):,} chars, "
          f"{OUT.stat().st_size / 1024:.0f} KB")
    for cat in CATEGORIES:
        sizes = by_cat.get(cat["id"], [])
        print(f"  {cat['name']:<26} {len(sizes):>3} articles  {sum(sizes) / 1024:>7.0f} KB")
    if result["missing"]:
        print("\nMissing titles (not found on Wikipedia):")
        for t in result["missing"]:
            print("  -", t)
    if result["skipped"]:
        print("\nSkipped titles (empty or disambiguation):")
        for s in result["skipped"]:
            print("  -", s["title"], f"({s['reason']}, {s['chars']} chars)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
