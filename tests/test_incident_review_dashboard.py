import unittest
from scripts.render_incident_review_dashboard import render_dashboard


class IncidentReviewDashboardTests(unittest.TestCase):
    def test_dashboard_shows_incident_and_source_review(self):
        report = {
            "result": "pass",
            "generated_at_utc": "2026-12-20T10:00:00+00:00",
            "incident_count": 1,
            "source_link_count": 1,
            "incidents": [{
                "id": "sample-001",
                "title": "Sample port disruption",
                "last_checked": "18 December 2026",
                "sources": [{"url": "https://example.com/source"}],
            }],
            "source_checks": [{"url": "https://example.com/source", "status": "reachable"}],
            "errors": [],
            "warnings": [],
        }
        dashboard = render_dashboard(report)
        self.assertIn("sample-001", dashboard)
        self.assertIn("18 December 2026", dashboard)
        self.assertIn("1/1 reachable", dashboard)
        self.assertIn("Human review required", dashboard)
        self.assertIn("Publication action by automation: none", dashboard)

    def test_unreachable_source_is_flagged(self):
        report = {
            "result": "review-needed",
            "incidents": [{
                "id": "sample-002",
                "title": "Sample disruption",
                "last_checked": "18 December 2026",
                "sources": [{"url": "https://example.com/source"}],
            }],
            "source_checks": [{"url": "https://example.com/source", "status": "unreachable"}],
            "errors": [],
            "warnings": ["Source link could not be verified"],
        }
        dashboard = render_dashboard(report)
        self.assertIn("0/1 reachable", dashboard)
        self.assertIn("1 source link(s) need checking", dashboard)
        self.assertIn("## Warnings", dashboard)


if __name__ == "__main__":
    unittest.main()
