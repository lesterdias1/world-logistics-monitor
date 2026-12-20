#!/usr/bin/env python3
"""Read-only quality monitor for WLM's public incident register.

Checks public HTML structure, source-link reachability and review-date freshness.
It never edits or publishes incident content.
"""
from __future__ import annotations

import json
import re
import sys
from datetime import date, datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "incident-register.html"
REPORT = ROOT / "incident-quality-report.json"
FRESHNESS_DAYS = 14
TIMEOUT_SECONDS = 15


class RegisterParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.incidents = []
        self.links = []
        self._article = None
        self._in_h2 = False
        self._in_meta = False
        self._title_parts = []
        self._meta_parts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article" and "incident-card" in attrs.get("class", "").split():
            self._article = {"id": attrs.get("id"), "title": "", "last_checked": None, "sources": []}
            self.incidents.append(self._article)
        elif self._article and tag == "h2":
            self._in_h2 = True
            self._title_parts = []
        elif self._article and tag == "div" and "incident-meta" in attrs.get("class", "").split():
            self._in_meta = True
            self._meta_parts = []
        elif self._article and tag == "a" and attrs.get("href", "").startswith(("http://", "https://")):
            link = {"url": attrs["href"], "label": ""}
            self._article["sources"].append(link)
            self.links.append(link)
        elif self._article and tag == "a" and attrs.get("href", "").startswith("#"):
            pass

    def handle_data(self, data):
        if self._in_h2:
            self._title_parts.append(data)
        if self._in_meta:
            self._meta_parts.append(data)

    def handle_endtag(self, tag):
        if tag == "h2" and self._in_h2:
            self._article["title"] = " ".join("".join(self._title_parts).split())
            self._in_h2 = False
        elif tag == "div" and self._in_meta:
            value = " ".join("".join(self._meta_parts).split())
            match = re.search(r"Last checked:\\s*(\\d{1,2} [A-Za-z]+ \\d{4})", value)
            if match and self._article["last_checked"] is None:
                self._article["last_checked"] = match.group(1)
            self._in_meta = False
        elif tag == "a" and self._article and self._article["sources"]:
            # The last source anchor is the one currently being closed.
            link = self._article["sources"][-1]
            if not link["label"]:
                link["label"] = " ".join(link.get("_parts", []))
        elif tag == "article" and self._article:
            self._article = None


def parse_register(html: str):
    parser = RegisterParser()
    parser.feed(html)
    return parser.incidents


def check_url(url: str) -> dict:
    headers = {"User-Agent": "WLM-Incident-Quality-Monitor/1.0 (+https://worldlogisticsmonitor.com/)"}
    for method in ("HEAD", "GET"):
        request = Request(url, headers=headers, method=method)
        try:
            with urlopen(request, timeout=TIMEOUT_SECONDS) as response:
                return {"url": url, "status": "reachable", "http_status": response.status}
        except HTTPError as exc:
            if method == "HEAD" and exc.code in (403, 405, 501):
                continue
            return {"url": url, "status": "unreachable", "http_status": exc.code, "error": str(exc)}
        except (URLError, TimeoutError, OSError) as exc:
            if method == "HEAD":
                continue
            return {"url": url, "status": "unreachable", "error": str(exc)}
    return {"url": url, "status": "unreachable", "error": "HEAD/GET request failed"}


def run_checks(html: str, today: date | None = None, link_checker=check_url):
    today = today or datetime.now(timezone.utc).date()
    incidents = parse_register(html)
    errors, warnings = [], []
    if not incidents:
        errors.append("No incident-card articles found.")
    for incident in incidents:
        ident = incident.get("id")
        if not ident:
            errors.append("An incident card is missing a stable id.")
        if not incident.get("title"):
            errors.append(f"{ident or 'Unknown incident'}: missing headline.")
        if not incident.get("sources"):
            errors.append(f"{ident or 'Unknown incident'}: no external source links.")
        raw_date = incident.get("last_checked")
        if not raw_date:
            errors.append(f"{ident or 'Unknown incident'}: missing last-checked date.")
        else:
            try:
                checked = datetime.strptime(raw_date, "%d %B %Y").date()
                age = (today - checked).days
                if age < 0:
                    errors.append(f"{ident}: last-checked date is in the future ({raw_date}).")
                elif age > FRESHNESS_DAYS:
                    warnings.append(f"{ident}: review is {age} days old (last checked {raw_date}).")
            except ValueError:
                errors.append(f"{ident}: invalid last-checked date ({raw_date}).")
    links = [link_checker(link["url"]) for incident in incidents for link in incident["sources"]]
    for result in links:
        if result["status"] != "reachable":
            warnings.append(f"Source link could not be verified: {result['url']} ({result.get('error', result.get('http_status'))})")
    return {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "page": "incident-register.html",
        "incident_count": len(incidents),
        "source_link_count": len(links),
        "incidents": incidents,
        "source_checks": links,
        "errors": errors,
        "warnings": warnings,
        "result": "fail" if errors else ("review-needed" if warnings else "pass"),
        "editorial_approval": "not assessed; human approval remains mandatory",
    }


def main():
    if not PAGE.exists():
        print(f"ERROR: {PAGE} not found", file=sys.stderr)
        return 2
    report = run_checks(PAGE.read_text(encoding="utf-8"))
    REPORT.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\\n", encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 1 if report["errors"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
