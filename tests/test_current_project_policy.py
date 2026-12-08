from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]

CANONICAL_POLICY = {
    "AGENTS.md": "ARO Vet is prohibited in the public Pet traffic project",
    "docs/SESSION_START.md": "Vartotojo naujausias aiškus nurodymas draudžia ARO Vet reklamą",
    "docs/PROJECT_MEMORY.md": "Šis aiškus vartotojo nurodymas panaikina ankstesnį",
    "agent/EDITORIAL_STYLE.md": "Viešame Pet traffic projekte draudžiama bet kokia ARO Vet reklama",
    "agent/GROWTH_STRATEGY.md": "Viešame Pet traffic projekte draudžiama ARO Vet reklama",
}

class CurrentProjectPolicyTests(unittest.TestCase):
    def test_canonical_project_instructions_prohibit_aro_vet_commercial_content(self):
        for relative, expected in CANONICAL_POLICY.items():
            with self.subTest(path=relative):
                self.assertIn(expected, (ROOT / relative).read_text(encoding="utf-8"))

    def test_public_site_contains_no_aro_vet_or_commercial_tracking(self):
        site_root = ROOT / "site"
        brand = re.compile(r"aro\s*vet|arovetvaistine", re.IGNORECASE)
        tracking = re.compile(r"data-commercial-outbound|commercial_outbound_click|affiliate", re.IGNORECASE)
        affiliate = re.compile(r"affiliate", re.IGNORECASE)
        for path in site_root.rglob("*"):
            if not path.is_file() or path.suffix.lower() not in {
                ".html", ".js", ".css", ".xml", ".txt", ".svg"
            }:
                continue
            content = path.read_text(encoding="utf-8")
            with self.subTest(path=str(path.relative_to(site_root))):
                self.assertIsNone(brand.search(content))
                self.assertIsNone(tracking.search(content))
                self.assertIsNone(affiliate.search(content))

    def test_retired_product_page_is_not_published_or_indexed(self):
        self.assertFalse((ROOT / "site" / "rekomenduojamos-prekes.html").exists())
        sitemap = (ROOT / "site" / "sitemap.xml").read_text(encoding="utf-8")
        self.assertNotIn("rekomenduojamos-prekes.html", sitemap)

if __name__ == "__main__":
    unittest.main()
