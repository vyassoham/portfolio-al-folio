#!/usr/bin/env python3
"""Verify SEO / GEO output of the Jekyll build in _site/.

Modeled on soham-lol/scripts/verify_seo_geo.py, adapted to the Jekyll
output directory and al-folio URLs/pages.
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_DIR = os.path.join(BASE_DIR, "_site")
CANONICAL_DOMAIN = "https://www.soham.lol"

EXPECTED_ROUTES = [
    "index.html",
    "about/index.html",
    "projects/index.html",
    "labs/index.html",
    "opensource/index.html",
    "blog/index.html",
    "contact/index.html",
    "404.html",
    "projects/cybersecurity-risk-analyzer/index.html",
    "projects/ai-rate-limiter-shield/index.html",
    "projects/soham-crypto-tracker/index.html",
    "projects/sociallogger/index.html",
    "blog/sympy-kronecker-trace/index.html",
    "blog/redis-lua-rate-limiter/index.html",
    "blog/shannon-entropy-cybersecurity/index.html",
]


def test_build_pages():
    missing = [p for p in EXPECTED_ROUTES if not os.path.exists(os.path.join(SITE_DIR, p))]
    assert not missing, "Missing built pages: " + ", ".join(missing)
    top = os.listdir(SITE_DIR)
    assert "projects" in top and "Projects" not in top, "Built projects directory must be lowercase 'projects' to match sitemap URLs"
    print(f"OK Built pages exist ({len(EXPECTED_ROUTES)} routes) with lowercase projects directory")


def test_sitemap():
    sitemap_path = os.path.join(SITE_DIR, "sitemap.xml")
    assert os.path.exists(sitemap_path), f"Sitemap missing at {sitemap_path}"
    tree = ET.parse(sitemap_path)
    root = tree.getroot()
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    urls = []
    for loc in root.findall(".//sm:loc", ns):
        url = loc.text.strip()
        assert url.startswith(CANONICAL_DOMAIN), f"Sitemap URL {url} does not start with {CANONICAL_DOMAIN}"
        assert not url.startswith("https://soham.lol"), f"Sitemap URL has apex {url}"
        urls.append(url)
        # Every sitemap URL must resolve to a built page.
        path = url[len(CANONICAL_DOMAIN):].strip("/")
        candidate = os.path.join(SITE_DIR, path, "index.html") if path else os.path.join(SITE_DIR, "index.html")
        assert os.path.exists(candidate), f"Sitemap URL {url} has no built page at {candidate}"
    assert len(urls) >= 14, f"Expected at least 14 sitemap URLs, found {len(urls)}"
    blog_dir = os.path.join(SITE_DIR, "blog")
    for entry in sorted(os.listdir(blog_dir)):
        post_index = os.path.join(blog_dir, entry, "index.html")
        if os.path.isdir(os.path.join(blog_dir, entry)) and os.path.exists(post_index):
            expected_url = f"{CANONICAL_DOMAIN}/blog/{entry}/"
            assert expected_url in urls, f"Built blog post missing from sitemap: {expected_url}"
    print(f"OK Sitemap valid with {len(urls)} URLs, all using {CANONICAL_DOMAIN} and resolving to built pages")
    return urls


def test_robots():
    robots_path = os.path.join(SITE_DIR, "robots.txt")
    assert os.path.exists(robots_path), f"robots.txt missing at {robots_path}"
    with open(robots_path, "r", encoding="utf-8") as f:
        content = f.read()
    assert f"Sitemap: {CANONICAL_DOMAIN}/sitemap.xml" in content, "robots.txt missing Sitemap directive"
    crawlers = [
        "GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot",
        "ClaudeBot", "anthropic-ai", "Google-Extended", "Googlebot", "Bingbot",
    ]
    for bot in crawlers:
        assert bot in content, f"Crawler {bot} not explicitly addressed in robots.txt"
    print("OK robots.txt has Sitemap and all AI/search crawlers")


def test_html_files():
    html_files = []
    for root, dirs, files in os.walk(SITE_DIR):
        for f in files:
            if f.endswith(".html"):
                html_files.append(os.path.join(root, f))

    passed_canonicals = 0
    passed_og = 0
    passed_schemas = 0

    for path in sorted(html_files):
        rel_path = os.path.relpath(path, SITE_DIR).replace("\\", "/")
        if rel_path.startswith(("assets/", "google")):
            continue
        with open(path, "r", encoding="utf-8") as f:
            html = f.read()

        canon_matches = re.findall(r'<link[^>]*rel=["\']canonical["\'][^>]*href=["\']([^"\']+)["\']', html)
        if not canon_matches:
            canon_matches = re.findall(r'<link[^>]*href=["\']([^"\']+)["\'][^>]*rel=["\']canonical["\']', html)

        is_404 = rel_path == "404.html"
        if not is_404:
            assert len(canon_matches) == 1, f"Expected 1 canonical tag in {rel_path}, found {len(canon_matches)}"
            canon_url = canon_matches[0]
            assert canon_url.startswith(CANONICAL_DOMAIN), f"Canonical in {rel_path} uses wrong domain: {canon_url}"
            assert not canon_url.startswith("https://soham.lol"), f"Canonical in {rel_path} has apex domain"
            passed_canonicals += 1

            assert '<meta property="og:title"' in html, f"Missing og:title in {rel_path}"
            assert '<meta property="og:image"' in html, f"Missing og:image in {rel_path}"
            assert '<meta property="og:description"' in html, f"Missing og:description in {rel_path}"
            assert '<meta name="twitter:card"' in html, f"Missing twitter:card in {rel_path}"
            passed_og += 1
        else:
            assert '<meta name="robots" content="noindex, nofollow">' in html, "404 page must be noindex"

        schema_matches = re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', html)
        assert schema_matches, f"No JSON-LD in {rel_path}"
        for raw in schema_matches:
            data = json.loads(raw)
            assert "@context" in data, f"Schema missing @context in {rel_path}"
            passed_schemas += 1

    print(f"OK {passed_canonicals} indexable pages have exactly 1 canonical tag on {CANONICAL_DOMAIN}")
    print(f"OK {passed_og} pages have OpenGraph + Twitter metadata")
    print(f"OK {passed_schemas} Schema.org JSON-LD blocks parse cleanly")
    return passed_canonicals


def test_identity_schema():
    home = os.path.join(SITE_DIR, "index.html")
    with open(home, "r", encoding="utf-8") as f:
        html = f.read()
    assert '"@type": "Person"' in html, "Person schema missing on home"
    assert '"@type": "WebSite"' in html, "WebSite schema missing on home"
    assert '"@type": "ProfilePage"' in html, "ProfilePage schema missing on home"
    assert '"@id": "https://www.soham.lol/#person"' in html, "Person @id missing"
    assert html.count('"@id": "https://www.soham.lol/#webpage"') == 1, "Duplicate #webpage @id on home"
    print("OK Home has Person, WebSite and ProfilePage schema with no duplicate #webpage id")


def test_seo_assets():
    for rel in ["llms.txt", "llms-full.txt", "robots.txt", "sitemap.xml", "resume.pdf", "favicon.ico"]:
        assert os.path.exists(os.path.join(SITE_DIR, rel)), f"Missing SEO/static asset {rel} in _site"
    for rel in ["assets/css/soham.css", "assets/js/soham.js", "assets/neural-sample.wav"]:
        assert os.path.exists(os.path.join(SITE_DIR, rel)), f"Missing runtime asset {rel} in _site"
    print("OK LLM files, sitemap, robots, resume and runtime assets are in _site")


def test_llms_txt():
    llms_path = os.path.join(SITE_DIR, "llms.txt")
    llms_full_path = os.path.join(SITE_DIR, "llms-full.txt")
    with open(llms_path, "r", encoding="utf-8") as f:
        text = f.read()
    assert "Soham Vyas" in text
    assert "Indian Institute of Technology Jodhpur" in text
    assert "#31010" in text and "#31011" in text
    assert "https://www.soham.lol" in text
    assert "Bachelor of Science (Hons)" in text, "Bachelor of Science (Hons) missing in llms.txt"
    assert "B.Tech" not in text, "Found conflicting B.Tech in llms.txt"
    for route in ["/about/", "/opensource/", "/projects/", "/labs/", "/blog/", "/contact/"]:
        assert f"https://www.soham.lol{route}" in text, f"llms.txt missing {route}"
    with open(llms_full_path, "r", encoding="utf-8") as f:
        full_text = f.read()
    assert "Bachelor of Science (Hons)" in full_text
    assert "B.Tech" not in full_text
    blog_dir = os.path.join(SITE_DIR, "blog")
    for entry in sorted(os.listdir(blog_dir)):
        if os.path.isdir(os.path.join(blog_dir, entry)) and os.path.exists(os.path.join(blog_dir, entry, "index.html")):
            post_url = f"{CANONICAL_DOMAIN}/blog/{entry}/"
            assert post_url in text, f"Blog post missing from llms.txt: {post_url}"
            assert post_url in full_text, f"Blog post missing from llms-full.txt: {post_url}"
    print("OK llms.txt and llms-full.txt match the Jekyll page URLs and verified credentials")


def test_interactive_hooks():
    with open(os.path.join(SITE_DIR, "labs/index.html"), "r", encoding="utf-8") as f:
        labs = f.read()
    for hook in [
        "data-lab-tab=\"sympy\"", "data-lab-tab=\"security\"", "data-lab-tab=\"ratelimit\"",
        "data-password-input", "data-matrix-inputs", "data-kron-grid",
        "data-rl-send", "data-rl-burst", "data-tts-toggle",
    ]:
        assert hook in labs, f"Labs page missing interactive hook {hook}"
    with open(os.path.join(SITE_DIR, "blog/sympy-kronecker-trace/index.html"), "r", encoding="utf-8") as f:
        post = f.read()
    assert "data-kron-slider" in post, "Kronecker slider missing from blog post"
    with open(os.path.join(SITE_DIR, "404.html"), "r", encoding="utf-8") as f:
        nf = f.read()
    for hook in ["data-quote-card", "data-coffee-mug", "data-terminal-form"]:
        assert hook in nf, f"404 page missing hook {hook}"
    print("OK Interactive lab, Kronecker slider and 404 hooks are present in built HTML")


if __name__ == "__main__":
    if not os.path.isdir(SITE_DIR):
        print("ERROR: _site/ not found. Run `bundle exec jekyll build` first.")
        sys.exit(1)
    print("--- STARTING JEKYLL SEO & GEO VALIDATION ---")
    test_build_pages()
    test_sitemap()
    test_robots()
    test_html_files()
    test_identity_schema()
    test_seo_assets()
    test_llms_txt()
    test_interactive_hooks()
    print("--- ALL TESTS PASSED SUCCESSFULLY ---")
