#!/usr/bin/env python3
"""Collect logistics headlines from publisher RSS/Atom feeds into news.json."""
import json, re, html\nfrom calendar import timegm
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
import feedparser

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "news.json"
FEEDS = [
    ("FreightWaves", "https://www.freightwaves.com/feed"),
    ("Splash247", "https://splash247.com/feed/"),
    ("Air Cargo News", "https://www.aircargonews.net/feed/"),
    ("Supply Chain Dive", "https://www.supplychaindive.com/feeds/news/"),
    ("ET Infra", "https://infra.economictimes.indiatimes.com/rss/ports-shipping"),
    ("RailFreight", "https://www.railfreight.com/feed/"),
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
def category(text):
    for label, pattern in RULES:
        if re.search(pattern, text, re.I): return label
    return "Supply Chain"
def image_for(entry):
    for media in entry.get("media_content", []):
        if media.get("url"): return media["url"]
    for link in entry.get("links", []):
        if link.get("type", "").startswith("image/"): return link.get("href")
    match = re.search(r'<img[^>]+src=["\']([^"\']+)', entry.get("summary", ""), re.I)
    return match.group(1) if match else ""
def date_for(entry):
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    if parsed:
        from time import mktime
        return datetime.fromtimestamp(mktime(parsed), timezone.utc).strftime("%d %b %Y")
    return "Recent"
def main():
    collected, seen = [], set()
    for source, url in FEEDS:
        try:
            feed = feedparser.parse(url)
            for item in feed.entries[:35]:
                title = plain(item.get("title", ""))
                link = item.get("link", "")
                if not title or not link or link in seen: continue
                seen.add(link)
                summary = plain(item.get("summary", item.get("description", "")))
                collected.append({
                    "category": category(title + " " + summary),
                    "title": title[:180],
                    "description": (summary or "Read the original report from the publisher.")[:260],
                    "source": source,
                    "date": date_for(item),
                    "url": link,
                    "image": image_for(item),
                })
        except Exception as exc:
            print(f"Feed failed: {source}: {exc}")
    collected.sort(key=lambda a: a["_sort"], reverse=True)\n    for article in collected: article.pop("_sort", None)
    if not collected and OUTPUT.exists():
        print("No feeds responded; keeping previous news.json unchanged.")
        return
    payload = {"updated_at": datetime.now(timezone.utc).isoformat(), "articles": collected[:60]}
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(payload['articles'])} articles to {OUTPUT}")
if __name__ == "__main__": main()
