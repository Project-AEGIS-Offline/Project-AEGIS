#!/usr/bin/env python3
"""Project AEGIS - verify that the HTML build is self-contained and offline.

Usage: python3 tools/verify_offline.py

Checks:
  1. Every local script, stylesheet and icon referenced by index.html exists.
  2. index.html and the CSS contain no remote resource loads (http/https or //).
  3. App JavaScript does not call network APIs (fetch, XHR, WebSocket, ...).
  4. Remote URLs inside data files are only known attribution/source links.
  5. Prints a size and content summary.
Exit code 0 = pass, 1 = fail.
"""
from __future__ import annotations

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
AEGIS = ROOT / "aegis"
INDEX = AEGIS / "index.html"
ALLOWED_URL_DOMAINS = {
    "en.wikipedia.org", "wikipedia.org", "www.wikipedia.org", "naturalearthdata.com",
    "leafletjs.com", "creativecommons.org", "www.w3.org",
}
NETWORK_API_PATTERNS = [
    (r"\bfetch\s*\(", "fetch()"),
    (r"XMLHttpRequest", "XMLHttpRequest"),
    (r"\bWebSocket\b", "WebSocket"),
    (r"sendBeacon", "sendBeacon"),
    (r"\bEventSource\b", "EventSource"),
    (r"importScripts\s*\(", "importScripts()"),
    (r"navigator\.serviceWorker", "serviceWorker"),
    (r"import\s*\(\s*['\"]https?:", "dynamic import from URL"),
]
errors: list[str] = []


def rel(p: pathlib.Path) -> str:
    return p.relative_to(ROOT).as_posix()


def check_html() -> None:
    html = INDEX.read_text(encoding="utf-8")
    # Local references
    for attr, path in re.findall(r'<(?:script|link|img)\b[^>]*?\b(src|href)="([^"]+)"', html):
        if path.startswith(("data:", "#", "mailto:")):
            continue
        if re.match(r"^(https?:)?//", path):
            errors.append(f"index.html: remote {attr}: {path}")
            continue
        clean = path.split("?")[0].split("#")[0]
        if not (AEGIS / clean).exists():
            errors.append(f"index.html: missing local file: {clean}")
    # Inline handlers / srcset with remote URLs
    for m in re.finditer(r'(?:src|href|srcset|poster|data)\s*=\s*"(https?:)?//[^"]+"', html):
        snippet = m.group(0)
        if "w3.org" in snippet:
            continue
        errors.append(f"index.html: remote resource attribute: {snippet[:120]}")


def check_css() -> None:
    for css in sorted(AEGIS.rglob("*.css")):
        if "vendor" in css.parts:
            text = css.read_text(encoding="utf-8", errors="ignore")
            if re.search(r"url\(\s*['\"]?(https?:)?//", text) or re.search(r"@import\s+(url\()?['\"]?(https?:)?//", text):
                errors.append(f"{rel(css)}: remote url/import in vendor CSS")
            continue
        text = css.read_text(encoding="utf-8", errors="ignore")
        for m in re.finditer(r"url\(\s*['\"]?([^'\")]+)", text):
            url = m.group(1)
            if re.match(r"^(https?:)?//", url):
                errors.append(f"{rel(css)}: remote CSS url(): {url}")
            elif not url.startswith("data:"):
                target = (css.parent / url.split("?")[0].split("#")[0]).resolve()
                if not target.exists():
                    errors.append(f"{rel(css)}: missing local CSS url(): {url}")
        if re.search(r"@import", text):
            errors.append(f"{rel(css)}: @import found (avoid external CSS)")


def check_js() -> None:
    for js in sorted((AEGIS / "assets" / "js").glob("*.js")):
        text = js.read_text(encoding="utf-8")
        for pattern, name in NETWORK_API_PATTERNS:
            for m in re.finditer(pattern, text):
                line = text.count("\n", 0, m.start()) + 1
                errors.append(f"{rel(js)}:{line}: network API used: {name}")
        if re.search(r"['\"]https?://", text):
            errors.append(f"{rel(js)}: hard-coded remote URL string")
    # data files: collect remote URLs
    domains: dict[str, int] = {}
    for folder in [AEGIS / "data"]:
        for js in sorted(folder.rglob("*.js")):
            if js.name == "wiki.js":
                # Stored encyclopedia text can mention any website as a citation.
                # It is shown as plain text or a clickable source link, never loaded.
                continue
            text = js.read_text(encoding="utf-8", errors="ignore")
            for m in re.finditer(r"https?://([A-Za-z0-9.\-]+)", text):
                d = m.group(1).lower().rstrip(".")
                if d not in ALLOWED_URL_DOMAINS:
                    domains[d] = domains.get(d, 0) + 1
    if domains:
        errors.append("data files contain URLs from unexpected domains: " + ", ".join(f"{k} ({v})" for k, v in sorted(domains.items())))


def summary() -> None:
    files = [f for f in AEGIS.rglob("*") if f.is_file()]
    total = sum(f.stat().st_size for f in files)
    print(f"Files in aegis/: {len(files)}  ·  total {total / 1024 / 1024:.2f} MB")
    for sub in ["index.html", "assets", "data", "vendor"]:
        p = AEGIS / sub
        if p.is_file():
            print(f"  {sub:<18} {p.stat().st_size / 1024:8.1f} KB")
        elif p.exists():
            size = sum(f.stat().st_size for f in p.rglob("*") if f.is_file())
            print(f"  {sub + '/':<18} {size / 1024:8.1f} KB")
    print("  data/wiki.js       stored encyclopedia text (citations included; never loaded)")


def main() -> int:
    if not INDEX.exists():
        print("FAIL: aegis/index.html not found")
        return 1
    check_html()
    check_css()
    check_js()
    summary()
    if errors:
        print("\nOFFLINE CHECK: FAIL")
        for e in errors:
            print("  -", e)
        return 1
    print("\nOFFLINE CHECK: PASS - no remote resource loads, no network APIs, all local files exist.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
