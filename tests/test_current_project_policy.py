from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]

CANONICAL_POLICY = {
    "AGENTS.md": "ARO Vet Vaistinė is an explicitly user-authorized promoted product source for Pet traffic.",
    "docs/SESSION_START.md": "Vartotojas aiškiai leido grąžinti ARO Vet vaistinės prekių reklamas į Pet traffic",
    "docs/PROJECT_MEMORY.md": "Vartotojas konkrečiai leido grąžinti ARO Vet vaistinės reklamas ir prekes į Pet traffic",
    "agent/EDITORIAL_STYLE.md": "ARO Vet Vaistinė yra vartotojo aiškiai patvirtintas prioritetinis prekių šaltinis Pet traffic reklamos skiltyje.",
    "agent/GROWTH_STRATEGY.md": "Vartotojas aiškiai leido ARO Vet vaistinės prekių reklamas Pet traffic svetainėje.",
}


class CurrentProjectPolicyTests(unittest.TestCase):
    def test_canonical_project_instructions_allow_disclosed_aro_vet_content(self):
        for relative, expected in CANONICAL_POLICY.items():
            with self.subTest(path=relative):
                self.assertIn(expected, (ROOT / relative).read_text(encoding="utf-8"))

    def test_public_site_allows_aro_vet_only_on_disclosed_commercial_pages(self):
        site_root = ROOT / "site"
        approved = {
            Path("index.html"),
            Path("rekomenduojamos-prekes.html"),
        }
        brand = re.compile(r"aro\s*vet|arovetvaistine", re.IGNORECASE)
        affiliate = re.compile(r"affiliate", re.IGNORECASE)

        for path in site_root.rglob("*"):
            if not path.is_file() or path.suffix.lower() not in {
                ".html", ".js", ".css", ".xml", ".txt", ".svg"
            }:
                continue
            relative = path.relative_to(site_root)
            content = path.read_text(encoding="utf-8")
            with self.subTest(path=str(relative)):
                self.assertIsNone(affiliate.search(content))
                if relative in approved:
                    self.assertRegex(content, r"(?i)reklama")
                    self.assertIsNotNone(brand.search(content))
                else:
                    self.assertIsNone(brand.search(content))


if __name__ == "__main__":
    unittest.main()
