#!/usr/bin/env python3
"""Synchronise un flux public de rencontres FFHandball vers REFLEX.
Aucune donnée individuelle de joueur/arbitre n'est exportée.
"""
import json, os, sys, time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

BASE = os.environ.get("HANDAPI_BASE_URL", "https://handapi.fr").rstrip("/")
KEY = os.environ.get("HANDAPI_KEY", "").strip()
OUT = Path("data/reflex-feed.json")
NOW = datetime.now(timezone.utc)
START = (NOW - timedelta(days=7)).date().isoformat()
END = (NOW + timedelta(days=30)).date().isoformat()
HEADERS = {"Accept": "application/json", "User-Agent": "REFLEX-Handball-Connect/1.0"}
if KEY:
    HEADERS["Authorization"] = "Bearer " + KEY

def fetch_page(offset):
    query = urlencode({"date_from": START, "date_to": END, "limit": 100, "offset": offset})
    req = Request(f"{BASE}/v1/matchs?{query}", headers=HEADERS)
    with urlopen(req, timeout=30) as response:
        payload = json.loads(response.read().decode("utf-8"))
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), list):
        raise RuntimeError("Réponse API inattendue : tableau 'data' absent.")
    return payload

def clean(match):
    return {
        "id": str(match.get("id_ffhb_match") or ""),
        "date": match.get("date_heure"),
        "status": match.get("statut"),
        "home": match.get("equipe_dom_nom"),
        "away": match.get("equipe_ext_nom"),
        "homeScore": match.get("score_dom"),
        "awayScore": match.get("score_ext"),
        "competition": match.get("competition_nom"),
        "city": match.get("salle_ville") or match.get("ville"),
        "sourceUrl": match.get("fdm_url"),
    }

def main():
    all_rows = []
    offset = 0
    while offset < 500:
        payload = fetch_page(offset)
        page = payload["data"]
        all_rows.extend(clean(row) for row in page)
        meta = payload.get("meta") or {}
        total = int(meta.get("total", len(all_rows)))
        if not page or len(all_rows) >= total or len(page) < 100:
            break
        offset += len(page)
        time.sleep(0.6)
    all_rows.sort(key=lambda row: row.get("date") or "")
    document = {
        "schemaVersion": 1,
        "sourceLabel": "API Handball France · données publiques FFHandball",
        "sourceUrl": "https://handapi.fr/",
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "window": {"from": START, "to": END},
        "count": len(all_rows),
        "matches": all_rows,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"REFLEX feed: {len(all_rows)} matches written to {OUT}")

if __name__ == "__main__":
    try:
        main()
    except HTTPError as exc:
        if exc.code == 401:
            print("API 401: ajoute le secret HANDAPI_KEY dans les paramètres Actions du dépôt.", file=sys.stderr)
        elif exc.code == 429:
            print("API 429: quota atteint ; la prochaine synchronisation planifiée réessaiera.", file=sys.stderr)
        else:
            print(f"API HTTP {exc.code}: {exc.reason}", file=sys.stderr)
        raise
    except (URLError, TimeoutError, ValueError, RuntimeError) as exc:
        print(f"Synchronisation impossible: {exc}", file=sys.stderr)
        raise
