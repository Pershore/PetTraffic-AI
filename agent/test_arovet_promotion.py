import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1] / "site"


class AroVetPromotionTests(unittest.TestCase):
    def test_homepage_has_one_clearly_disclosed_ad_block(self):
        content = (ROOT / "index.html").read_text(encoding="utf-8")
        blocks = re.findall(
            r'<section class="partner-products".*?</section>',
            content,
            flags=re.IGNORECASE | re.DOTALL,
        )
        self.assertEqual(len(blocks), 1)
        self.assertRegex(blocks[0], r"(?i)reklama")
        self.assertEqual(len(re.findall(r'<article class="partner-card">', blocks[0])), 3)

    def test_dedicated_page_has_disclosure_and_six_products(self):
        content = (ROOT / "rekomenduojamos-prekes.html").read_text(encoding="utf-8")
        self.assertRegex(content, r"(?i)reklama")
        self.assertEqual(len(re.findall(r'<article class="partner-card">', content)), 6)
        self.assertIn("facebook.com/Arovet.vaistine", content)

    def test_product_links_have_source_tags_and_sponsored_rel(self):
        for path in ("index.html", "rekomenduojamos-prekes.html"):
            content = (ROOT / path).read_text(encoding="utf-8")
            links = re.findall(
                r'<a\b[^>]*data-commercial-outbound="(?:product|category|store)"[^>]*>',
                content,
                flags=re.IGNORECASE,
            )
            self.assertTrue(links, path)
            for tag in links:
                self.assertIn("utm_source=pettraffic", tag)
                self.assertRegex(tag, r'rel="[^"]*sponsored[^"]*"')

    def test_outbound_tracking_is_consent_gated(self):
        script = (ROOT / "assets" / "site.js").read_text(encoding="utf-8")
        self.assertIn("getConsent() !== 'accepted'", script)
        self.assertIn("window.petTrafficAnalyticsLoaded", script)
        self.assertIn("commercial_outbound_click", script)

    def test_emergency_guides_do_not_contain_commercial_links(self):
        for name in (
            "kada-kreiptis-i-veterinara.html",
            "kate-negali-pasislapinti-skubi-pagalba.html",
        ):
            content = (ROOT / "articles" / name).read_text(encoding="utf-8")
            self.assertNotRegex(content, r"(?i)ARO\s*Vet|arovetvaistine")


if __name__ == "__main__":
    unittest.main()
