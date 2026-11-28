from __future__ import annotations

import asyncio
import html
import os
import re
import time
from typing import Any

import httpx

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"
YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos"
CACHE_TTL_SECONDS = 900  # 15 minutes to protect daily quota

BDS_SUBJECT_FILTERS: list[dict[str, str]] = [
    {
        "id": "all",
        "label": "All BDS Lectures",
        "query": "BDS dental lecture anatomy prosthodontics endodontics",
    },
    {
        "id": "anatomy",
        "label": "Dental Anatomy & Histology",
        "query": "BDS dental anatomy odontogenesis tooth morphology oral histology lecture",
    },
    {
        "id": "materials",
        "label": "Dental Materials",
        "query": "BDS dental materials gypsum composite resin impression ceramics lecture",
    },
    {
        "id": "conservative",
        "label": "Conservative & Endodontics",
        "query": "BDS conservative dentistry endodontics root canal cavity preparation lecture",
    },
    {
        "id": "prosthodontics",
        "label": "Prosthodontics",
        "query": "BDS prosthodontics complete denture RPD FPD crown bridge lecture",
    },
    {
        "id": "pathology",
        "label": "Oral Pathology & Radiology",
        "query": "BDS oral pathology oral medicine dental radiology CBCT lecture",
    },
    {
        "id": "periodontology",
        "label": "Periodontology",
        "query": "BDS periodontology gingivitis periodontitis scaling root planing lecture",
    },
    {
        "id": "surgery-ortho",
        "label": "Oral Surgery & Orthodontics",
        "query": "BDS oral maxillofacial surgery orthodontics malocclusion cephalometrics lecture",
    },
    {
        "id": "paediatric-public",
        "label": "Paediatric & Public Health",
        "query": "BDS pediatric dentistry preventive dentistry public health dentistry lecture",
    },
]

BDS_SUBJECT_MAP = {item["id"]: item for item in BDS_SUBJECT_FILTERS}

DENTAL_BDS_KEYWORDS = (
    "dental",
    "dentistry",
    "bds",
    "tooth",
    "teeth",
    "molar",
    "incisor",
    "canine",
    "premolar",
    "enamel",
    "dentin",
    "dentine",
    "pulp",
    "cementum",
    "gingiva",
    "gingival",
    "periodont",
    "endodont",
    "prosthodont",
    "orthodont",
    "pedodont",
    "paedodont",
    "odont",
    "caries",
    "cavity",
    "crown",
    "implant",
    "root canal",
    "obturation",
    "gypsum",
    "amalgam",
    "composite",
    "alginate",
    "impression",
    "ceramic",
    "radiograph",
    "cbct",
    "tmj",
    "temporomandibular",
    "maxillofacial",
    "oral",
    "salivary",
    "occlusion",
    "palate",
    "anesthesia",
    "anaesthesia",
    "extraction",
    "exodontia",
    "fluoride",
    "sealant",
    "malocclusion",
    "cephalometric",
    "denture",
    "mandible",
    "maxilla",
    "calculus",
    "plaque",
    "apical",
    "periapical",
    "histology",
    "embryology",
    "mucosa",
    "biopsy",
    "veneer",
    "articulator",
    "casting alloy",
    "dental wax",
    "dental cement",
    "tooth anatomy",
    "fdi notation",
)

BLOCKED_OFFTOPIC_TERMS = (
    "minecraft",
    "fortnite",
    "pubg",
    "gaming",
    "song",
    "music video",
    "trailer",
    "prank",
    "asmr",
    "unboxing",
    "recipe",
    "cooking",
    "football",
    "cricket match",
    "#shorts",
)

_cache: dict[str, tuple[float, dict[str, Any]]] = {}


def is_dental_bds_query(raw_query: str) -> bool:
    """Ensure custom search text contains at least one Dental / BDS domain term."""
    lowered = raw_query.strip().lower()
    if not lowered:
        return True
    if any(blocked in lowered for blocked in BLOCKED_OFFTOPIC_TERMS):
        return False
    return any(kw in lowered for kw in DENTAL_BDS_KEYWORDS)


def is_dental_bds_video(title: str, description: str, channel_title: str) -> bool:
    """Verify fetched YouTube item belongs to Dental / BDS education and isn't off-topic noise."""
    combined = f"{title} {description} {channel_title}".lower()
    if any(blocked in combined for blocked in BLOCKED_OFFTOPIC_TERMS):
        return False
    return any(kw in combined for kw in DENTAL_BDS_KEYWORDS)


def parse_iso_duration(iso_dur: str) -> tuple[str, int]:
    """Convert ISO-8601 duration (e.g. PT14M22S) to human label + total seconds."""
    match = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso_dur or "")
    if not match:
        return ("", 0)
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    total_sec = hours * 3600 + minutes * 60 + seconds
    if hours > 0:
        return (f"{hours}:{minutes:02d}:{seconds:02d}", total_sec)
    return (f"{minutes}:{seconds:02d}", total_sec)


def format_view_count(raw_count: str | int | None) -> str:
    try:
        n = int(raw_count or 0)
    except (TypeError, ValueError):
        return ""
    if n >= 1_000_000:
        return f"{n / 1_000_000:.1f}M views"
    if n >= 1_000:
        return f"{n / 1_000:.1f}K views"
    if n > 0:
        return f"{n} views"
    return ""


_TYPO_REPLACEMENTS = {
    "meterial": "material",
    "meterials": "materials",
    "anatmy": "anatomy",
    "orthodotic": "orthodontic",
    "endodotic": "endodontic",
    "peridontal": "periodontal",
    "prosthodotic": "prosthodontic",
}


def normalize_dental_query(raw_query: str) -> str:
    tokens = raw_query.strip().split()
    fixed = [_TYPO_REPLACEMENTS.get(t.lower(), t) for t in tokens]
    return " ".join(fixed)


async def _youtube_get_with_retry(
    client: httpx.AsyncClient,
    url: str,
    params: dict[str, Any],
    max_attempts: int = 3,
) -> httpx.Response:
    last_exc: Exception | None = None
    for attempt in range(max_attempts):
        try:
            return await client.get(url, params=params)
        except httpx.TransportError as exc:
            last_exc = exc
            if attempt + 1 < max_attempts:
                await asyncio.sleep(0.35 * (attempt + 1))
    assert last_exc is not None
    raise last_exc


async def fetch_dental_bds_lectures(
    subject_id: str = "all",
    custom_query: str = "",
) -> dict[str, Any]:
    """Search YouTube Data API v3 strictly scoped to Dental & BDS curriculum lectures."""
    subject = BDS_SUBJECT_MAP.get(subject_id, BDS_SUBJECT_FILTERS[0])
    trimmed = normalize_dental_query(custom_query)

    if trimmed and not is_dental_bds_query(trimmed):
        return {
            "subject_id": subject["id"],
            "subject_label": subject["label"],
            "query": trimmed,
            "guardrail_triggered": True,
            "blocked_reason": (
                "Free Resources strictly delivers Dental & BDS curriculum lectures only. "
                "Try searching dental topics such as Odontogenesis, Root Canal, Gypsum, Prosthodontics, or CBCT."
            ),
            "subjects": [{"id": s["id"], "label": s["label"]} for s in BDS_SUBJECT_FILTERS],
            "lectures": [],
        }

    search_query = f"{trimmed} BDS dental lecture" if trimmed else subject["query"]
    cache_key = f"{subject['id']}::{search_query.lower()}"

    now = time.time()
    cached = _cache.get(cache_key)
    if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        return cached[1]

    api_key = os.getenv("YOUTUBE_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("YOUTUBE_API_KEY is not configured in backend environment.")

    timeout_cfg = httpx.Timeout(20.0, connect=8.0)
    async with httpx.AsyncClient(timeout=timeout_cfg) as client:
        search_resp = await _youtube_get_with_retry(
            client,
            YOUTUBE_SEARCH_URL,
            params={
                "part": "snippet",
                "q": search_query,
                "type": "video",
                "videoEmbeddable": "true",
                "safeSearch": "strict",
                "relevanceLanguage": "en",
                "maxResults": 15,
                "key": api_key,
            },
        )

        if search_resp.status_code != 200:
            err_json = search_resp.json() if search_resp.content else {}
            err_msg = (
                err_json.get("error", {}).get("message")
                or f"YouTube API error ({search_resp.status_code})"
            )
            raise RuntimeError(err_msg)

        search_items = search_resp.json().get("items", [])

        candidates: list[dict[str, Any]] = []
        for item in search_items:
            video_id = item.get("id", {}).get("videoId")
            snippet = item.get("snippet", {})
            title = html.unescape(snippet.get("title", ""))
            desc = html.unescape(snippet.get("description", ""))
            channel = html.unescape(snippet.get("channelTitle", ""))
            if not video_id:
                continue
            if not is_dental_bds_video(title, desc, channel):
                continue

            thumbs = snippet.get("thumbnails", {})
            thumb_url = (
                thumbs.get("high", {}).get("url")
                or thumbs.get("medium", {}).get("url")
                or thumbs.get("default", {}).get("url")
                or f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"
            )
            candidates.append(
                {
                    "video_id": video_id,
                    "title": title,
                    "description": desc,
                    "channel": channel,
                    "published_at": snippet.get("publishedAt", "")[:10],
                    "thumbnail_url": thumb_url,
                    "subject_label": subject["label"],
                    "embed_url": f"https://www.youtube-nocookie.com/embed/{video_id}?rel=0",
                    "watch_url": f"https://www.youtube.com/watch?v={video_id}",
                }
            )

        # Hydrate video durations & view counts in a single batch request (non-fatal if timed out)
        meta_by_id: dict[str, tuple[str, int, str]] = {}
        if candidates:
            ids_csv = ",".join(c["video_id"] for c in candidates[:15])
            try:
                stats_resp = await _youtube_get_with_retry(
                    client,
                    YOUTUBE_VIDEOS_URL,
                    params={
                        "part": "contentDetails,statistics",
                        "id": ids_csv,
                        "key": api_key,
                    },
                    max_attempts=2,
                )
                if stats_resp.status_code == 200:
                    for vid in stats_resp.json().get("items", []):
                        vid_id = vid.get("id")
                        iso_d = vid.get("contentDetails", {}).get("duration", "")
                        dur_label, dur_sec = parse_iso_duration(iso_d)
                        views_label = format_view_count(
                            vid.get("statistics", {}).get("viewCount")
                        )
                        if vid_id:
                            meta_by_id[vid_id] = (dur_label, dur_sec, views_label)
            except httpx.HTTPError:
                pass

    # Filter out <60s Shorts when full lecture videos are present
    full_lectures: list[dict[str, Any]] = []
    all_lectures: list[dict[str, Any]] = []
    for cand in candidates:
        dur_label, dur_sec, views_label = meta_by_id.get(cand["video_id"], ("", 0, ""))
        enriched = {
            **cand,
            "duration": dur_label,
            "duration_seconds": dur_sec,
            "views": views_label,
        }
        all_lectures.append(enriched)
        if dur_sec == 0 or dur_sec > 65:
            full_lectures.append(enriched)

    selected_lectures = (full_lectures if full_lectures else all_lectures)[:12]

    result = {
        "subject_id": subject["id"],
        "subject_label": subject["label"],
        "query": trimmed or subject["label"],
        "guardrail_triggered": False,
        "blocked_reason": None,
        "subjects": [{"id": s["id"], "label": s["label"]} for s in BDS_SUBJECT_FILTERS],
        "lectures": selected_lectures,
    }
    _cache[cache_key] = (now, result)
    return result
