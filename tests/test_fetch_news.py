import importlib.util
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "fetch_news.py"
SPEC = importlib.util.spec_from_file_location("fetch_news", MODULE_PATH)
fetch_news = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(fetch_news)


class ArticleScreeningTests(unittest.TestCase):
    # Regression tests for known feed relevance and category errors.
    def test_port_terminal_story_is_shipping_not_road(self):
        text = "Transnet port terminal operating system restored as container operations resume"
        self.assertEqual(fetch_news.category(text, "Road"), "Shipping")

    def test_air_cargo_story_is_aviation(self):
        text = "Air cargo carrier adds freighter service to new airport hub"
        self.assertEqual(fetch_news.category(text, "Supply Chain"), "Aviation")

    def test_rail_freight_story_is_rail(self):
        text = "Rail freight operator expands intermodal cargo service"
        self.assertEqual(fetch_news.category(text, "Supply Chain"), "Rail")

    def test_municipal_road_marking_story_is_rejected(self):
        self.assertFalse(fetch_news.article_is_relevant(
            "Municipal road markings project begins",
            "City crews will repaint street markings this week."
        ))

    def test_generic_pilot_hiring_story_is_rejected(self):
        self.assertFalse(fetch_news.article_is_relevant(
            "Airline introduces new pilot hiring framework",
            "The carrier updates its recruitment programme."
        ))

    def test_air_cargo_story_is_retained(self):
        self.assertTrue(fetch_news.article_is_relevant(
            "Air cargo volumes rise at major hub",
            "Freight forwarders report stronger cargo demand."
        ))

    def test_url_tracking_parameters_are_removed(self):
        self.assertEqual(
            fetch_news.clean_url("https://EXAMPLE.com/story/?utm_source=rss&ref=feed"),
            "https://example.com/story?ref=feed"
        )


if __name__ == "__main__":
    unittest.main()

# Feed list also includes live-tested road freight and cargo publisher candidates.
