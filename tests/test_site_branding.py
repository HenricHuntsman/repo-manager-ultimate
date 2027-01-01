"""Public 2027 branding, download and metadata contracts (offline)."""
from html.parser import HTMLParser
from pathlib import Path
import json
import struct
import unittest
from urllib.parse import urlparse
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
BASE = "https://repoforge-dashboard.vercel.app"

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.meta, self.links, self.anchors, self.scripts = {}, {}, [], []
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self, tag, attrs):
        v = dict(attrs)
        if tag == "meta":
            self.meta[v.get("property") or v.get("name") or v.get("http-equiv")] = v.get("content")
        if tag == "link":
            self.links[v.get("rel")] = v.get("href")
        if tag == "a":
            self.anchors.append(v.get("href"))
        if tag == "script":
            self.scripts.append(v.get("src"))

class SiteBrandingTests(unittest.TestCase):
    def test_all_public_pages_have_canonical_and_social_card(self):
        for path, suffix in [(ROOT/"index.html","/"),(PUBLIC/"dragonhub.html","/dragonhub.html"),(PUBLIC/"downloads.html","/downloads.html")]:
            with self.subTest(path=path.name):
                page = Page(path)
                self.assertEqual(page.links["canonical"], BASE+suffix)
                self.assertEqual(page.meta["og:url"], BASE+suffix)
                self.assertEqual(page.meta["og:image"], BASE+"/dragonhub-share.png")
                self.assertEqual(page.meta["twitter:card"], "summary_large_image")
                self.assertTrue(page.meta["description"])
                self.assertTrue(page.meta["og:image:alt"])
                for kind in ("icon","alternate icon","apple-touch-icon","manifest"):
                    self.assertTrue((PUBLIC/page.links[kind].lstrip("./")).is_file())

    def test_public_sitemap_and_robots(self):
        tree = ElementTree.parse(PUBLIC/"sitemap.xml")
        urls = {x.text for x in tree.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
        self.assertEqual(urls, {BASE+"/",BASE+"/dragonhub.html",BASE+"/downloads.html"})
        self.assertIn("Sitemap: "+BASE+"/sitemap.xml",(PUBLIC/"robots.txt").read_text())

    def test_manifest_and_png_dimensions(self):
        m = json.loads((PUBLIC/"manifest.webmanifest").read_text())
        self.assertEqual(m["start_url"], "./")
        self.assertEqual(m["scope"], "./")
        for icon in m["icons"]:
            data=(PUBLIC/icon["src"]).read_bytes()
            self.assertEqual(data[:8], b"\x89PNG\r\n\x1a\n")
            self.assertEqual("x".join(map(str,struct.unpack(">II",data[16:24]))),icon["sizes"])
        self.assertEqual(struct.unpack(">II",(PUBLIC/"dragonhub-share.png").read_bytes()[16:24]),(1200,630))

    def test_download_centre_has_only_local_or_public_github_links(self):
        page = Page(PUBLIC/"downloads.html")
        self.assertEqual(page.scripts, [])
        for href in page.anchors:
            parsed=urlparse(href)
            self.assertTrue(not parsed.netloc or (parsed.scheme=="https" and parsed.netloc=="github.com"),href)
        self.assertTrue(any("/actions/runs/53162158470" in link for link in page.anchors))
        self.assertTrue(any("/DragonForge-OS/deployments/dev" in link for link in page.anchors))

    def test_vercel_headers_and_audit_gate(self):
        config=json.loads((ROOT/"vercel.json").read_text())
        h={v["key"]:v["value"] for rule in config["headers"] for v in rule["headers"]}
        self.assertEqual(h["X-Content-Type-Options"],"nosniff")
        self.assertEqual(h["X-Frame-Options"],"DENY")
        self.assertIn("geolocation=()",h["Permissions-Policy"])
        self.assertIn("connect-src 'self' https://api.github.com",h["Content-Security-Policy"])
        self.assertIn("frame-ancestors 'none'",h["Content-Security-Policy"])
        self.assertNotIn("'unsafe-inline'",h["Content-Security-Policy"])
        self.assertIn("npm audit --audit-level=high &&",config["buildCommand"])
