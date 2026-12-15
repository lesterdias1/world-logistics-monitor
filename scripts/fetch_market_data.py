#!/usr/bin/env python3
"""Collect public LinerIndex market indicators for the WLM dashboard.

The collector deliberately preserves provider errors and never invents values.
"""
import json
import urllib.request
import urllib.error
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "market-data.json"
BASE = "https://linerindex.com"
DATASETS = [
    {"id":"lmi","name":"Maritime activity index","path":"/api/v1/lmi","description":"LinerIndex Maritime Activity Index; derived activity indicator.","source":"LinerIndex"},
    {"id":"rate_moves","name":"Freight-rate movements","path":"/api/v1/rate-moves","description":"Largest published freight-rate index movements by lane; provider comparison dates are retained.","source":"Freightos Baltic Index via LinerIndex"},
    {"id":"lanes","name":"Global trade lanes","path":"/api/v1/lanes","description":"Published lane index and transit information, where available.","source":"LinerIndex / Freightos"},
    {"id":"overview","name":"Port activity overview","path":"/api/v1/overview","description":"Port activity overview and featured-port indicators.","source":"IMF PortWatch via LinerIndex"},
    {"id":"freshness","name":"Source freshness","path":"/api/v1/freshness","description":"Latest available data date by underlying source.","source":"LinerIndex"},
]

def fetch(item):
    req = urllib.request.Request(BASE + item["path"], headers={"Accept":"application/json","User-Agent":"WorldLogisticsMonitor/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            raw = response.read(2_000_000)
            payload = json.loads(raw.decode("utf-8"))
            return {**item, "status":"available", "http_status":response.status, "checked_at":datetime.now(timezone.utc).isoformat(), "data":payload}
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = exc.read(1000).decode("utf-8", "replace")
        except Exception:
            pass
        return {**item, "status":"unavailable", "http_status":exc.code, "message":("Provider returned HTTP " + str(exc.code) + (": " + detail[:300] if detail else "")), "checked_at":datetime.now(timezone.utc).isoformat()}
    except Exception as exc:
        return {**item, "status":"unavailable", "http_status":None, "message":"Collection error: " + str(exc)[:300], "checked_at":datetime.now(timezone.utc).isoformat()}

def main():
    results = [fetch(item) for item in DATASETS]
    payload = {"updated_at":datetime.now(timezone.utc).isoformat(), "provider":"LinerIndex", "disclaimer":"Derived third-party indicators, not live freight quotes. Missing or unavailable data is not estimated.", "datasets":results}
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for item in results:
        print(item["id"] + ": " + item["status"] + " (" + str(item.get("http_status")) + ")")
    print("Wrote market-data.json")

if __name__ == "__main__":
    main()
