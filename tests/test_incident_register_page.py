from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class PublicIncidentRegisterPageTests(unittest.TestCase):
    def test_register_is_an_empty_approved_public_record(self):
        page = (ROOT / "incident-register.html").read_text(encoding="utf-8")
        self.assertIn("No incident notices currently approved for publication", page)
        self.assertIn("No approved notices to display", page)
        self.assertIn("private review desk", page.lower())

    def test_publication_requires_human_editorial_control(self):
        page = (ROOT / "incident-register.html").read_text(encoding="utf-8")
        self.assertIn("human editorial review and approval", page)
        self.assertIn("Automated collection supports research only", page)

    def test_navigation_and_methodology_links_exist(self):
        page = (ROOT / "incident-register.html").read_text(encoding="utf-8")
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="index.html"', page)
        self.assertIn('href="market-intelligence.html"', page)
        self.assertIn('href="methodology.html"', page)
        self.assertIn('href="incident-register.html"', home)

if __name__ == "__main__":
    unittest.main()
