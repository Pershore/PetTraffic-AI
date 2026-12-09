import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "site"

class PublicBrandingPolicyTests(unittest.TestCase):
    def test_public_files_contain_no_aro_vet_brand_or_domain(self):
        for path in ROOT.rglob("*"):
            if path.is_file() and path.suffix.lower() in {".html", ".js", ".css", ".svg", ".xml", ".txt"}:
                content = path.read_text(encoding="utf-8")
                self.assertNotRegex(content, r"(?i)ARO\s*Vet|arovetvaistine", str(path))

    def test_homepage_has_no_commercial_landing_page_link_or_tracking(self):
        content = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("rekomenduojamos-prekes", content)
        self.assertNotIn("data-commercial-outbound", content)
        self.assertNotIn("commercial_outbound_click", content)

    def test_about_and_privacy_pages_match_noncommercial_policy(self):
        about = (ROOT / "about.html").read_text(encoding="utf-8").lower()
        privacy = (ROOT / "privacy.html").read_text(encoding="utf-8").lower()
        for content in (about, privacy):
            self.assertNotIn("komercinio turinio", content)
            self.assertNotIn("prekių kortelės", content)
            self.assertNotIn("komercinius prekių pasiūlymus", content)
            self.assertNotIn("commercial_outbound_click", content)
        self.assertIn("nėra reklamos", about)
        self.assertIn("nėra komercinių prekių pasiūlymų", privacy)

    def test_commercial_landing_page_is_removed(self):
        self.assertFalse((ROOT / "rekomenduojamos-prekes.html").exists())

    def test_legacy_commercial_url_redirects_to_homepage(self):
        redirects = (ROOT / "_redirects").read_text(encoding="utf-8")
        self.assertIn("/rekomenduojamos-prekes.html / 301", redirects)
        self.assertIn("/rekomenduojamos-prekes / 301", redirects)

if __name__ == "__main__":
    unittest.main()
