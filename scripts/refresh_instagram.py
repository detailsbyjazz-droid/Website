#!/usr/bin/env python3
"""Refresh a public, token-free Instagram slideshow snapshot using Meta Graph API."""
import json
import os
import pathlib
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "instagram-feed.json"
IMAGES = ROOT / "images" / "instagram-feed"
API_VERSION = "v24.0"

def get_json(url, token):
    request = urllib.request.Request(url, headers={"Authorization": "Bearer " + token, "User-Agent": "DBJ-PortfolioSync/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)

def main():
    token = os.environ.get("META_PAGE_ACCESS_TOKEN", "").strip()
    ig_id = os.environ.get("INSTAGRAM_BUSINESS_ID", "").strip()
    if not token or not ig_id:
        raise SystemExit("Configure META_PAGE_ACCESS_TOKEN and INSTAGRAM_BUSINESS_ID as GitHub Actions secrets.")
    if not ig_id.isdigit():
        raise SystemExit("INSTAGRAM_BUSINESS_ID must be a numeric Meta Instagram account ID.")
    # Read only media belonging to this professional account.
    query = urllib.parse.urlencode({"fields": "id,media_type,media_url,thumbnail_url,permalink,caption", "limit": 15})
    url = f"https://graph.facebook.com/{API_VERSION}/{ig_id}/media?{query}"
    media = get_json(url, token).get("data", [])
    selected = [item for item in media if item.get("permalink") and (item.get("media_url") or item.get("thumbnail_url"))][:8]
    if not selected:
        raise SystemExit("No usable public Instagram media returned; leaving existing portfolio untouched.")
    IMAGES.mkdir(parents=True, exist_ok=True)
    output = []
    for index, item in enumerate(selected):
        source = item.get("thumbnail_url") if item.get("media_type") == "VIDEO" else item.get("media_url")
        source = source or item.get("thumbnail_url")
        request = urllib.request.Request(source, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=30) as response:
            mime = response.headers.get("Content-Type", "").split(";")[0].strip().lower()
            if mime not in ("image/jpeg", "image/png", "image/webp"):
                raise ValueError(f"Unsupported Instagram media type: {mime}")
            data = response.read(12_000_001)
        if len(data) > 12_000_000:
            raise ValueError("Instagram photo exceeds 12MB cap")
        ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}[mime]
        filename = f"photo-{index + 1}.{ext}"
        (IMAGES / filename).write_bytes(data)
        caption = item.get("caption", "").strip().replace("\n", " ")
        output.append({"image": f"images/instagram-feed/{filename}", "post_url": item["permalink"], "alt": (caption[:140] or "Recent Details by Jazz Instagram post")})
    expected = {x["image"].rsplit("/", 1)[-1] for x in output}
    for old in IMAGES.glob("photo-*"):
        if old.name not in expected:
            old.unlink()
    OUTPUT.write_text(json.dumps({"items": output}, indent=2) + "\n", encoding="utf-8")
    print(f"Instagram portfolio snapshot updated: {len(output)} posts")

if __name__ == "__main__":
    main()
