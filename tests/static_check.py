from pathlib import Path
from html.parser import HTMLParser
import json
from urllib.parse import urlsplit

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.csp = ""
        self.assets = []
        self.links = []
        self.ids = []
        self.pages = []
        self.routes = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        assert not any(k.startswith("on") for k in a), "Inline event handler"
        if "id" in a: self.ids.append(a["id"])
        if "data-page" in a: self.pages.append(a["data-page"])
        if "data-route" in a: self.routes.append(a["data-route"])
        if tag == "meta" and a.get("http-equiv", "").lower() == "content-security-policy":
            self.csp = a.get("content", "")
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "script":
            assert a.get("src"), "Inline script"
            self.assets.append(a["src"])
        if tag == "link" and a.get("rel") in ("stylesheet", "manifest"):
            self.assets.append(a["href"])

page = Page()
html = Path("index.html").read_text()
page.feed(html)
for directive in ("default-src 'self'", "script-src 'self'", "object-src 'none'", "base-uri 'none'"):
    assert directive in page.csp.split("; ") , directive
for asset in page.assets:
    u = urlsplit(asset)
    assert not u.scheme and not u.netloc and not asset.startswith("/"), asset
    assert Path(u.path).is_file(), asset
assert len(page.ids) == len(set(page.ids)), "Duplicate IDs"
assert len(page.pages) == 36 and set(page.pages) == set(page.routes), "Module route mismatch"
assert "ui.js?v=6.4" in page.assets
for name in ("ui.js", "focus.js", "focus-core.js", "desk.js", "world-land.svg", "world-countries.svg"):
    assert name in Path("sw.js").read_text() and name in Path("field.js").read_text()
assert Path("world-land.svg").is_file()
assert Path("world-countries.svg").read_text().count("<path ") == 177
for href in page.links:
    u = urlsplit(href)
    if u.hostname == "github.com":
        assert u.path.startswith("/girodayzzzz/TTM-Tactical/releases/download/"), href
assert "Source code</a>" not in html
assert "release-page" not in html
assert "Alert coverage unavailable" in html
assert "not an official warning system" in html
manifest = json.loads(Path("manifest.webmanifest").read_text())
assert manifest["start_url"] == "./"
assert manifest["display"] == "standalone"
print("Static safety baseline passed")
