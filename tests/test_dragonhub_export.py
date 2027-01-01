"""Independent stdlib checks for the DragonHub read-only exporter."""
import importlib.util
from html.parser import HTMLParser
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

FILE = pathlib.Path(__file__).resolve().parents[1] / "tools" / "dragonhub_readonly_export.py"
spec = importlib.util.spec_from_file_location("dragonhub_export", FILE)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class DragonHubExportTests(unittest.TestCase):
    def test_response_classifications(self):
        self.assertEqual(module.classify(403, "forgejo")[0], "refused")
        self.assertEqual(module.classify(200, "forgejo")[0], "reachable")
        self.assertEqual(module.classify(405, "mcp")[0], "reachable_protocol")
        self.assertEqual(module.classify(0, "mcp")[0], "unreachable")

    def test_report_includes_no_raw_data(self):
        with patch.object(module, "check", return_value={"http_code": 403, "classification": "refused", "note": "access denied"}):
            data = module.report()
        self.assertEqual(data["schema"], "dragonhub-readonly-v1")
        self.assertFalse(data["chatgpt"]["connected"])
        self.assertEqual(set(data["services"]), {"forgejo", "mcp"})
        self.assertNotIn("Authorization", json.dumps(data))
        self.assertNotIn("127.0.0.1", json.dumps(data))

    def test_create_private_file_and_refuse_overwrite(self):
        with tempfile.TemporaryDirectory() as directory:
            output = pathlib.Path(directory) / "report.json"
            args = [sys.executable, str(FILE), "--output", str(output)]
            first = subprocess.run(args, capture_output=True, text=True)
            self.assertEqual(first.returncode, 0, first.stderr)
            self.assertEqual(output.stat().st_mode & 0o777, 0o600)
            self.assertEqual(json.loads(output.read_text())["schema"], "dragonhub-readonly-v1")
            again = subprocess.run(args, capture_output=True, text=True)
            self.assertNotEqual(again.returncode, 0)
            self.assertIn("refusing to overwrite", again.stderr)

    def test_browser_resources_allow_only_local_assets_and_public_github(self):
        root = FILE.parents[1] / "public"
        html = (root / "dragonhub.html").read_text()
        class Policies(HTMLParser):
            def __init__(self):
                super().__init__()
                self.policies = []
                self.scripts = []
                self.stylesheets = []

            def handle_starttag(self, tag, attrs):
                values = dict(attrs)
                if tag == "meta" and values.get("http-equiv", "").lower() == "content-security-policy":
                    self.policies.append(values["content"])
                if tag == "script":
                    self.scripts.append(values.get("src"))
                if tag == "link" and values.get("rel") == "stylesheet":
                    self.stylesheets.append(values.get("href"))

        parsed = Policies()
        parsed.feed(html)
        self.assertEqual(len(parsed.policies), 1)
        directives = {parts[0]: set(parts[1:]) for item in parsed.policies[0].split(";") if (parts := item.split())}
        self.assertEqual(directives["connect-src"], {"'self'", "https://api.github.com"})
        self.assertEqual(directives["default-src"], {"'none'"})
        self.assertEqual(directives["script-src"], {"'self'"})
        self.assertEqual(directives["form-action"], {"'none'"})
        self.assertEqual(directives["base-uri"], {"'none'"})
        # Exact same-origin, relative paths keep the landing page portable under
        # a subpath. Require the snapshot before the live script; no inline or
        # remote script tags are allowed, and every named asset must exist.
        self.assertEqual(parsed.scripts, ["./dragonhub-snapshot.js", "./dragonhub.js"])
        self.assertEqual(parsed.stylesheets, ["./dragonhub.css"])
        self.assertEqual(directives["style-src"], {"'self'"})
        self.assertEqual(directives["img-src"], {"'self'", "data:"})
        for asset in parsed.scripts + parsed.stylesheets:
            self.assertTrue((root / asset).is_file(), asset)


if __name__ == "__main__":
    unittest.main()
