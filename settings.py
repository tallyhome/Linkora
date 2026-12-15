"""Persistance des réglages locaux (clés API débrideurs)."""

from __future__ import annotations

import json
import uuid
from pathlib import Path

from paths import DATA_DIR

SETTINGS_PATH = DATA_DIR / "settings.json"

UI_LOCALES = ("fr", "en")

# Lien de don figé dans le code (pas modifiable depuis l’UI / settings.json).
# Remplace le placeholder par ton lien PayPal, Ko-fi, etc. avant de builder :
#   ex. "https://paypal.me/tonpseudo"  ou  "https://www.paypal.com/donate/?hosted_button_id=…"
DONATE_URL = "https://paypal.me/TON_PSEUDO"
DONATE_PROMPT_AFTER = 10
DONATE_UNLOCK_SECONDS = 10

# Source MAJ figée : vide = GitHub Releases.
# Plus tard (ObiLab) : mettre l’URL HTTPS du latest.json, ex.
#   "https://obilab.example/apps/linkora/latest.json"
UPDATE_MANIFEST_URL = ""

DEFAULTS = {
    "active_provider": "alldebrid",
    "theme": "linkora",
    "ui_locale": "fr",
    "max_retries": 3,
    "resolve_concurrency": 6,
    "auto_update": True,
    "rename_template": "simple",
    "rename_memory": {},
    "notify_on_resolve": True,
    "ssl_ignore_errors": False,
    "custom_accent": "",
    "custom_logo": False,
    "extract_mode": "smart",
    "extract_extensions": ".zip,.rar,.7z,.exe,.iso,.tar,.gz,.apk",
    "profiles": [],
    "active_profile_id": "",
    "network_shares": [],
    "tmdb_api_key": "",
    "library_show_posters": True,
    "launch_count": 0,
    "donate_dismissed": False,
    "donate_snooze_until": 0,
    "providers": {
        "alldebrid": {"api_key": "", "api_keys": [], "enabled": True},
        "realdebrid": {"api_key": "", "api_keys": [], "enabled": True},
    },
}

RENAME_TEMPLATES = ("simple", "plex", "jellyfin", "dotted")
EXTRACT_MODES = ("providers", "domains", "extensions", "smart")
CUSTOM_LOGO_NAME = "custom_logo"


def _normalize_keys(raw) -> list[str]:
    keys: list[str] = []
    if isinstance(raw, str):
        parts = raw.replace(",", "\n").splitlines()
    elif isinstance(raw, list):
        parts = raw
    else:
        parts = []
    for part in parts:
        key = str(part or "").strip()
        if not key or key.startswith("••••"):
            continue
        if key not in keys:
            keys.append(key)
        if len(keys) >= 12:
            break
    return keys


def _provider_keys(conf: dict) -> list[str]:
    keys = _normalize_keys(conf.get("api_keys") or [])
    primary = str(conf.get("api_key") or "").strip()
    if primary and primary not in keys:
        keys.insert(0, primary)
    return keys


def _clamp_int(value, default: int, lo: int, hi: int) -> int:
    try:
        n = int(value)
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, n))


def _normalize_network_share(raw: dict | None) -> dict | None:
    if not isinstance(raw, dict):
        return None
    username = str(raw.get("username") or "").strip()
    if not username:
        return None
    host = str(raw.get("host") or "").strip()[:120]
    share = str(raw.get("share") or "").strip()[:120]
    password = str(raw.get("password") or "")
    if password.startswith("••••"):
        password = ""
    return {
        "host": host,
        "share": share,
        "username": username[:120],
        "password": password[:256],
    }


def _normalize_network_shares(raw) -> list[dict]:
    if not isinstance(raw, list):
        return []
    out: list[dict] = []
    seen: set[str] = set()
    for item in raw:
        entry = _normalize_network_share(item)
        if not entry:
            continue
        key = f"{entry['host'].lower()}|{entry['share'].lower()}|{entry['username'].lower()}"
        if key in seen:
            continue
        seen.add(key)
        out.append(entry)
        if len(out) >= 12:
            break
    return out


def _normalize_profile(raw: dict | None) -> dict | None:
    if not isinstance(raw, dict):
        return None
    name = str(raw.get("name") or "").strip()
    if not name:
        return None
    pid = str(raw.get("id") or "").strip() or str(uuid.uuid4())
    tmpl = str(raw.get("rename_template") or "simple")
    if tmpl not in RENAME_TEMPLATES:
        tmpl = "simple"
    provider = str(raw.get("active_provider") or "alldebrid")
    if provider not in ("alldebrid", "realdebrid"):
        provider = "alldebrid"
    hosts: list[str] = []
    seen_h: set[str] = set()
    raw_hosts = raw.get("hosts")
    candidates: list[str] = []
    if isinstance(raw_hosts, list):
        candidates.extend(str(h) for h in raw_hosts)
    elif isinstance(raw_hosts, str) and raw_hosts.strip():
        candidates.append(raw_hosts)
    single = str(raw.get("host") or "").strip()
    if single:
        # Ancien format ou libellé "a + b"
        if " + " in single and not candidates:
            candidates.extend(single.split(" + "))
        else:
            candidates.insert(0, single)
    for item in candidates:
        value = str(item or "").strip()[:120]
        if not value:
            continue
        key = value.lower()
        if key in seen_h:
            continue
        seen_h.add(key)
        hosts.append(value)
        if len(hosts) >= 6:
            break
    use_all = bool(raw.get("use_all_hosts"))
    return {
        "id": pid,
        "name": name[:80],
        "host": ("Tous les hébergeurs" if use_all else (hosts[0] if hosts else ""))[:120],
        "hosts": [] if use_all else hosts,
        "use_all_hosts": use_all,
        "active_provider": provider,
        "max_retries": _clamp_int(raw.get("max_retries"), 3, 1, 8),
        "resolve_concurrency": _clamp_int(raw.get("resolve_concurrency"), 6, 1, 12),
        "rename_template": tmpl,
    }


def _normalize_profiles(raw) -> list[dict]:
    if not isinstance(raw, list):
        return []
    out: list[dict] = []
    seen: set[str] = set()
    for item in raw:
        prof = _normalize_profile(item)
        if not prof or prof["id"] in seen:
            continue
        seen.add(prof["id"])
        out.append(prof)
        if len(out) >= 40:
            break
    return out


def _ensure() -> dict:
    SETTINGS_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not SETTINGS_PATH.exists():
        save_settings(DEFAULTS)
        return json.loads(json.dumps(DEFAULTS))
    with open(SETTINGS_PATH, encoding="utf-8") as f:
        data = json.load(f)
    merged = json.loads(json.dumps(DEFAULTS))
    merged["active_provider"] = data.get("active_provider", DEFAULTS["active_provider"])
    merged["theme"] = data.get("theme", DEFAULTS["theme"])
    loc = str(data.get("ui_locale") or DEFAULTS["ui_locale"]).strip().lower()
    merged["ui_locale"] = loc if loc in UI_LOCALES else DEFAULTS["ui_locale"]
    merged["max_retries"] = _clamp_int(
        data.get("max_retries", DEFAULTS["max_retries"]), 3, 1, 8
    )
    merged["resolve_concurrency"] = _clamp_int(
        data.get("resolve_concurrency", DEFAULTS["resolve_concurrency"]), 6, 1, 12
    )
    if "auto_update" in data:
        merged["auto_update"] = bool(data["auto_update"])
    if "rename_template" in data:
        tmpl = str(data.get("rename_template") or "simple")
        merged["rename_template"] = tmpl if tmpl in RENAME_TEMPLATES else "simple"
    merged["rename_memory"] = _normalize_rename_memory(data.get("rename_memory"))
    if "notify_on_resolve" in data:
        merged["notify_on_resolve"] = bool(data["notify_on_resolve"])
    if "ssl_ignore_errors" in data:
        merged["ssl_ignore_errors"] = bool(data["ssl_ignore_errors"])
    if "custom_accent" in data:
        accent = str(data.get("custom_accent") or "").strip()
        merged["custom_accent"] = accent if accent.startswith("#") and len(accent) in (4, 7) else ""
    if "custom_logo" in data:
        merged["custom_logo"] = bool(data["custom_logo"])
    else:
        merged["custom_logo"] = (DATA_DIR / f"{CUSTOM_LOGO_NAME}.png").is_file() or (
            DATA_DIR / f"{CUSTOM_LOGO_NAME}.jpg"
        ).is_file() or (DATA_DIR / f"{CUSTOM_LOGO_NAME}.svg").is_file() or (
            DATA_DIR / f"{CUSTOM_LOGO_NAME}.webp"
        ).is_file()
    merged["profiles"] = _normalize_profiles(data.get("profiles"))
    merged["network_shares"] = _normalize_network_shares(data.get("network_shares"))
    if "tmdb_api_key" in data:
        merged["tmdb_api_key"] = str(data.get("tmdb_api_key") or "")
    if "library_show_posters" in data:
        merged["library_show_posters"] = bool(data.get("library_show_posters"))
    mode = str(data.get("extract_mode") or DEFAULTS["extract_mode"]).strip().lower()
    merged["extract_mode"] = mode if mode in EXTRACT_MODES else DEFAULTS["extract_mode"]
    if "extract_extensions" in data:
        from scraper import normalize_extensions

        merged["extract_extensions"] = ",".join(
            normalize_extensions(data.get("extract_extensions"))
        )
    merged["launch_count"] = _clamp_int(
        data.get("launch_count", DEFAULTS["launch_count"]), 0, 0, 10_000_000
    )
    merged["donate_dismissed"] = bool(data.get("donate_dismissed", False))
    merged["donate_snooze_until"] = _clamp_int(
        data.get("donate_snooze_until", DEFAULTS["donate_snooze_until"]),
        0,
        0,
        10_000_000,
    )
    active_pid = str(data.get("active_profile_id") or "")
    if active_pid and any(p["id"] == active_pid for p in merged["profiles"]):
        merged["active_profile_id"] = active_pid
    else:
        merged["active_profile_id"] = ""
    for name, conf in data.get("providers", {}).items():
        if name in merged["providers"]:
            merged["providers"][name].update(conf)
        else:
            merged["providers"][name] = conf
        # Normaliser multi-clés
        keys = _provider_keys(merged["providers"][name])
        merged["providers"][name]["api_keys"] = keys
        merged["providers"][name]["api_key"] = keys[0] if keys else ""
    return merged


def load_settings() -> dict:
    return _ensure()


def save_settings(data: dict) -> dict:
    SETTINGS_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(SETTINGS_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return data


def update_settings(payload: dict) -> dict:
    current = load_settings()
    if "active_provider" in payload:
        current["active_provider"] = payload["active_provider"]
    if "theme" in payload and payload["theme"] in ("linkora", "lienlab", "alldebrid", "nocturne", "console", "tableau"):
        theme = payload["theme"]
        current["theme"] = "linkora" if theme == "lienlab" else theme
    if "ui_locale" in payload:
        loc = str(payload.get("ui_locale") or "").strip().lower()
        if loc in UI_LOCALES:
            current["ui_locale"] = loc
    if "max_retries" in payload:
        current["max_retries"] = _clamp_int(payload["max_retries"], 3, 1, 8)
    if "resolve_concurrency" in payload:
        current["resolve_concurrency"] = _clamp_int(
            payload["resolve_concurrency"], 6, 1, 12
        )
    if "auto_update" in payload:
        current["auto_update"] = bool(payload["auto_update"])
    if "rename_template" in payload:
        tmpl = str(payload.get("rename_template") or "simple")
        current["rename_template"] = tmpl if tmpl in RENAME_TEMPLATES else "simple"
    if "notify_on_resolve" in payload:
        current["notify_on_resolve"] = bool(payload["notify_on_resolve"])
    if "ssl_ignore_errors" in payload:
        current["ssl_ignore_errors"] = bool(payload["ssl_ignore_errors"])
    if "custom_accent" in payload:
        accent = str(payload.get("custom_accent") or "").strip()
        current["custom_accent"] = (
            accent if accent.startswith("#") and len(accent) in (4, 7) else ""
        )
    # Logo : non personnalisable (marque Linkora figée)
    if "profiles" in payload:
        current["profiles"] = _normalize_profiles(payload.get("profiles"))
    if "network_shares" in payload:
        incoming = payload.get("network_shares")
        if isinstance(incoming, list):
            # Mot de passe vide / masqué → conserver l’ancien pour la même entrée
            old_by_key = {
                f"{e['host'].lower()}|{e['share'].lower()}|{e['username'].lower()}": e
                for e in current.get("network_shares") or []
            }
            merged_shares: list[dict] = []
            for item in incoming:
                entry = _normalize_network_share(item)
                if not entry:
                    continue
                key = (
                    f"{entry['host'].lower()}|{entry['share'].lower()}|"
                    f"{entry['username'].lower()}"
                )
                if not entry["password"] and key in old_by_key:
                    entry["password"] = old_by_key[key].get("password") or ""
                # Aussi : champ password masqué côté UI
                raw_pwd = ""
                if isinstance(item, dict):
                    raw_pwd = str(item.get("password") or "")
                if raw_pwd.startswith("••••") and key in old_by_key:
                    entry["password"] = old_by_key[key].get("password") or ""
                merged_shares.append(entry)
            current["network_shares"] = _normalize_network_shares(merged_shares)
    if "tmdb_api_key" in payload:
        key = payload.get("tmdb_api_key")
        if key is None:
            pass
        elif isinstance(key, str) and key.startswith("••••"):
            pass
        else:
            current["tmdb_api_key"] = str(key or "").strip()
    if "library_show_posters" in payload:
        current["library_show_posters"] = bool(payload.get("library_show_posters"))
    if "extract_mode" in payload:
        mode = str(payload.get("extract_mode") or "smart").strip().lower()
        current["extract_mode"] = mode if mode in EXTRACT_MODES else "smart"
    if "extract_extensions" in payload:
        from scraper import normalize_extensions

        current["extract_extensions"] = ",".join(
            normalize_extensions(payload.get("extract_extensions"))
        )
    if "active_profile_id" in payload:
        pid = str(payload.get("active_profile_id") or "")
        if pid and any(p["id"] == pid for p in current["profiles"]):
            current["active_profile_id"] = pid
        else:
            current["active_profile_id"] = ""
    providers = payload.get("providers") or {}
    for name, conf in providers.items():
        if name not in current["providers"]:
            current["providers"][name] = {"api_key": "", "api_keys": [], "enabled": True}
        if "api_keys" in conf:
            keys = _normalize_keys(conf.get("api_keys"))
            current["providers"][name]["api_keys"] = keys
            current["providers"][name]["api_key"] = keys[0] if keys else ""
        elif "api_key" in conf:
            key = conf["api_key"]
            if key is None:
                continue
            if isinstance(key, str) and key.startswith("••••"):
                continue
            # Une seule clé collée → remplace / ajoute en tête
            text = key.strip()
            if "\n" in text or "," in text:
                keys = _normalize_keys(text)
            else:
                keys = _normalize_keys([text]) if text else []
            if keys:
                current["providers"][name]["api_keys"] = keys
                current["providers"][name]["api_key"] = keys[0]
        if "enabled" in conf:
            current["providers"][name]["enabled"] = bool(conf["enabled"])
    return save_settings(current)


def apply_profile(profile_id: str) -> dict | None:
    """Applique un profil aux réglages courants (hors clés API)."""
    current = load_settings()
    prof = next((p for p in current["profiles"] if p["id"] == profile_id), None)
    if not prof:
        return None
    current["active_profile_id"] = prof["id"]
    current["active_provider"] = prof["active_provider"]
    current["max_retries"] = prof["max_retries"]
    current["resolve_concurrency"] = prof["resolve_concurrency"]
    current["rename_template"] = prof["rename_template"]
    save_settings(current)
    return prof


def public_settings() -> dict:
    """Version masquée pour l'UI (ne révèle pas la clé complète)."""
    data = load_settings()
    out = {
        "active_provider": data["active_provider"],
        "theme": (
            "linkora"
            if (data.get("theme") or "linkora") in ("lienlab", "linkora")
            else data.get("theme")
        ),
        "ui_locale": (
            data.get("ui_locale")
            if data.get("ui_locale") in UI_LOCALES
            else DEFAULTS["ui_locale"]
        ),
        "max_retries": data.get("max_retries", 3),
        "resolve_concurrency": data.get("resolve_concurrency", 6),
        "auto_update": bool(data.get("auto_update", True)),
        "rename_template": data.get("rename_template") or "simple",
        "notify_on_resolve": bool(data.get("notify_on_resolve", True)),
        "ssl_ignore_errors": bool(data.get("ssl_ignore_errors")),
        "custom_accent": data.get("custom_accent") or "",
        "custom_logo": bool(data.get("custom_logo")),
        "profiles": list(data.get("profiles") or []),
        "active_profile_id": data.get("active_profile_id") or "",
        "network_shares": [
            {
                "host": e.get("host") or "",
                "share": e.get("share") or "",
                "username": e.get("username") or "",
                "password": "",
                "password_masked": _mask(e["password"]) if e.get("password") else "",
                "configured": bool(e.get("username")),
            }
            for e in (data.get("network_shares") or [])
        ],
        "tmdb_api_key": "",
        "tmdb_api_key_masked": _mask(data["tmdb_api_key"]) if data.get("tmdb_api_key") else "",
        "tmdb_configured": bool(str(data.get("tmdb_api_key") or "").strip()),
        "library_show_posters": bool(data.get("library_show_posters", True)),
        "extract_mode": (
            data.get("extract_mode")
            if data.get("extract_mode") in EXTRACT_MODES
            else "smart"
        ),
        "extract_extensions": data.get("extract_extensions")
        or DEFAULTS["extract_extensions"],
        "providers": {},
    }
    for name, conf in data["providers"].items():
        keys = _provider_keys(conf)
        out["providers"][name] = {
            "enabled": conf.get("enabled", True),
            "configured": bool(keys),
            "key_count": len(keys),
            "api_key_masked": _mask(keys[0]) if keys else "",
            "api_key": "",
        }
    return out


def record_launch() -> dict:
    """Incrémente le compteur de lancements (une fois par démarrage app)."""
    conf = load_settings()
    conf["launch_count"] = int(conf.get("launch_count") or 0) + 1
    return save_settings(conf)


def donate_status() -> dict:
    conf = load_settings()
    count = int(conf.get("launch_count") or 0)
    dismissed = bool(conf.get("donate_dismissed"))
    url = str(DONATE_URL or "").strip()
    # Après N lancements : à chaque démarrage, jusqu’à confirmation don / déjà donné.
    show = bool(url) and (not dismissed) and count >= DONATE_PROMPT_AFTER
    return {
        "launch_count": count,
        "show_prompt": show,
        "donate_url": url,
        "donate_dismissed": dismissed,
        "prompt_after": DONATE_PROMPT_AFTER,
        "unlock_seconds": DONATE_UNLOCK_SECONDS,
    }


def apply_donate_action(action: str) -> dict:
    """
    already_donated / dismiss → ne plus afficher le popup.
    later / donated → session seule (pas de snooze) : le popup revient au prochain lancement.
    """
    conf = load_settings()
    act = str(action or "").strip().lower()
    if act in ("dismiss", "already_donated"):
        # Confiance utilisateur jusqu’à la vérif ObiLab / PayPal.
        conf["donate_dismissed"] = True
        save_settings(conf)
    # later / donated : rien à persister
    return donate_status()


def get_provider_key(provider: str | None = None) -> tuple[str, str]:
    name, keys = get_provider_keys(provider)
    return name, (keys[0] if keys else "")


def get_provider_keys(provider: str | None = None) -> tuple[str, list[str]]:
    data = load_settings()
    name = provider or data.get("active_provider") or "alldebrid"
    conf = data.get("providers", {}).get(name) or {}
    return name, _provider_keys(conf)


def custom_logo_path() -> Path | None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    for ext in (".png", ".jpg", ".jpeg", ".svg", ".webp"):
        candidate = DATA_DIR / f"{CUSTOM_LOGO_NAME}{ext}"
        if candidate.is_file():
            return candidate
    return None


def clear_custom_logo() -> None:
    for ext in (".png", ".jpg", ".jpeg", ".svg", ".webp"):
        path = DATA_DIR / f"{CUSTOM_LOGO_NAME}{ext}"
        if path.is_file():
            path.unlink(missing_ok=True)
    data = load_settings()
    data["custom_logo"] = False
    save_settings(data)


def get_network_shares() -> list[dict]:
    data = load_settings()
    return list(data.get("network_shares") or [])


def get_tmdb_api_key() -> str:
    return str(load_settings().get("tmdb_api_key") or "").strip()


def get_library_show_posters() -> bool:
    return bool(load_settings().get("library_show_posters", True))


def get_max_retries() -> int:
    return int(load_settings().get("max_retries") or 3)


def get_resolve_concurrency() -> int:
    return int(load_settings().get("resolve_concurrency") or 6)


def get_rename_template() -> str:
    return str(load_settings().get("rename_template") or "simple")


def _folder_memory_key(folder: str) -> str:
    text = (folder or "").strip()
    if not text:
        return ""
    try:
        return str(Path(text).expanduser().resolve()).casefold()
    except OSError:
        return text.casefold()


def _normalize_rename_memory(raw) -> dict:
    if not isinstance(raw, dict):
        return {}
    out: dict = {}
    for key, val in raw.items():
        k = str(key or "").strip()
        if not k or not isinstance(val, dict):
            continue
        out[k[:480]] = {
            "force_title": str(val.get("force_title") or "").strip()[:200],
            "remove_words": str(val.get("remove_words") or "").strip()[:300],
            "instruction": str(val.get("instruction") or "").strip()[:400],
        }
        if len(out) >= 80:
            break
    return out


def get_rename_memory(folder: str) -> dict:
    key = _folder_memory_key(folder)
    if not key:
        return {"force_title": "", "remove_words": "", "instruction": ""}
    mem = load_settings().get("rename_memory") or {}
    entry = mem.get(key) if isinstance(mem, dict) else None
    if not isinstance(entry, dict):
        return {"force_title": "", "remove_words": "", "instruction": ""}
    return {
        "force_title": str(entry.get("force_title") or "").strip(),
        "remove_words": str(entry.get("remove_words") or "").strip(),
        "instruction": str(entry.get("instruction") or "").strip(),
    }


def save_rename_memory(
    folder: str,
    *,
    force_title: str = "",
    remove_words: str = "",
    instruction: str = "",
) -> dict:
    key = _folder_memory_key(folder)
    if not key:
        return {"force_title": "", "remove_words": "", "instruction": ""}
    current = load_settings()
    mem = dict(current.get("rename_memory") or {})
    force = (force_title or "").strip()[:200]
    remove = (remove_words or "").strip()[:300]
    text = (instruction or "").strip()[:400]
    if not force and not remove and not text:
        mem.pop(key, None)
    else:
        mem[key] = {"force_title": force, "remove_words": remove, "instruction": text}
        # LRU approximatif : tronquer si trop d’entrées
        if len(mem) > 80:
            mem = dict(list(mem.items())[-80:])
    current["rename_memory"] = mem
    save_settings(current)
    return {"force_title": force, "remove_words": remove, "instruction": text}


def get_update_manifest_url() -> str:
    """Source MAJ figée dans le code (vide = GitHub Releases)."""
    return str(UPDATE_MANIFEST_URL or "").strip()


def _mask(key: str) -> str:
    if not key:
        return ""
    if len(key) <= 8:
        return "••••" + key[-2:]
    return key[:4] + "••••" + key[-4:]
