#!/usr/bin/env python3
"""Collect relevant global logistics headlines from publisher RSS/Atom feeds."""
import json
import re
import html
import socket
import urllib.error
import urllib.request
from calendar import timegm
from datetime import datetime, timezone, timedelta
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

import feedparser

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "news.json"
USER_AGENT = "WorldLogisticsMonitor/1.0 (+https://worldlogisticsmonitor.com; news feed reader)"
FEED_TIMEOUT = 22
MAX_FEED_AGE_DAYS = 45

# Blocked feeds are replaced with alternate publisher feeds. Air Cargo News is
# retained: independent feed monitoring reports it active, so retry with a
# normal browser-style User-Agent before deciding it needs replacement.
FEEDS = [
    ("FreightWaves", "http://feeds.feedburner.com/Freightwaves", None),
    ("The Loadstar", "https://theloadstar.com/feed/", None),
    ("gCaptain", "https://gcaptain.com/feed/", "Shipping"),
    ("Splash247", "https://splash247.com/feed/", "Shipping"),
    ("Supply Chain Dive", "https://www.supplychaindive.com/feeds/news/", "Supply Chain"),
    ("ET Infra · Ports & Shipping", "https://infra.economictimes.indiatimes.com/rss/ports-shipping", "Shipping"),
    ("ET Infra · Railways", "https://infra.economictimes.indiatimes.com/rss/railways", "Rail"),
    ("ET Infra · Roads & Highways", "https://infra.economictimes.indiatimes.com/rss/roads-highways", "Road"),
    ("ET Infra · Aviation", "https://infra.economictimes.indiatimes.com/rss/aviation", "Aviation"),
    ("Air Cargo Week", "https://aircargoweek.com/feed/", "Aviation"),
    ("The STAT Trade Times", "https://www.stattimes.com/feed/", "Aviation"),
    ("Cargo Newswire", "https://cargonewswire.com/feed/", "Aviation"),
    ("Transport Topics", "https://www.ttnews.com/rss.xml", "Road"),
    ("DAT", "https://www.dat.com/blog/feed", "Road"),
    ("Trucking Dive", "https://www.truckingdive.com/feeds/news/", "Road"),
    ("Land Line", "https://landline.media/feed/", "Road"),
    ("Heavy Duty Trucking", "https://www.truckinginfo.com/rss", "Road"),
    ("Indian Transport & Logistics News", "https://www.itln.in/feed", "Road"),
    ("Progressive Railroading", "https://www.progressiverailroading.com/rss/prnews.asp", "Rail"),
    ("Railway Track & Structures", "https://www.rtands.com/feed/", "Rail"),
]

# Strongly off-topic stories should not enter a logistics intelligence feed.
EXCLUDE = re.compile(
    r"\b("
    r"job opening|jobs? fair|career fair|hiring framework|pilot hiring|"
    r"flight attendant|cabin crew|passenger experience|tourism campaign|"
    r"road markings?|street markings?|municipal beautification|"
    r"school bus|commuter rail timetable|sports sponsorship|"
    r"celebrity|award winners|obituary|rocket fuel|space launch|launch vehicle|spacecraft propulsion|"
    r"christmas quiz|holiday quiz|merry christmas from|happy holidays from|season greetings from|"
    r"father christmas|santa claus|festive greetings|holiday wishes|christmas wishes|"
    r"top 10 .* blog posts|year.?end quiz"
    r")\b", re.I
)
ROAD_EDITORIAL_EXCLUDE = re.compile(
    r"\b(trucking owner.?s? fraud scheme|owner.?s? fraud scheme|emerging leader)\b", re.I
)
FREIGHT_SIGNAL = re.compile(
    r"\b(cargo|freight|container|intermodal|logistics|supply chain|"
    r"port|terminal|shipping|maritime|vessel|tanker|bulk carrier|"
    r"warehouse|distribution|fulfilment|fulfillment|customs|"
    r"freight forward|air waybill|airfreight|air freight|"
    r"rail freight|freight train|truckload|haulage|drayage|"
    r"teu| teu|port call|cargo handling|cargo airline)\b", re.I
)
INFRA_SIGNAL = re.compile(
    r"\b(port|terminal|railway|railroad|truck|trucking|"
    r"shipping|freight|cargo|warehouse|"
    r"border crossing|customs|canal|shipping lane)\b", re.I
)

def plain(value):
    value = re.sub(r"<[^>]+>", " ", value or "")
    return re.sub(r"\s+", " ", html.unescape(value)).strip()

def clean_summary(value, limit=360):
    """Return a readable feed summary without cutting a word or sentence."""
    value = plain(value)
    value = re.sub(r"\\s+", " ", value).strip()
    if not value:
        return "Read the original report from the publisher."
    if len(value) <= limit:
        return value
    boundary = max(value.rfind(mark, 0, limit + 1) for mark in (". ", "! ", "? "))
    if boundary >= int(limit * 0.55):
        return value[:boundary + 1].rstrip()
    cut = value.rfind(" ", 0, limit - 1)
    return (value[:cut if cut > 0 else limit - 1].rstrip(" ,;:-") + "…")


def clean_image_url(url):
    """Accept only absolute HTTP(S) image URLs from publisher feeds."""
    try:
        parts = urlsplit((url or "").strip())
        if parts.scheme.lower() not in ("http", "https") or not parts.netloc:
            return ""
        return urlunsplit((parts.scheme.lower(), parts.netloc, parts.path, parts.query, ""))
    except Exception:
        return ""


def clean_url(url):
    try:
        parts = urlsplit(url.strip())
        if parts.scheme not in ("http", "https") or not parts.netloc:
            return ""
        query = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
                 if not k.lower().startswith("utm_") and k.lower() not in {"fbclid", "gclid"}]
        return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), parts.path.rstrip("/") or "/", urlencode(query), ""))
    except Exception:
        return ""

def article_is_relevant(title, summary):
    text = f"{title} {summary}"
    # Keep space/aerospace stories out unless they are explicitly about moving
    # freight, cargo, equipment or supply-chain operations.
    if EXCLUDE.search(title) or ROAD_EDITORIAL_EXCLUDE.search(title):
        return False
    if re.search(r"\b(passenger|commuter|tourism|holiday flights?)\b", title, re.I) and not FREIGHT_SIGNAL.search(text):
        return False
    return bool(FREIGHT_SIGNAL.search(text) or INFRA_SIGNAL.search(title))

def category(text, preferred=None):
    # Score direct subject-matter signals rather than returning the first
    # keyword match. This prevents incidental words such as "shipping" in an
    # air-cargo forecast from overriding the article's actual topic.
    rules = {
        "Shipping": [
            (5, r"\b(port|container terminal|terminal operator|vessel|tanker|ocean freight|container line|port call|bulk carrier|canal|shipping lane|dockworker)\b"),
            (2, r"\b(shipping|maritime|teu)\b"),
        ],
        "Aviation": [
            (6, r"\b(air cargo|airfreight|air freight|cargo airline|cargo aircraft|freighter|air waybill|cargo terminal|airport cargo|ground handler)\b"),
            (2, r"\b(aviation|airline|airport)\b"),
        ],
        "Rail": [
            (6, r"\b(rail freight|freight train|rail cargo|intermodal rail|railway freight|railroad freight|rail terminal)\b"),
            (2, r"\b(railway|railroad|locomotive)\b"),
        ],
        "Road": [
            (6, r"\b(road freight|truckload|trucking|haulage|drayage|long-haul truck|freight truck|road transport|last mile delivery|truck fleet|freight broker|ltl terminal|class 8 truck|truck parking|owner-operator)\b"),
            (4, r"\b(truck|trucks|fleet|diesel)\b"),
            (2, r"\b(road transport|highway freight)\b"),
        ],
        "Supply Chain": [
            (4, r"\b(supply chain|warehouse|distribution|procurement|fulfilment|fulfillment|customs|freight forwarder)\b"),
            (1, r"\b(logistics)\b"),
        ],
    }
    scores = {
        label: sum(weight for weight, pattern in patterns if re.search(pattern, text, re.I))
        for label, patterns in rules.items()
    }
    best = max(scores, key=scores.get)
    if scores[best] > 0:
        return best
    return preferred if preferred in rules else "Supply Chain"

def image_for(entry):
    for media in entry.get("media_content", []):
        if media.get("url"):
            return media["url"]
    for link in entry.get("links", []):
        if link.get("type", "").startswith("image/"):
            return link.get("href")
    match = re.search(r"<img[^>]+src=['\"]([^'\"]+)", entry.get("summary", ""), re.I)
    return match.group(1) if match else ""

def fetch_feed(url):
    request = urllib.request.Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "application/atom+xml, application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    })
    with urllib.request.urlopen(request, timeout=FEED_TIMEOUT) as response:
        status = response.status
        body = response.read()
        content_type = response.headers.get("Content-Type", "")
    parsed = feedparser.parse(body)
    return parsed, status, content_type

def main():
    collected, seen_urls, seen_titles = [], set(), set()
    now = datetime.now(timezone.utc)
    for source, url, preferred_category in FEEDS:
        try:
            feed, status, content_type = fetch_feed(url)
            entry_count = len(feed.entries)
            if status >= 400:
                print(f"Feed HTTP issue: {source}: HTTP {status}; entries={entry_count}")
                continue
            if not entry_count:
                print(f"Feed empty: {source}; status={status}; bozo={getattr(feed, 'bozo', False)}; type={content_type}")
                continue
            print(f"Feed OK: {source}; status={status}; entries={entry_count}; type={content_type}")
            accepted = 0
            for item in feed.entries[:50]:
                title = plain(item.get("title", ""))
                link = clean_url(item.get("link", ""))
                if not title or not link:
                    continue
                summary = plain(item.get("summary", item.get("description", "")))
                if not article_is_relevant(title, summary):
                    continue
                title_key = re.sub(r"[^a-z0-9]+", " ", title.lower()).strip()
                if link in seen_urls or title_key in seen_titles:
                    continue
                parsed_date = item.get("published_parsed") or item.get("updated_parsed")
                timestamp = timegm(parsed_date) if parsed_date else 0
                if timestamp:
                    published = datetime.fromtimestamp(timestamp, timezone.utc)
                    if published < now - timedelta(days=MAX_FEED_AGE_DAYS) or published > now + timedelta(days=2):
                        continue
                seen_urls.add(link)
                seen_titles.add(title_key)
                collected.append({
                    "category": category(title + " " + summary, preferred_category),
                    "title": title[:180],
                    "description": clean_summary(summary),
                    "source": source,
                    "date": datetime.fromtimestamp(timestamp, timezone.utc).strftime("%d %b %Y") if timestamp else "Recent",
                    "url": link,
                    "image": clean_image_url(image_for(item)),
                    "_sort": timestamp,
                })
                accepted += 1
            print(f"Feed screened: {source}; accepted={accepted}; rejected_or_duplicate={max(0, entry_count-accepted)}")
        except urllib.error.HTTPError as exc:
            print(f"Feed HTTP issue: {source}: HTTP {exc.code}")
        except (urllib.error.URLError, socket.timeout, TimeoutError) as exc:
            print(f"Feed connection issue: {source}: {exc}")
        except Exception as exc:
            print(f"Feed failed: {source}: {exc}")

    collected.sort(key=lambda article: article["_sort"], reverse=True)

    # Keep a healthy mix without allowing a single publisher to dominate.
    balanced, publisher_counts, category_counts = [], {}, {}
    publisher_limit = 10
    category_limit = 28
    for article in collected:
        publisher = article["source"].split(" · ")[0]
        cat = article["category"]
        if publisher_counts.get(publisher, 0) >= publisher_limit:
            continue
        if category_counts.get(cat, 0) >= category_limit:
            continue
        publisher_counts[publisher] = publisher_counts.get(publisher, 0) + 1
        category_counts[cat] = category_counts.get(cat, 0) + 1
        article.pop("_sort", None)
        balanced.append(article)

    if not balanced and OUTPUT.exists():
        print("No relevant articles collected; keeping previous news.json unchanged.")
        return

    payload = {"updated_at": datetime.now(timezone.utc).isoformat(), "articles": balanced[:80]}
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Publisher balance: {publisher_counts}")
    print(f"Category balance: {category_counts}")
    print(f"Wrote {len(payload['articles'])} relevant articles to {OUTPUT}")

if __name__ == "__main__":
    main()
