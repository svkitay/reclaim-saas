import os
import json
import re
from typing import Optional, Dict, Any

import requests
from bs4 import BeautifulSoup
import anthropic


def _scrape_url(url: str, max_chars: int = 4000) -> str:
    if not url:
        return ""
    try:
        headers = {"User-Agent": "Mozilla/5.0 (compatible; ReclaimBot/1.0)"}
        resp = requests.get(url, headers=headers, timeout=10)
        if resp.status_code != 200:
            return ""
        soup = BeautifulSoup(resp.text, "html.parser")
        for tag in soup(["script", "style", "nav", "footer", "head"]):
            tag.decompose()
        text = soup.get_text(separator=" ", strip=True)
        return text[:max_chars]
    except Exception as e:
        print(f"GEO scrape error for {url}: {e}")
        return ""


def _compute_grade(score: int) -> str:
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    if score >= 60:
        return "D"
    return "F"


def run_geo_analysis(
    store_name: str,
    store_city: str,
    store_website: Optional[str],
    google_reviews_url: Optional[str],
    store_phone: Optional[str],
    anthropic_api_key: Optional[str],
) -> Dict[str, Any]:
    website_text = _scrape_url(store_website, max_chars=3500) if store_website else ""
    reviews_text = _scrape_url(google_reviews_url, max_chars=2000) if google_reviews_url else ""

    api_key = anthropic_api_key or os.getenv("ANTHROPIC_API_KEY", "")
    if not api_key:
        return _fallback_result(store_name, store_city)

    client = anthropic.Anthropic(api_key=api_key)

    prompt = f"""You are an expert in Generative Engine Optimization (GEO) — how well businesses appear in AI-generated answers (ChatGPT, Claude, Perplexity, Google AI Overviews).

Analyze this furniture store and return a GEO audit as strict JSON only (no markdown, no text outside JSON).

STORE DETAILS:
- Name: {store_name}
- City/Location: {store_city}
- Website: {store_website or "Not provided"}
- Phone: {store_phone or "Not provided"}
- Google Reviews URL: {google_reviews_url or "Not provided"}

WEBSITE CONTENT (up to 3500 chars):
{website_text or "(no website content available)"}

GOOGLE REVIEWS PAGE CONTENT (up to 2000 chars):
{reviews_text or "(no reviews page content available)"}

SCORING — assign integer points within each max:
1. ai_visibility (max 30): Would AI assistants confidently name this store? Consider: unique brand voice, authoritative product descriptions, structured content, clear specialization, FAQ, blog, schema markup.
2. review_profile (max 25): Review health. Consider: visible rating ≥4.0, review count (50+=good, 100+=great), evidence of owner responses, recency.
3. digital_presence (max 20): Online footprint. Consider: phone/address/hours clearly on website, schema.org signals, consistent NAP, Google Business indicators.
4. content_authority (max 15): Depth of content. Consider: detailed product descriptions, care guides, style tips, FAQ page, blog, how-to articles.
5. citation_coverage (max 10): Directory listings. Consider: Yelp, Houzz, BBB, Angi, Trustpilot links on site or reviews page.

COMPETITORS:
Identify 3-5 likely local or regional competitors for a furniture store in {store_city}. Mix chains (Ashley Furniture, Rooms To Go, Ethan Allen, Article, West Elm) with plausible local names. Estimate their GEO scores realistically.

TASKS:
Generate 6-8 specific, actionable improvement tasks targeting the weakest areas. Be concrete ("Create an FAQ page with 10 common furniture questions" not "improve content"). Sort by impact descending.

Return ONLY this JSON (no extra text):
{{
  "scores": {{
    "ai_visibility": <int 0-30>,
    "review_profile": <int 0-25>,
    "digital_presence": <int 0-20>,
    "content_authority": <int 0-15>,
    "citation_coverage": <int 0-10>
  }},
  "competitors": [
    {{"name": "<store name>", "score": <int 0-100>, "grade": "<A|B|C|D|F>", "notes": "<1 sentence>"}}
  ],
  "tasks": [
    {{"title": "<short title>", "description": "<2-3 sentence actionable description>", "impact": "<High|Medium|Low>", "category": "<AI Visibility|Reviews|Digital Presence|Content|Citations>"}}
  ]
}}"""

    try:
        message = client.messages.create(
            model="claude-3-5-haiku-20241022",
            max_tokens=2000,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = message.content[0].text.strip()
        raw = re.sub(r"^```(?:json)?\n?", "", raw)
        raw = re.sub(r"\n?```$", "", raw)
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        print(f"GEO: Claude response not valid JSON: {e}")
        return _fallback_result(store_name, store_city)
    except Exception as e:
        print(f"GEO: Claude API error: {e}")
        return _fallback_result(store_name, store_city)

    scores = data.get("scores", {})
    overall = sum(scores.values())

    return {
        "overall_score": min(overall, 100),
        "grade": _compute_grade(overall),
        "ai_visibility_score": scores.get("ai_visibility", 0),
        "review_profile_score": scores.get("review_profile", 0),
        "digital_presence_score": scores.get("digital_presence", 0),
        "content_authority_score": scores.get("content_authority", 0),
        "citation_coverage_score": scores.get("citation_coverage", 0),
        "competitors": data.get("competitors", []),
        "tasks": data.get("tasks", []),
        "store_location": store_city,
    }


def _fallback_result(store_name: str, city: str) -> Dict[str, Any]:
    return {
        "overall_score": 52,
        "grade": "F",
        "ai_visibility_score": 15,
        "review_profile_score": 13,
        "digital_presence_score": 12,
        "content_authority_score": 8,
        "citation_coverage_score": 4,
        "competitors": [
            {"name": "Ashley Furniture", "score": 82, "grade": "B", "notes": "Strong national brand recognition and high AI citation rate."},
            {"name": "Rooms To Go", "score": 79, "grade": "C", "notes": "Good review volume but thin local content depth."},
            {"name": "Ethan Allen", "score": 75, "grade": "C", "notes": "High-quality content but limited local directory citations."},
        ],
        "tasks": [
            {
                "title": "Add Anthropic API key to enable full analysis",
                "description": "Go to Settings and add your Anthropic API key. Without it, GEO scores are estimated defaults and may not reflect your actual online presence.",
                "impact": "High",
                "category": "AI Visibility",
            },
            {
                "title": "Create a FAQ page on your website",
                "description": "Add a page answering the 10 most common furniture questions (delivery, warranties, care, financing). FAQ content is heavily cited by AI assistants when answering consumer questions.",
                "impact": "High",
                "category": "Content",
            },
            {
                "title": "Claim and optimize your Google Business Profile",
                "description": "Ensure your listing has accurate hours, photos, and a complete description. Respond to all existing reviews — owner responses are a strong signal for AI recommendation systems.",
                "impact": "High",
                "category": "Digital Presence",
            },
            {
                "title": "List on Houzz and Yelp",
                "description": "Create or claim profiles on Houzz and Yelp. These directory citations are key data sources AI assistants use to validate and recommend local furniture stores.",
                "impact": "Medium",
                "category": "Citations",
            },
            {
                "title": "Add schema.org LocalBusiness markup",
                "description": "Implement structured data on your website with your address, phone, hours, and price range. This makes your information machine-readable for AI systems and search engines.",
                "impact": "High",
                "category": "Digital Presence",
            },
            {
                "title": "Launch a review collection campaign",
                "description": "Use Reclaim's touchpoint emails to ask satisfied customers for Google reviews. Stores with 100+ reviews are significantly more likely to appear in AI-generated recommendations.",
                "impact": "High",
                "category": "Reviews",
            },
        ],
        "store_location": city,
    }
