import unittest
from datetime import date
from scripts.incident_quality_monitor import run_checks

HTML = """
<article class="incident-card" id="sample">
  <h2>Sample logistics disruption</h2>
  <div class="incident-meta">Last checked: 18 December 2026 · Source-led review.</div>
  <div class="source-links"><a href="https://example.com/source">Official source</a></div>
</article>
"""

class IncidentQualityMonitorTests(unittest.TestCase):
    def test_valid_record_passes_with_reachable_source(self):
        report = run_checks(HTML, today=date(2026, 12, 20),
                            link_checker=lambda url: {"url": url, "status": "reachable", "http_status": 200})
        self.assertEqual(report["result"], "pass")
        self.assertEqual(report["incident_count"], 1)
        self.assertEqual(report["source_link_count"], 1)

    def test_missing_source_is_structural_error(self):
        page = HTML.replace('<div class="source-links"><a href="https://example.com/source">Official source</a></div>', "")
        report = run_checks(page, today=date(2026, 12, 20),
                            link_checker=lambda url: {"url": url, "status": "reachable"})
        self.assertTrue(any("no external source links" in error for error in report["errors"]))
        self.assertEqual(report["result"], "fail")

    def test_stale_review_and_unreachable_source_are_warnings(self):
        report = run_checks(HTML, today=date(2027, 1, 10),
                            link_checker=lambda url: {"url": url, "status": "unreachable", "error": "test"})
        self.assertEqual(report["result"], "review-needed")
        self.assertTrue(report["warnings"])

if __name__ == "__main__":
    unittest.main()
