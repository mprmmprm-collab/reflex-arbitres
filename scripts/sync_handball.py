#!/usr/bin/env python3
"""Synchronise le catalogue public FFHandball vers REFLEX.
Les appels API sont effectués côté serveur. Les contacts personnels ne sont pas exportés.
"""
import json
import os
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode, urljoin
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

BASE = os.environ.get("HANDAPI_BASE_URL", "https://api.handapi.fr").rstrip("/")
API_BASE = BASE
KEY = os.environ.get("HANDAPI_KEY", "").strip()
OUT = Path("data/reflex-feed.json")
NOW = datetime.now(timezone.utc)
START = (NOW - timedelta(days=7)).date().isoformat()
END = (NOW + timedelta(days=30)).date().isoformat()
HEADERS = {"Accept": "application/json", "User-Agent": "REFLEX-Handball-Connect/2.0"}
if KEY:
    HEADERS["Authorization"] = "Bearer " + KEY

def discover_api_base():
    """Lit le serveur déclaré dans OpenAPI plutôt que de deviner un sous-domaine."""
    global API_BASE
    url = BASE + "/openapi.json"
    try:
        request = Request(url, headers={"Accept": "application/json", "User-Agent": HEADERS["User-Agent"]})
        with urlopen(request, timeout=20) as response:
            spec = json.loads(response.read().decode("utf-8"))
        servers = spec.get("servers") or []
        if servers and isinstance(servers[0], dict) and servers[0].get("url"):
            API_BASE = urljoin(BASE + "/", servers[0]["url"])
        else:
            API_BASE = BASE
        print(f"API base resolved from OpenAPI: {API_BASE}")
    except HTTPError as exc:
        # Certaines installations servent OpenAPI sur /docs ; le diagnostic conserve
        # la base documentée et affiche explicitement l'absence de découverte.
        print(f"OpenAPI discovery returned HTTP {exc.code}; using documented host {BASE}")
        API_BASE = BASE
    except (URLError, TimeoutError, ValueError, json.JSONDecodeError) as exc:
        print(f"OpenAPI discovery unavailable ({exc}); using documented host {BASE}")
        API_BASE = BASE

def fetch_collection(path, extra=None, max_records=5000):
    """Lit une collection paginée (limit<=100) sans dépasser une borne connue."""
    rows, offset = [], 0
    while offset < max_records:
        params = {"limit": min(100, max_records - offset), "offset": offset}
        params.update(extra or {})
        url = f"{API_BASE}{path}?{urlencode(params)}"
        print(f"GET {url}")
        request = Request(url, headers=HEADERS)
        with urlopen(request, timeout=35) as response:
            payload = json.loads(response.read().decode("utf-8"))
        if not isinstance(payload, dict) or not isinstance(payload.get("data"), list):
            raise RuntimeError(f"Réponse API inattendue pour {path}: tableau data absent.")
        page = payload["data"]
        rows.extend(page)
        meta = payload.get("meta") or {}
        total = int(meta.get("total", len(rows)))
        if not page or len(rows) >= total or len(page) < params["limit"]:
            break
        offset += len(page)
        time.sleep(0.55)
    return rows

def clean_match(row):
    return {
        "id": str(row.get("id_ffhb_match") or ""),
        "date": row.get("date_heure"),
        "status": row.get("statut"),
        "home": row.get("equipe_dom_nom"),
        "away": row.get("equipe_ext_nom"),
        "homeScore": row.get("score_dom"),
        "awayScore": row.get("score_ext"),
        "competition": row.get("competition_nom"),
        "competitionId": str(row.get("poule_id_ffhb") or ""),
        "city": row.get("salle_ville") or row.get("ville"),
        "sourceUrl": row.get("fdm_url"),
    }

def clean_club(row):
    # Exclusion volontaire des numéros de téléphone et adresses e-mail.
    return {
        "id": str(row.get("id_ffhb") or ""),
        "code": str(row.get("code_ffhb") or ""),
        "name": row.get("nom") or "",
        "city": row.get("ville") or "",
        "department": str(row.get("departement_code") or ""),
    }

def main():
    discover_api_base()
    matches = [clean_match(row) for row in fetch_collection(
        "/v1/matchs",
        {"date_from": START, "date_to": END},
        max_records=5000,
    )]
    clubs = [clean_club(row) for row in fetch_collection(
        "/v1/clubs",
        max_records=5000,
    )]
    matches.sort(key=lambda row: row.get("date") or "")
    clubs.sort(key=lambda row: (row.get("name") or "").casefold())
    competitions_by_id = {}
    for match in matches:
        cid = match.get("competitionId")
        name = match.get("competition")
        if cid or name:
            key = cid or name
            item = competitions_by_id.setdefault(key, {
                "id": cid,
                "name": name or "Compétition non renseignée",
                "matchCount": 0,
            })
            item["matchCount"] += 1
    competitions = sorted(competitions_by_id.values(), key=lambda row: (row["name"] or "").casefold())
    document = {
        "schemaVersion": 2,
        "sourceLabel": "API Handball France · données publiques issues de FFHandball",
        "sourceUrl": "https://handapi.fr/",
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "window": {"from": START, "to": END},
        "counts": {
            "matches": len(matches),
            "clubs": len(clubs),
            "competitions": len(competitions),
        },
        "matches": matches,
        "clubs": clubs,
        "competitions": competitions,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("REFLEX feed refreshed: "
          f"{len(matches)} matches, {len(clubs)} clubs, {len(competitions)} competitions")

if __name__ == "__main__":
    try:
        main()
    except HTTPError as exc:
        if exc.code == 401:
            print("API 401: ajoute ou renouvelle le secret HANDAPI_KEY dans GitHub Actions.", file=sys.stderr)
        elif exc.code == 429:
            print("API 429: quota atteint ; la prochaine synchronisation planifiée réessaiera.", file=sys.stderr)
        else:
            print(f"API HTTP {exc.code}: {exc.reason}", file=sys.stderr)
        raise
    except (URLError, TimeoutError, ValueError, RuntimeError) as exc:
        print(f"Synchronisation impossible: {exc}", file=sys.stderr)
        raise
