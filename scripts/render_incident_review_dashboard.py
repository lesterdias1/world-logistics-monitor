#!/usr/bin/env python3
"""Render a private, read-only incident evidence review dashboard.

The dashboard is written to the GitHub Actions job summary, not to the public
GitHub Pages site. It reports monitor observations only; it cannot approve or
change incident content.
"""
from __future__ import annotations

import json
import os
from pathlib import Path


def render_dashboard(report: dict) -> str:
    checks = {item["url"]: item for item in report.get("source_checks", [])}
    lines = [
        "# WLM — Incident Evidence Review",
        "",
        f"**Monitor result:** {report.get('result', 'unknown')}  ",
        f"**Generated (UTC):** {report.get('generated_at_utc', 'not recorded')}  ",
        f"**Incidents reviewed by monitor:** {report.get('incident_count', 0)}  ",
        f"**Source links checked:** {report.get('source_link_count', 0)}",
        "",
        "> Internal review aid. Automated checks do not assess evidence sufficiency,",
        "> operational truth, editorial approval or permission to publish. Human review",
        "> and explicit approval remain mandatory for every material public change.",
        "",
        "| Incident | Last checked | Source evidence | Automated flag | Human decision |",
        "|---|---|---:|---|---|",
    ]
    for incident in report.get("incidents", []):
        links = incident.get("sources", [])
        results = [checks.get(link.get("url", ""), {}) for link in links]
        reachable = sum(1 for result in results if result.get("status") == "reachable")
        failed = len(results) - reachable
        evidence = f"{reachable}/{len(results)} reachable"
        flag = "No automated flag" if failed == 0 else f"{failed} source link(s) need checking"
        title = (incident.get("title") or "Headline missing").replace("|", "\\|")
        ident = incident.get("id") or "ID missing"
        checked = incident.get("last_checked") or "Date missing"
        lines.append(f"| **{ident}** — {title} | {checked} | {evidence} | {flag} | **Human review required** |")
    if report.get("errors"):
        lines.extend(["", "## Structural errors"])
        lines.extend(f"- {item}" for item in report["errors"])
    if report.get("warnings"):
        lines.extend(["", "## Warnings"])
        lines.extend(f"- {item}" for item in report["warnings"])
    if not report.get("errors") and not report.get("warnings"):
        lines.extend(["", "## Automated findings", "", "No structural errors, stale-review warnings or unreachable source links were detected in this run. This is not an editorial approval."])
    lines.extend(["", "## Review checklist", "",
                  "- [ ] Confirm each source supports the material claims and current scope.",
                  "- [ ] Check for newer primary-source updates and unresolved contradictions.",
                  "- [ ] Confirm uncertainties, constraints and attribution remain accurate.",
                  "- [ ] Record an actual evidence review before changing any last-checked date.",
                  "- [ ] Obtain explicit approval of exact public wording before publication or status changes.",
                  "",
                  "**Publication action by automation: none.**"])
    return "\n".join(lines) + "\n"


def main() -> int:
    report_path = Path("incident-quality-report.json")
    if not report_path.exists():
        print("Incident quality report not found.")
        return 1
    report = json.loads(report_path.read_text(encoding="utf-8"))
    dashboard = render_dashboard(report)
    Path("incident-review-dashboard.md").write_text(dashboard, encoding="utf-8")
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as handle:
            handle.write(dashboard)
    else:
        print(dashboard)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
