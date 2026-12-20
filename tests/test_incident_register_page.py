from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class PublicIncidentRegisterPageTests(unittest.TestCase):
    def test_only_three_editorially_approved_notices_are_present(self):
        page = (ROOT / "incident-register.html").read_text(encoding="utf-8")
        self.assertIn("3 incident notices approved for publication", page)
        self.assertIn("gru-dry-import", page)
        self.assertIn("transnet-cyber", page)
        self.assertIn("changi-data", page)
        self.assertNotIn("Hormuz", page)

    def test_each_notice_has_sources_and_qualifications(self):
        page = (ROOT / "incident-register.html").read_text(encoding="utf-8")
        self.assertIn("GEODIS operational update", page)
        self.assertIn("notam_id=13503389", page)
        self.assertNotIn("notam_id=13495630", page)
        self.assertIn("Transnet Port Terminals media statement", page)
        self.assertIn("Changi Airport Group statement", page)
        self.assertIn("backlog", page.lower())
        self.assertIn("investigation continues", page.lower())
        self.assertIn("Last checked: 18 December 2026", page)

    def test_human_editorial_control_remains_explicit(self):
        page = (ROOT / "incident-register.html").read_text(encoding="utf-8")
        self.assertIn("human editorial review and approval", page)
        self.assertIn("a:focus-visible", page)
        self.assertIn("color:#65737c", page)
        self.assertIn("prefers-reduced-motion:reduce", page)
        self.assertIn("Automated collection supports research only", page)

if __name__ == "__main__":
    unittest.main()
