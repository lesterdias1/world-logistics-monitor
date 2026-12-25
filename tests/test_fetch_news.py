import importlib.util
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "fetch_news.py"
SPEC = importlib.util.spec_from_file_location("fetch_news", MODULE_PATH)
fetch_news = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(fetch_news)


class ArticleScreeningTests(unittest.TestCase):
    # Regression tests for known feed relevance, editorial noise and category errors.
    def test_port_terminal_story_is_shipping_not_road(self):
        text = "Transnet port terminal operating system restored as container operations resume"
        self.assertEqual(fetch_news.category(text, "Road"), "Shipping")

    def test_air_cargo_story_is_aviation(self):
        text = "Air cargo carrier adds freighter service to new airport hub"
        self.assertEqual(fetch_news.category(text, "Supply Chain"), "Aviation")

    def test_rail_freight_story_is_rail(self):
        text = "Rail freight operator expands intermodal cargo service"
        self.assertEqual(fetch_news.category(text, "Supply Chain"), "Rail")

    def test_trucking_freight_story_is_road(self):
        text = "Truckload carrier expands long-haul freight capacity"
        self.assertEqual(fetch_news.category(text, "Supply Chain"), "Road")

    def test_road_haulage_story_is_relevant(self):
        self.assertTrue(fetch_news.article_is_relevant(
            "UK haulage operators face new freight compliance rules",
            "The rules affect commercial road freight fleets and logistics operators."
        ))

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

    def test_air_cargo_capacity_is_aviation_despite_shipping_word(self):
        text = "Global air cargo capacity to outpace demand in 2027 as shipping markets shift"
        self.assertEqual(fetch_news.category(text, "Shipping"), "Aviation")

    def test_airport_cargo_operations_are_aviation(self):
        text = "Airport cargo terminal expands airfreight handling capacity"
        self.assertEqual(fetch_news.category(text, "Shipping"), "Aviation")

    def test_port_container_terminal_is_shipping(self):
        text = "Container terminal operator expands port capacity"
        self.assertEqual(fetch_news.category(text, "Road"), "Shipping")

    def test_space_launch_fuel_story_is_rejected(self):
        self.assertFalse(fetch_news.article_is_relevant(
            "SpaceX and Blue Origin tap supercooled LNG for rocket fuel",
            "The companies are developing fuel systems for launch vehicles."
        ))

    def test_actual_freight_fuel_supply_chain_story_is_retained(self):
        self.assertTrue(fetch_news.article_is_relevant(
            "LNG supply disruption raises costs for freight operators",
            "Shipping companies and logistics providers face higher fuel costs."
        ))

    def test_trucking_fraud_profile_is_rejected(self):
        self.assertFalse(fetch_news.article_is_relevant(
            "Trucking owner’s fraud scheme doesn’t pass the check",
            "A trucking owner faces charges after a fraud scheme."
        ))

    def test_emerging_leader_profile_is_rejected(self):
        self.assertFalse(fetch_news.article_is_relevant(
            "Emerging Leader Evan Bottari: Building Trucking’s Future",
            "A career profile of a trucking executive."
        ))

    def test_truck_carrier_shutdown_is_road_not_shipping(self):
        text = "Texas-based carrier with 71 trucks, 66 drivers shuts down after losing freight business"
        self.assertEqual(fetch_news.category(text, "Shipping"), "Road")

    def test_seasonal_greeting_is_rejected(self):
        self.assertFalse(fetch_news.article_is_relevant(
            "Merry Christmas from the Air Cargo Week team",
            "The editorial team wishes readers a happy festive period."
        ))

    def test_christmas_quiz_is_rejected(self):
        self.assertFalse(fetch_news.article_is_relevant(
            "The Loadstar Christmas Quiz 2026",
            "A year-end quiz about supply chain news."
        ))

    def test_summary_is_not_cut_at_an_arbitrary_word(self):
        summary = "A useful logistics update. " + ("Additional detail " * 30)
        cleaned = fetch_news.clean_summary(summary, limit=100)
        self.assertLessEqual(len(cleaned), 100)
        self.assertTrue(cleaned.endswith("…") or cleaned.endswith("."))

    def test_summary_prefers_a_complete_sentence(self):
        summary = "First sentence is complete. " + ("Further details continue here. " * 20)
        cleaned = fetch_news.clean_summary(summary, limit=100)
        self.assertLessEqual(len(cleaned), 100)
        self.assertTrue(cleaned.endswith(".") or cleaned.endswith("!") or cleaned.endswith("?"))
        self.assertFalse(cleaned.endswith("…"))

    def test_empty_summary_uses_neutral_fallback(self):
        self.assertEqual(
            fetch_news.clean_summary(" "),
            "Read the original report from the publisher."
        )

    def test_image_url_rejects_non_http_schemes(self):
        self.assertEqual(fetch_news.clean_image_url("javascript:alert(1)"), "")
        self.assertEqual(fetch_news.clean_image_url("data:image/png;base64,abc"), "")

    def test_image_url_accepts_absolute_https_url(self):
        self.assertEqual(
            fetch_news.clean_image_url("https://cdn.example.com/image.jpg"),
            "https://cdn.example.com/image.jpg"
        )

    def test_url_tracking_parameters_are_removed(self):
        self.assertEqual(
            fetch_news.clean_url("https://EXAMPLE.com/story/?utm_source=rss&ref=feed"),
            "https://example.com/story?ref=feed"
        )


if __name__ == "__main__":
    unittest.main()

# Feed list also includes live-tested road freight and cargo publisher candidates.
