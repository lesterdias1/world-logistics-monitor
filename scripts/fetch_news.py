#!/usr/bin/env python3
"""Collect logistics headlines from publisher RSS/Atom feeds into news.json."""
import json
import re
import html
from calendar import timegm
from datetime import datetime, timezone
from pathlib import Path
import feedparser

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "news.json"
FEEDS = [
    ("FreightWaves", "http://feeds.feedburner.com/Freightwaves", None),
    ("The Loadstar", "https://theloadstar.com/feed/", None),
    ("gCaptain", "https://gcaptain.com/feed/", "Shipping"),
    ("Splash247", "https://splash247.com/feed/", None),
    ("Air Cargo News", "https://www.aircargonews.net/feed/", "Aviation"),
    ("Supply Chain Dive", "https://www.supplychaindive.com/feeds/news/", "Supply Chain"),
    ("ET Infra · Ports & Shipping", "https://infra.economictimes.indiatimes.com/rss/ports-shipping", "Shipping"),
    ("ET Infra · Railways", "https://infra.economictimes.indiatimes.com/rss/railways", "Rail"),
    ("ET Infra · Roads & Highways", "https://infra.economictimes.indiatimes.com/rss/roads-highways", "Road"),
    ("ET Infra · Aviation", "https://infra.economictimes.indiatimes.com/rss/aviation", "Aviation"),
    ("Air Cargo Week", "https://aircargoweek.com/feed/", "Aviation"),
    ("The STAT Trade Times", "https://www.stattimes.com/feed/", "Aviation"),
    ("RailFreight", "https://www.railfreight.com/feed/", "Rail"),
    ("Railway Gazette International", "https://www.railwaygazette.com/149.rss", "Rail"),
    ("Railway Pro", "https://www.railwaypro.com/wp/feed/", "Rail"),
    ("Railway Track & Structures", "https://www.rtands.com/feed/", "Rail"),
]
RULES = [
    ("Aviation", r"air cargo|air freight|aviation|airport|airline"),
    ("Rail", r"rail freight|railway|rail cargo|locomotive|intermodal rail"),
    ("Road", r"road freight|truck|trucking|road transport|haulage|last mile"),
    ("Shipping", r"shipping|maritime|port|container|vessel|tanker|ocean freight"),
    ("Supply Chain", r"supply chain|logistics|warehouse|freight|procurement|distribution"),
]

def plain(value):
    value = re.sub(r"<[^>]+>", " ", value or "")
    return re.sub(r"\s+", " ", html.unescape(value)).strip()

def category(text, preferred=None):
    if preferred:
        return preferred
    for label, pattern in RULES:
        if re.search(pattern, text, re.I):
            return label
    return "Supply Chain"

def image_for(entry):
    for media in entry.get("media_content", []):
        if media.get("url"):
            return media["url"]
    for link in entry.get("links", []):
        if link.get("type", "").startswith("image/"):
            return link.get("href")
    match = re.search(r"<img[^>]+src=['\"]([^'\"]+)", entry.get("summary", ""), re.I)
    return match.group(1) if match else ""

def main():
    collected, seen = [], set()
    for source, url, preferred_category in FEEDS:
        try:
            feed = feedparser.parse(url)
            status = getattr(feed, "status", None)
            entry_count = len(feed.entries)
            if status and status >= 400:
                print(f"Feed HTTP issue: {source}: HTTP {status}; entries={entry_count}")
            elif not entry_count:
                print(f"Feed empty: {source}; status={status}; bozo={getattr(feed, 'bozo', False)}")
            else:
                print(f"Feed OK: {source}; status={status}; entries={entry_count}")
            for item in feed.entries[:35]:
                title = plain(item.get("title", ""))
                link = item.get("link", "")
                if not title or not link or link in seen:
                    continue
                seen.add(link)
                summary = plain(item.get("summary", item.get("description", "")))
                parsed = item.get("published_parsed") or item.get("updated_parsed")
                collected.append({
                    "category": category(title + " " + summary, preferred_category),
                    "title": title[:180],
                    "description": (summary or "Read the original report from the publisher.")[:260],
                    "source": source,
                    "date": datetime.fromtimestamp(timegm(parsed), timezone.utc).strftime("%d %b %Y") if parsed else "Recent",
                    "url": link,
                    "image": image_for(item),
                    "_sort": timegm(parsed) if parsed else 0,
                })
        except Exception as exc:
            print(f"Feed failed: {source}: {exc}")

    # Keep the front page genuinely international and avoid one high-volume publisher
    # crowding out every other newsroom. ET Infra is retained as one regional source.
    collected.sort(key=lambda article: article["_sort"], reverse=True)
    balanced, publisher_counts = [], {}
    for article in collected:
        publisher = article["source"].split(" · ")[0]
        limit = 12 if publisher == "ET Infra" else 10
        if publisher_counts.get(publisher, 0) >= limit:
            continue
        publisher_counts[publisher] = publisher_counts.get(publisher, 0) + 1
        article.pop("_sort", None)
        balanced.append(article)
    collected = balanced

    if not collected and OUTPUT.exists():
        print("No feeds responded; keeping previous news.json unchanged.")
        return

    payload = {"updated_at": datetime.now(timezone.utc).isoformat(), "articles": collected[:80]}
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(payload['articles'])} articles to {OUTPUT}")

if __name__ == "__main__":
    main()
