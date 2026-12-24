#!/usr/bin/env python3
"""PDF text checks for the AEGIS audit test.

Reads a JSON job file (path in argv[1]) and prints JSON results to stdout.
Uses pypdf when available. Exit code 2 when pypdf is not installed, so the
caller can skip these checks instead of failing.

Job entry:
  { "name": "...", "file": "/path.pdf", "minPages": 1,
    "headings": ["Section title", ...],
    "steps": [{"h": "step heading", "tail": "last words of step"}, ...],
    "forbidden": ["Skip to content"] }
Result entry adds: pages, missingHeadings, orphanHeadings, splitSteps, forbidden.
"""
import json
import re
import sys
import unicodedata

TERMINAL = re.compile(r'[.!?…:;"”’)\]]$')


def compact(s):
    s = unicodedata.normalize('NFKC', s or '').lower()
    return ''.join(ch for ch in s if ch.isalnum())


def main():
    try:
        from pypdf import PdfReader
    except Exception:
        sys.stderr.write('SKIP pypdf not installed\n')
        sys.exit(2)
    jobs = json.load(open(sys.argv[1], encoding='utf-8'))
    out = []
    for job in jobs:
        reader = PdfReader(job['file'])
        pages = [(p.extract_text() or '') for p in reader.pages]
        page_lines = [[l.strip() for l in t.split('\n') if l.strip()] for t in pages]
        heads = [h for h in job.get('headings', []) if len(compact(h)) >= 4]
        head_c = [(h, compact(h)) for h in heads]
        missing = []
        for h, hc in head_c:
            if not any(hc in compact(t) for t in pages):
                missing.append(h)
        # A heading is orphaned when it is one of the last three lines of a
        # page and the text after it is missing or stops mid-sentence.
        orphans = []
        for i, lines in enumerate(page_lines):
            if i == len(page_lines) - 1 or not lines:
                continue
            last = lines[-1]
            last_open = not TERMINAL.search(last)
            for li in range(max(0, len(lines) - 3), len(lines)):
                lc = compact(lines[li])
                if not lc:
                    continue
                for h, hc in head_c:
                    if lc == hc or (lc.startswith(hc) and len(lc) <= len(hc) + 2):
                        after = len(lines) - 1 - li
                        if after == 0 or (after <= 2 and last_open):
                            orphans.append('page %d: %s' % (i + 1, h))
        split = []
        for st in job.get('steps', []):
            hc, tc = compact(st['h']), compact(st.get('tail', ''))
            if not hc or not tc:
                continue
            on = [i for i, t in enumerate(pages) if hc in compact(t)]
            if on and not any(tc in compact(pages[i]) for i in on):
                split.append(st['h'])
        # Forbidden text must be a whole line (e.g. a printed skip link), so
        # the same words inside an article paragraph do not count.
        forb = []
        for lines in page_lines:
            for l in lines:
                lc = compact(l)
                if not lc:
                    continue
                for f in job.get('forbidden', []):
                    fc = compact(f)
                    if fc and lc == fc and f not in forb:
                        forb.append(f)
        combined = compact(''.join(pages))
        missing_text = [t for t in job.get('expectedText', []) if compact(t) and compact(t) not in combined]
        exact_ok = None
        if 'exactPages' in job:
            exact_ok = len(pages) == job['exactPages']
        out.append({
            'name': job['name'], 'file': job['file'], 'pages': len(pages),
            'missingHeadings': missing[:5], 'orphanHeadings': orphans[:5],
            'splitSteps': split[:5], 'forbidden': forb,
            'exactPagesOk': exact_ok, 'missingText': missing_text[:5]
        })
    json.dump(out, sys.stdout)


if __name__ == '__main__':
    main()
