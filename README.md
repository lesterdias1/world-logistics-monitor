# World Logistics Monitor

A responsive editorial-style logistics news and intelligence website.

## Local preview
Open `index.html` in a browser. The site uses a built-in preview set if `news.json` is empty or unavailable.

## Automated news
GitHub Actions runs `scripts/fetch_news.py` twice an hour and commits refreshed headlines to `news.json`. The workflow can also be started manually from **Actions → Refresh logistics news → Run workflow**.

## Sources
FreightWaves, Splash247, Air Cargo News, Supply Chain Dive, ET Infra and RailFreight. Headlines and short descriptions are displayed with links to original publishers; full articles remain on publisher sites.

## Deployment
Enable GitHub Pages for the `main` branch, root folder. The workflow updates the data file on `main`; the static site reads it on each page load.

## Editorial methodology
The public methodology and editorial standards page is available at `methodology.html`. It explains news collection, incident-review levels, market-data limitations, corrections and human review requirements.

## Public Incident Register

The public register is available at `incident-register.html`. It displays only incident notices that have completed human editorial review and received publication approval. The private evidence log and review workbook are not published to the website.

## Search visibility

The root `sitemap.xml` lists canonical public pages and `robots.txt` points crawlers to that sitemap. Search Console ownership, crawl status and indexing requests must still be checked in the verified Google Search Console property; sitemap publication does not guarantee indexing.
