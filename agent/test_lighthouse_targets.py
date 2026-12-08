"""Regression tests for the core public Lighthouse targets."""

from pathlib import Path
import re
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
WORKFLOW = ROOT / ".github" / "workflows" / "lighthouse-audit.yml"
SITEMAP = ROOT / "site" / "sitemap.xml"
BASE = "https://pettraffic-ai.pages.dev"
CORE_TARGETS = {
    "home": BASE + "/",
    "cat-emergency": BASE + "/articles/kate-negali-pasislapinti-skubi-pagalba.html",
    "cat-diarrhea": BASE + "/articles/kate-viduriuoja-ka-daryti.html",
    "dog-diarrhea": BASE + "/articles/suo-viduriuoja-ka-daryti.html",
    "vet-visit": BASE + "/articles/kada-kreiptis-i-veterinara.html",
}

class LighthouseTargetTests(unittest.TestCase):
    def test_homepage_and_four_core_guides_are_audited_on_mobile_and_desktop(self):
        content = WORKFLOW.read_text(encoding="utf-8")
        start = content.index("declare -a pages=(")
        end = content.index("\n          )", start)
        target_block = content[start:end]
        pairs = re.findall(
            r'^\s*"([^|]+)\|(https://pettraffic-ai\.pages\.dev/[^"]*)"\s*$',
            target_block,
            flags=re.MULTILINE,
        )
        self.assertEqual(dict(pairs), CORE_TARGETS)
        self.assertIn("for device in mobile desktop; do", content)

    def test_retired_commercial_page_is_not_in_sitemap(self):
        root = ET.parse(SITEMAP).getroot()
        namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = {
            node.text.strip()
            for node in root.findall("sm:url/sm:loc", namespace)
            if node.text and node.text.strip()
        }
        self.assertNotIn(BASE + "/rekomenduojamos-prekes.html", urls)

if __name__ == "__main__":
    unittest.main()
