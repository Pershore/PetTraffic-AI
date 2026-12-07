"""Regression tests for the live Lighthouse target list."""

from pathlib import Path
import re
import unittest
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
WORKFLOW = ROOT / ".github" / "workflows" / "lighthouse-audit.yml"
SITEMAP = ROOT / "site" / "sitemap.xml"
PRODUCT_URL = "https://pettraffic-ai.pages.dev/rekomenduojamos-prekes.html"


class LighthouseTargetTests(unittest.TestCase):
    def test_product_landing_page_is_audited_on_mobile_and_desktop(self):
        content = WORKFLOW.read_text(encoding="utf-8")
        start = content.index("declare -a pages=(")
        end = content.index("\n          )", start)
        target_block = content[start:end]
        pairs = re.findall(
            r'^\s*"([^|]+)\|(https://pettraffic-ai\.pages\.dev/[^"]+)"\s*$',
            target_block,
            flags=re.MULTILINE,
        )
        targets = dict(pairs)
        self.assertEqual(targets.get("products"), PRODUCT_URL)
        self.assertIn("for device in mobile desktop; do", content)

    def test_product_landing_page_is_in_the_sitemap(self):
        root = ET.parse(SITEMAP).getroot()
        namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = {
            node.text.strip()
            for node in root.findall("sm:url/sm:loc", namespace)
            if node.text and node.text.strip()
        }
        self.assertIn(PRODUCT_URL, urls)


if __name__ == "__main__":
    unittest.main()
