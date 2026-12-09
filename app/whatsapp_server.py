#!/usr/bin/env python3
"""
WhatsApp Scheduler for macOS — Self-contained local web app (100% Python 3 stdlib).
Zero third-party Python dependencies (no Flask, no PyObjC).
- Bilingual UI & API messages (English / Spanish)
- Configurable default country code for phone normalization
- Automatic macOS Contacts sync (hourly + manual) with optional .vcf fallback
- Multi-paragraph UTF-8 text (pbcopy) + multiple file/image attachments (native NSPasteboard)
"""

from __future__ import annotations

import datetime as dt
import email.parser
import email.policy
import json
import locale
import mimetypes
import os
import re
import subprocess
import sys
import tempfile
import threading
import time
import unicodedata
import urllib.parse
import uuid
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from socketserver import TCPServer
from typing import Any, Dict, List, Optional, Tuple

APP_DIR = Path(__file__).resolve().parent
TEMPLATES_DIR = APP_DIR / "templates"
STATIC_DIR = APP_DIR / "static"

DATA_DIR = Path(
    os.environ.get(
        "WHATSAPP_DATA_DIR",
        str(Path.home() / "Library" / "Application Support" / "WhatsAppScheduler"),
    )
).expanduser()
DATA_DIR.mkdir(parents=True, exist_ok=True)

SETTINGS_PATH = DATA_DIR / "settings.json"
VCF_PATH = DATA_DIR / "Contactos.vcf"
MACOS_CONTACTS_PATH = DATA_DIR / "contactos_macos.json"
DB_PATH = DATA_DIR / "mensajes_db.json"
ATTACHMENTS_DIR = DATA_DIR / "adjuntos"
DEFAULT_PORT = int(os.environ.get("PORT", "5050"))
CONTACTS_SYNC_INTERVAL = int(os.environ.get("CONTACTS_SYNC_INTERVAL", "3600"))
MAX_UPLOAD_BYTES = 256 * 1024 * 1024  # 256 MB

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".heic", ".heif", ".tiff"}

LOCALE_DEFAULT_COUNTRY = {
    "AR": "54",
    "US": "1",
    "CA": "1",
    "ES": "34",
    "MX": "52",
    "CL": "56",
    "CO": "57",
    "UY": "598",
    "PY": "595",
    "PE": "51",
    "BR": "55",
    "GB": "44",
    "UK": "44",
    "DE": "49",
    "FR": "33",
    "IT": "39",
    "TW": "886",
    "AU": "61",
}

db_lock = threading.RLock()
send_lock = threading.Lock()
contacts_lock = threading.RLock()
contacts_sync_lock = threading.Lock()
settings_lock = threading.RLock()
scheduler_wakeup = threading.Event()

_contacts_cache: List[Dict[str, str]] = []
_contacts_mtime: Optional[Tuple[str, float, str]] = None
_contacts_source: str = "macos"
_contacts_synced_at: Optional[str] = None
_last_contacts_sync_error: Optional[str] = None
_messages: List[Dict[str, Any]] = []
_settings: Dict[str, Any] = {}
_scheduler_started = False


# ---------------------------------------------------------------------------
# Mensajes bilingües (EN / ES)
# ---------------------------------------------------------------------------

def _msg(lang: str, en: str, es: str) -> str:
    return es if lang == "es" else en


# ---------------------------------------------------------------------------
# Configuración persistente (código de país por defecto)
# ---------------------------------------------------------------------------

def _detectar_pais_sistema() -> str:
    try:
        res = subprocess.run(
            ["/usr/bin/defaults", "read", "-g", "AppleLocale"],
            capture_output=True,
            text=True,
            timeout=2,
        )
        loc = (res.stdout or "").strip()
    except Exception:
        loc = ""
    if not loc:
        loc = (locale.getdefaultlocale()[0] or "")
    m = re.search(r"_([A-Z]{2})", loc.upper())
    if m and m.group(1) in LOCALE_DEFAULT_COUNTRY:
        return LOCALE_DEFAULT_COUNTRY[m.group(1)]
    return ""


def _cargar_settings() -> Dict[str, Any]:
    global _settings
    with settings_lock:
        if SETTINGS_PATH.exists():
            try:
                data = json.loads(SETTINGS_PATH.read_text(encoding="utf-8"))
                if isinstance(data, dict):
                    _settings = {
                        "default_country": re.sub(r"\D", "", str(data.get("default_country", "")))[:4]
                    }
                    return dict(_settings)
            except Exception:
                pass
        _settings = {"default_country": _detectar_pais_sistema()}
        _guardar_settings(_settings)
        return dict(_settings)


def _guardar_settings(new_settings: Dict[str, Any]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".settings_", suffix=".tmp", dir=str(DATA_DIR))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(new_settings, f, ensure_ascii=False, indent=2)
        os.replace(tmp_path, SETTINGS_PATH)
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass


def obtener_pais_defecto() -> str:
    with settings_lock:
        if not _settings:
            return _cargar_settings().get("default_country", "")
        return str(_settings.get("default_country", ""))


def actualizar_pais_defecto(country_code: str) -> Dict[str, Any]:
    global _contacts_mtime
    clean = re.sub(r"\D", "", str(country_code or ""))[:4]
    with settings_lock:
        _settings["default_country"] = clean
        _guardar_settings(_settings)
        out = dict(_settings)
    with contacts_lock:
        _contacts_mtime = None
    return out


# ---------------------------------------------------------------------------
# Utilidades de texto, archivos y normalización de teléfonos multi-país
# ---------------------------------------------------------------------------

def _quitar_acentos(texto: str) -> str:
    nfkd = unicodedata.normalize("NFKD", texto)
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch)).lower()


def _unescape_vcard(valor: str) -> str:
    return (
        valor.replace(r"\,", ",")
        .replace(r"\;", ";")
        .replace(r"\n", " ")
        .replace(r"\N", " ")
        .replace(r"\\", "\\")
        .strip()
    )


def _limpiar_nombre_archivo(nombre: str) -> str:
    base = os.path.basename(nombre or "").strip()
    base = re.sub(r"[\x00-\x1f/\\:*?\"<>|]+", "_", base)
    return base or "file"


def _es_imagen(filename: str, mime_type: str) -> bool:
    if (mime_type or "").lower().startswith("image/"):
        return True
    return Path(filename).suffix.lower() in IMAGE_EXTENSIONS


def normalizar_telefono(raw: str, default_country: Optional[str] = None) -> str:
    """
    Normaliza un teléfono a dígitos internacionales para `whatsapp://send?phone=<digits>`.
    - Respeta siempre prefijos internacionales explícitos (`+...` o `00...`).
    - Para números locales sin `+`, aplica el código de país configurado (`default_country`),
      con soporte especial para prefijos móviles argentinos (`15`, `011 15`, `549`) cuando es `54`.
    """
    if not raw:
        return ""

    s = raw.strip()
    tiene_mas = s.startswith("+")
    tiene_00 = s.startswith("00")
    digits = re.sub(r"\D", "", s)
    if not digits:
        return ""

    cc = obtener_pais_defecto() if default_country is None else re.sub(r"\D", "", default_country)

    if tiene_mas:
        if digits.startswith("541115") and len(digits) == 14:
            return "54911" + digits[6:]
        if digits.startswith("5491115") and len(digits) == 15:
            return "54911" + digits[7:]
        if digits.startswith("54") and len(digits) == 14 and not digits.startswith("549"):
            if digits[5:7] == "15":
                return "549" + digits[2:5] + digits[7:]
            if digits[6:8] == "15":
                return "549" + digits[2:6] + digits[8:]
        return digits

    if tiene_00 and len(digits) > 4:
        return digits[2:]

    if cc == "54":
        if digits.startswith("01115") and len(digits) == 13:
            return "54911" + digits[5:]
        if digits.startswith("0") and len(digits) == 13:
            if digits[4:6] == "15":
                return "549" + digits[1:4] + digits[6:]
            if digits[5:7] == "15":
                return "549" + digits[1:5] + digits[7:]
        if digits.startswith("549") and len(digits) == 13:
            return digits
        if digits.startswith("54") and len(digits) == 12:
            return digits
        if digits.startswith("0") and len(digits) == 11 and not digits.startswith(("0800", "0810")):
            return "549" + digits[1:]
        if digits.startswith("911") and len(digits) == 11:
            return "54" + digits
        if digits.startswith("15") and len(digits) == 10:
            return "54911" + digits[2:]
        if len(digits) == 10:
            return "549" + digits
        if len(digits) == 8:
            return "5411" + digits
        return digits

    if cc:
        if digits.startswith(cc) and len(digits) >= len(cc) + 8:
            return digits
        local = digits[1:] if digits.startswith("0") and len(digits) >= 9 else digits
        if len(local) >= 7:
            return cc + local

    return digits


def formatear_telefono_visual(digits: str) -> str:
    clean = re.sub(r"\D", "", digits or "")
    if not clean:
        return ""
    if clean.startswith("54911") and len(clean) == 13:
        return f"+54 9 11 {clean[5:9]}-{clean[9:]}"
    if clean.startswith("549") and len(clean) == 13:
        return f"+54 9 {clean[3:6]} {clean[6:9]}-{clean[9:]}"
    if clean.startswith("5411") and len(clean) == 12:
        return f"+54 11 {clean[4:8]}-{clean[8:]}"
    if clean.startswith("1") and len(clean) == 11:
        return f"+1 ({clean[1:4]}) {clean[4:7]}-{clean[7:]}"
    return f"+{clean}"


# ---------------------------------------------------------------------------
# Parseo multipart/form-data (compatible con Python 3.8 a 3.14+)
# ---------------------------------------------------------------------------

def parse_multipart_files(content_type: str, body: bytes) -> List[Tuple[str, str, bytes]]:
    m = re.search(r'boundary=(?:"([^"]+)"|([^;\s]+))', content_type or "", re.IGNORECASE)
    if not m:
        return []
    boundary_str = m.group(1) or m.group(2)
    boundary = ("--" + boundary_str).encode("latin-1")

    parts = body.split(boundary)
    archivos: List[Tuple[str, str, bytes]] = []
    header_parser = email.parser.BytesHeaderParser(policy=email.policy.HTTP)

    for raw_part in parts[1:]:
        if raw_part.startswith(b"--"):
            break
        if raw_part.startswith(b"\r\n"):
            raw_part = raw_part[2:]
        elif raw_part.startswith(b"\n"):
            raw_part = raw_part[1:]

        sep = b"\r\n\r\n"
        idx = raw_part.find(sep)
        if idx == -1:
            sep = b"\n\n"
            idx = raw_part.find(sep)
        if idx == -1:
            continue

        header_bytes = raw_part[:idx]
        payload = raw_part[idx + len(sep) :]
        if payload.endswith(b"\r\n"):
            payload = payload[:-2]
        elif payload.endswith(b"\n"):
            payload = payload[:-1]

        headers = header_parser.parsebytes(header_bytes)
        disp = headers.get("Content-Disposition")
        if not disp:
            continue

        filename = headers.get_filename()
        if not filename:
            fn_m = re.search(r'filename="([^"]+)"', str(disp))
            if fn_m:
                filename = fn_m.group(1)
        if not filename:
            continue

        part_mime = headers.get_content_type() or "application/octet-stream"
        archivos.append((filename, part_mime, payload))

    return archivos


# ---------------------------------------------------------------------------
# Adjuntos locales
# ---------------------------------------------------------------------------

def _asegurar_dir_adjuntos() -> None:
    ATTACHMENTS_DIR.mkdir(parents=True, exist_ok=True)


def _buscar_adjunto_en_disco(att_id: str) -> Optional[Path]:
    if not re.fullmatch(r"[a-f0-9]{12}", att_id or ""):
        return None
    if not ATTACHMENTS_DIR.exists():
        return None
    for p in ATTACHMENTS_DIR.iterdir():
        if p.is_file() and p.name.startswith(f"{att_id}_"):
            return p
    return None


def _normalizar_lista_adjuntos(raw_list: Any) -> List[Dict[str, Any]]:
    if not isinstance(raw_list, list):
        return []
    validos: List[Dict[str, Any]] = []
    vistos = set()
    for item in raw_list:
        if not isinstance(item, dict):
            continue
        att_id = str(item.get("id") or "").strip()
        if not att_id or att_id in vistos:
            continue
        archivo = _buscar_adjunto_en_disco(att_id)
        if not archivo or not archivo.is_file():
            continue
        vistos.add(att_id)
        nombre_original = str(item.get("name") or "").strip()
        if not nombre_original:
            nombre_original = archivo.name[len(att_id) + 1 :] or archivo.name
        mime_type = str(item.get("mime_type") or "").strip() or (
            mimetypes.guess_type(nombre_original)[0] or "application/octet-stream"
        )
        size = archivo.stat().st_size
        validos.append(
            {
                "id": att_id,
                "name": nombre_original,
                "stored_name": archivo.name,
                "size": size,
                "mime_type": mime_type,
                "is_image": _es_imagen(nombre_original, mime_type),
                "url": f"/api/attachments/{att_id}",
            }
        )
    return validos


def _limpiar_adjuntos_huerfanos(ids_candidatos: Optional[List[str]] = None) -> None:
    if not ATTACHMENTS_DIR.exists():
        return
    with db_lock:
        en_uso = set()
        for msg in _messages:
            for att in msg.get("attachments") or []:
                if isinstance(att, dict) and att.get("id"):
                    en_uso.add(att["id"])

    objetivos = set(ids_candidatos) if ids_candidatos is not None else None
    for p in ATTACHMENTS_DIR.iterdir():
        if not p.is_file() or "_" not in p.name:
            continue
        att_id = p.name.split("_", 1)[0]
        if objetivos is not None and att_id not in objetivos:
            continue
        if att_id not in en_uso:
            try:
                p.unlink()
            except OSError:
                pass


# ---------------------------------------------------------------------------
# Binarios nativos macOS (contacts_sync y clipboard_file)
# ---------------------------------------------------------------------------

def _env_utf8() -> Dict[str, str]:
    env = os.environ.copy()
    env["LANG"] = "en_US.UTF-8"
    env["LC_ALL"] = "en_US.UTF-8"
    return env


def _encontrar_binario_bundle(nombre: str, env_var: str) -> Optional[Path]:
    candidatos: List[Path] = []
    env_bin = os.environ.get(env_var, "").strip()
    if env_bin:
        candidatos.append(Path(env_bin))
    candidatos.append(APP_DIR.parent.parent / "MacOS" / nombre)
    candidatos.append(Path("/Applications/WhatsApp Scheduler.app/Contents/MacOS") / nombre)
    for c in candidatos:
        try:
            if c.is_file() and os.access(str(c), os.X_OK):
                return c
        except OSError:
            continue
    return None


def sincronizar_contactos_macos(timeout: int = 30, lang: str = "en") -> Tuple[bool, Optional[str]]:
    global _last_contacts_sync_error
    binario = _encontrar_binario_bundle("contacts_sync", "CONTACTS_SYNC_BIN")
    if not binario:
        return False, None

    with contacts_sync_lock:
        try:
            res = subprocess.run(
                [str(binario), "--out", str(MACOS_CONTACTS_PATH)],
                capture_output=True,
                text=True,
                timeout=timeout,
                env=_env_utf8(),
            )
            if res.returncode == 0:
                _last_contacts_sync_error = None
                return True, None
            stderr = (res.stderr or "").strip()
            if "CONTACTS_ACCESS_DENIED" in stderr:
                msg = _msg(
                    lang,
                    "Contacts permission is disabled. Enable it in System Settings > Privacy & Security > Contacts > WhatsApp Scheduler.",
                    "Sin permiso para leer Contactos de macOS. Habilitalo en Ajustes del Sistema > Privacidad y seguridad > Contactos > WhatsApp Scheduler.",
                )
            else:
                msg = stderr or _msg(
                    lang,
                    f"Contacts sync failed (code {res.returncode}).",
                    f"Error sincronizando contactos de macOS (código {res.returncode}).",
                )
            _last_contacts_sync_error = msg
            return False, msg
        except subprocess.TimeoutExpired:
            msg = _msg(
                lang,
                "Timed out waiting for macOS Contacts permission.",
                "Tiempo agotado esperando confirmación de permiso de Contactos de macOS.",
            )
            _last_contacts_sync_error = msg
            return False, msg
        except Exception as exc:
            msg = _msg(
                lang,
                f"Could not sync Contacts: {exc}",
                f"No se pudo sincronizar Contactos: {exc}",
            )
            _last_contacts_sync_error = msg
            return False, msg


def _cargar_desde_macos_json(path: Path, default_country: str) -> Tuple[List[Dict[str, str]], Optional[str]]:
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    raw_items = data.get("contacts") if isinstance(data, dict) else []
    synced_at = data.get("synced_at") if isinstance(data, dict) else None
    contactos: List[Dict[str, str]] = []
    vistos = set()

    for item in raw_items or []:
        if not isinstance(item, dict):
            continue
        nombre = str(item.get("name") or "").strip()
        raw_tel = str(item.get("raw_phone") or "").strip()
        etiqueta = str(item.get("label") or "").strip()
        if not nombre or not raw_tel:
            continue
        normalizado = normalizar_telefono(raw_tel, default_country)
        if len(normalizado) < 6:
            continue
        clave = (nombre.lower(), normalizado)
        if clave in vistos:
            continue
        vistos.add(clave)
        raw_digits = re.sub(r"\D", "", raw_tel)
        contactos.append(
            {
                "name": nombre,
                "raw_phone": raw_tel,
                "phone": normalizado,
                "display_phone": formatear_telefono_visual(normalizado),
                "label": etiqueta,
                "_search": f"{_quitar_acentos(nombre)} {normalizado} {raw_digits}",
            }
        )

    contactos.sort(key=lambda c: (_quitar_acentos(c["name"]), c["phone"]))
    return contactos, synced_at


def _extraer_etiqueta_tel(params: str, item_labels: Dict[str, str], item_prefix: Optional[str]) -> str:
    if item_prefix and item_prefix.lower() in item_labels:
        return item_labels[item_prefix.lower()]
    p = params.upper()
    if "CELL" in p or "IPHONE" in p or "MOBILE" in p:
        return "Mobile"
    if "WORK" in p:
        return "Work"
    if "HOME" in p:
        return "Home"
    if "MAIN" in p:
        return "Main"
    return ""


def cargar_contactos(force: bool = False) -> Tuple[List[Dict[str, str]], Optional[str]]:
    global _contacts_cache, _contacts_mtime, _contacts_source, _contacts_synced_at
    cc = obtener_pais_defecto()

    if MACOS_CONTACTS_PATH.exists():
        try:
            macos_mtime = MACOS_CONTACTS_PATH.stat().st_mtime
            cache_key = ("macos", macos_mtime, cc)
            with contacts_lock:
                if not force and _contacts_mtime == cache_key and _contacts_cache:
                    return _contacts_cache, None
                contactos_macos, synced_at = _cargar_desde_macos_json(MACOS_CONTACTS_PATH, cc)
                if contactos_macos:
                    _contacts_cache = contactos_macos
                    _contacts_mtime = cache_key
                    _contacts_source = "macos"
                    _contacts_synced_at = synced_at or dt.datetime.fromtimestamp(macos_mtime).isoformat(
                        timespec="seconds"
                    )
                    return _contacts_cache, None
        except Exception:
            pass

    if not VCF_PATH.exists():
        with contacts_lock:
            _contacts_cache = []
            _contacts_mtime = None
            _contacts_source = "none"
            _contacts_synced_at = None
        return [], None

    try:
        mtime = VCF_PATH.stat().st_mtime
    except OSError as exc:
        return [], str(exc)

    cache_key = ("vcf", mtime, cc)
    with contacts_lock:
        if not force and _contacts_mtime == cache_key and _contacts_cache:
            return _contacts_cache, None

        contactos: List[Dict[str, str]] = []
        vistos = set()
        try:
            lineas_utiles: List[str] = []
            saltando_foto = False
            with open(VCF_PATH, "r", encoding="utf-8", errors="replace") as f:
                for raw_line in f:
                    line = raw_line.rstrip("\r\n")
                    if saltando_foto:
                        if line.startswith((" ", "\t")):
                            continue
                        saltando_foto = False
                    if line.upper().startswith("PHOTO"):
                        saltando_foto = True
                        continue
                    if line.startswith((" ", "\t")) and lineas_utiles:
                        lineas_utiles[-1] += line[1:]
                    else:
                        lineas_utiles.append(line)

            contenido = "\n".join(lineas_utiles)
            for tarjeta in contenido.split("BEGIN:VCARD")[1:]:
                if "END:VCARD" not in tarjeta:
                    continue
                nombre = ""
                fn_match = re.search(r"^FN[^\n:]*:(.+)$", tarjeta, re.MULTILINE | re.IGNORECASE)
                if fn_match:
                    nombre = _unescape_vcard(fn_match.group(1))
                if not nombre:
                    n_match = re.search(r"^N[^\n:]*:(.+)$", tarjeta, re.MULTILINE | re.IGNORECASE)
                    if n_match:
                        partes = [_unescape_vcard(p) for p in n_match.group(1).split(";") if p.strip()]
                        nombre = f"{partes[1]} {partes[0]}".strip() if len(partes) >= 2 else (partes[0] if partes else "")
                if not nombre:
                    org_match = re.search(r"^ORG[^\n:]*:(.+)$", tarjeta, re.MULTILINE | re.IGNORECASE)
                    if org_match:
                        nombre = _unescape_vcard(org_match.group(1).replace(";", " "))
                if not nombre:
                    continue

                item_labels: Dict[str, str] = {}
                for lbl_m in re.finditer(
                    r"^(item\d+)\.X-ABLabel[^\n:]*:(.+)$", tarjeta, re.MULTILINE | re.IGNORECASE
                ):
                    item_labels[lbl_m.group(1).lower()] = re.sub(r"_\$!<|>!\$_", "", lbl_m.group(2).strip())

                for tel_m in re.finditer(
                    r"^(?:(item\d+)\.)?TEL([^:\n]*):(.+)$", tarjeta, re.MULTILINE | re.IGNORECASE
                ):
                    raw_tel = tel_m.group(3).strip()
                    normalizado = normalizar_telefono(raw_tel, cc)
                    if len(normalizado) < 6:
                        continue
                    clave = (nombre.lower(), normalizado)
                    if clave in vistos:
                        continue
                    vistos.add(clave)
                    etiqueta = _extraer_etiqueta_tel(tel_m.group(2) or "", item_labels, tel_m.group(1))
                    raw_digits = re.sub(r"\D", "", raw_tel)
                    contactos.append(
                        {
                            "name": nombre,
                            "raw_phone": raw_tel,
                            "phone": normalizado,
                            "display_phone": formatear_telefono_visual(normalizado),
                            "label": etiqueta,
                            "_search": f"{_quitar_acentos(nombre)} {normalizado} {raw_digits}",
                        }
                    )

            contactos.sort(key=lambda c: (_quitar_acentos(c["name"]), c["phone"]))
            _contacts_cache = contactos
            _contacts_mtime = cache_key
            _contacts_source = "vcf"
            _contacts_synced_at = dt.datetime.fromtimestamp(mtime).isoformat(timespec="seconds")
            return _contacts_cache, None
        except Exception as exc:
            return [], str(exc)


# ---------------------------------------------------------------------------
# Persistencia JSON atómica
# ---------------------------------------------------------------------------

def _ahora_local() -> dt.datetime:
    return dt.datetime.now()


def _parse_iso(val: str) -> dt.datetime:
    return dt.datetime.fromisoformat(val)


def _cargar_db() -> List[Dict[str, Any]]:
    with db_lock:
        if not DB_PATH.exists():
            return []
        try:
            with open(DB_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                for item in data:
                    if isinstance(item, dict) and "attachments" not in item:
                        item["attachments"] = []
                return data
            return []
        except Exception:
            return []


def _guardar_db(items: List[Dict[str, Any]]) -> None:
    with db_lock:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        fd, tmp_path = tempfile.mkstemp(prefix=".mensajes_db_", suffix=".tmp", dir=str(DATA_DIR))
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(items, f, ensure_ascii=False, indent=2)
            os.replace(tmp_path, DB_PATH)
        finally:
            if os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except OSError:
                    pass


def _inicializar_db() -> None:
    global _messages
    with db_lock:
        _messages = _cargar_db()
        ahora = _ahora_local()
        modificado = False
        for msg in _messages:
            if msg.get("status") == "enviando":
                msg["status"] = "error"
                msg["error"] = "Server restarted while sending / El servidor se reinició durante el envío."
                msg["sent_at"] = ahora.isoformat(timespec="seconds")
                modificado = True
            elif msg.get("status") == "pendiente":
                try:
                    sched = _parse_iso(msg["scheduled_at"])
                    if sched < ahora - dt.timedelta(minutes=2):
                        msg["status"] = "vencido"
                        msg["error"] = "Scheduled time passed while the app was closed."
                        modificado = True
                except Exception:
                    pass
        if modificado:
            _guardar_db(_messages)


# ---------------------------------------------------------------------------
# Envío por WhatsApp Desktop macOS (pbcopy + clipboard_file nativo + Cmd+V + Enter)
# ---------------------------------------------------------------------------

def leer_portapapeles_macos() -> str:
    res = subprocess.run(["pbpaste"], capture_output=True, env=_env_utf8(), check=True)
    return res.stdout.decode("utf-8", errors="replace")


def copiar_archivo_portapapeles_macos(ruta_archivo: Path) -> None:
    if not ruta_archivo.is_file():
        raise FileNotFoundError(f"Attachment not found: {ruta_archivo.name}")
    ruta_abs = str(ruta_archivo.resolve())

    binario = _encontrar_binario_bundle("clipboard_file", "CLIPBOARD_FILE_BIN")
    if binario:
        subprocess.run(
            [str(binario), ruta_abs],
            check=True,
            capture_output=True,
            text=True,
            env=_env_utf8(),
        )
        return

    script = (
        'on run argv\n'
        '  set the clipboard to (POSIX file (item 1 of argv))\n'
        'end run'
    )
    subprocess.run(
        ["osascript", "-e", script, "--", ruta_abs],
        check=True,
        capture_output=True,
        text=True,
        env=_env_utf8(),
    )


def enviar_whatsapp_desktop(
    numero: str,
    mensaje: str,
    attachments: Optional[List[Dict[str, Any]]] = None,
) -> None:
    texto = (mensaje or "").replace("\r\n", "\n").replace("\r", "\n")
    lista_adjuntos = attachments or []
    numero_limpio = re.sub(r"\D", "", numero or "")
    if len(numero_limpio) < 6:
        raise ValueError("Invalid WhatsApp phone number.")
    if not texto.strip() and not lista_adjuntos:
        raise ValueError("Message cannot be empty without attachments.")

    rutas_adjuntos: List[Path] = []
    for att in lista_adjuntos:
        att_id = str(att.get("id") or "")
        stored = str(att.get("stored_name") or "")
        ruta = ATTACHMENTS_DIR / stored if stored else _buscar_adjunto_en_disco(att_id)
        if not ruta or not ruta.is_file():
            raise FileNotFoundError(f"Attachment not found on disk: {att.get('name') or att_id}")
        rutas_adjuntos.append(ruta)

    env = _env_utf8()

    with send_lock:
        if texto.strip():
            subprocess.run(["pbcopy"], input=texto.encode("utf-8"), env=env, check=True)

        subprocess.run(["osascript", "-e", 'tell application "WhatsApp" to activate'], check=True, capture_output=True, text=True)
        time.sleep(1)

        subprocess.run(["osascript", "-e", 'tell application "System Events" to key code 53'], check=True, capture_output=True, text=True)
        time.sleep(1)

        subprocess.run(["open", f"whatsapp://send?phone={numero_limpio}"], check=True, capture_output=True, text=True)
        time.sleep(5)

        if texto.strip():
            subprocess.run(["pbcopy"], input=texto.encode("utf-8"), env=env, check=True)
            subprocess.run(["osascript", "-e", 'tell application "WhatsApp" to activate'], check=True, capture_output=True, text=True)
            time.sleep(0.35)
            subprocess.run(["osascript", "-e", 'tell application "System Events" to key code 9 using command down'], check=True, capture_output=True, text=True)
            time.sleep(1.2)
            subprocess.run(["osascript", "-e", 'tell application "System Events" to key code 36'], check=True, capture_output=True, text=True)
            time.sleep(0.9 if rutas_adjuntos else 0.6)

        for ruta in rutas_adjuntos:
            copiar_archivo_portapapeles_macos(ruta)
            subprocess.run(["osascript", "-e", 'tell application "WhatsApp" to activate'], check=True, capture_output=True, text=True)
            time.sleep(0.35)
            subprocess.run(["osascript", "-e", 'tell application "System Events" to key code 9 using command down'], check=True, capture_output=True, text=True)
            size_mb = ruta.stat().st_size / (1024.0 * 1024.0)
            time.sleep(min(6.5, 2.4 + (size_mb * 0.25)))
            subprocess.run(["osascript", "-e", 'tell application "System Events" to key code 36'], check=True, capture_output=True, text=True)
            time.sleep(1.2)


# ---------------------------------------------------------------------------
# Planificador en segundo plano + auto-sync horario de Contactos
# ---------------------------------------------------------------------------

def _procesar_envio(msg_id: str) -> None:
    with db_lock:
        msg = next((m for m in _messages if m["id"] == msg_id), None)
        if not msg or msg["status"] != "enviando":
            return
        numero = msg["phone"]
        texto = msg.get("message") or ""
        adjuntos = list(msg.get("attachments") or [])

    error_txt: Optional[str] = None
    try:
        enviar_whatsapp_desktop(numero, texto, adjuntos)
    except subprocess.CalledProcessError as exc:
        stderr = (exc.stderr or "").strip() if isinstance(exc.stderr, str) else ""
        error_txt = stderr or f"macOS command error (exit code {exc.returncode})."
    except Exception as exc:
        error_txt = str(exc)

    with db_lock:
        msg = next((m for m in _messages if m["id"] == msg_id), None)
        if msg:
            msg["sent_at"] = _ahora_local().isoformat(timespec="seconds")
            if error_txt:
                msg["status"] = "error"
                msg["error"] = error_txt
            else:
                msg["status"] = "enviado"
                msg["error"] = None
            _guardar_db(_messages)


def _scheduler_loop() -> None:
    while True:
        a_enviar: List[str] = []
        ahora = _ahora_local()
        with db_lock:
            pendientes = [m for m in _messages if m.get("status") == "pendiente"]
            pendientes.sort(key=lambda m: m.get("scheduled_at", ""))
            for msg in pendientes:
                try:
                    sched = _parse_iso(msg["scheduled_at"])
                except Exception:
                    continue
                if sched <= ahora:
                    msg["status"] = "enviando"
                    msg["error"] = None
                    a_enviar.append(msg["id"])
            if a_enviar:
                _guardar_db(_messages)

        for msg_id in a_enviar:
            _procesar_envio(msg_id)

        scheduler_wakeup.wait(timeout=1.0)
        scheduler_wakeup.clear()


def _contacts_sync_loop() -> None:
    time.sleep(15)
    while True:
        try:
            ok, _ = sincronizar_contactos_macos(timeout=25)
            if ok:
                cargar_contactos(force=True)
        except Exception:
            pass
        time.sleep(max(300, CONTACTS_SYNC_INTERVAL))


def asegurar_scheduler() -> None:
    global _scheduler_started
    if not _scheduler_started:
        _cargar_settings()
        _asegurar_dir_adjuntos()
        _inicializar_db()
        threading.Thread(target=_scheduler_loop, name="whatsapp-scheduler", daemon=True).start()
        threading.Thread(target=_contacts_sync_loop, name="contacts-auto-sync", daemon=True).start()
        _scheduler_started = True


# ---------------------------------------------------------------------------
# Validación de mensajes
# ---------------------------------------------------------------------------

def _validar_payload_mensaje(data: Dict[str, Any], lang: str = "en") -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
    raw_phone = str(data.get("phone") or "").strip()
    phone = normalizar_telefono(raw_phone)
    if len(phone) < 6:
        return None, _msg(
            lang,
            "Please enter a valid phone number (at least 6 digits).",
            "Ingresá un número de teléfono válido (al menos 6 dígitos).",
        )

    recipient_name = str(data.get("recipient_name") or "").strip() or formatear_telefono_visual(phone)

    raw_message = data.get("message")
    if raw_message is None:
        raw_message = ""
    if not isinstance(raw_message, str):
        return None, _msg(lang, "Invalid message format.", "El formato del mensaje no es válido.")
    message = raw_message.replace("\r\n", "\n").replace("\r", "\n")

    attachments = _normalizar_lista_adjuntos(data.get("attachments") or [])
    if not message.strip() and not attachments:
        return None, _msg(
            lang,
            "Write a message or attach at least one file or image.",
            "Escribí un mensaje o adjuntá al menos un archivo o imagen.",
        )

    send_now = bool(data.get("send_now", False))
    ahora = _ahora_local()

    if send_now:
        scheduled_dt = ahora
    else:
        date_str = str(data.get("date") or "").strip()
        try:
            hour = int(data.get("hour"))
            minute = int(data.get("minute"))
        except (TypeError, ValueError):
            return None, _msg(lang, "Select a valid hour and minute.", "Seleccioná una hora y minuto válidos.")

        if not (0 <= hour <= 23 and 0 <= minute <= 59):
            return None, _msg(
                lang,
                "Hour must be 00–23 and minute 00–59.",
                "La hora debe estar entre 00-23 y los minutos entre 00-59.",
            )

        try:
            fecha = dt.date.fromisoformat(date_str)
        except ValueError:
            return None, _msg(lang, "Select a valid date.", "Seleccioná una fecha válida.")

        scheduled_dt = dt.datetime(fecha.year, fecha.month, fecha.day, hour, minute, 0)
        if scheduled_dt < ahora.replace(second=0, microsecond=0):
            return None, _msg(
                lang,
                "The selected date and time are in the past. Choose a future time or use 'Send now'.",
                "La fecha y hora elegidas ya pasaron. Elegí un horario futuro o usá 'Enviar ahora'.",
            )

    return {
        "recipient_name": recipient_name,
        "phone": phone,
        "display_phone": formatear_telefono_visual(phone),
        "message": message,
        "attachments": attachments,
        "scheduled_at": scheduled_dt.isoformat(timespec="seconds"),
        "send_now": send_now,
    }, None


# ---------------------------------------------------------------------------
# Servidor HTTP (100% stdlib ThreadingHTTPServer)
# ---------------------------------------------------------------------------

class WhatsAppHTTPHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def address_string(self) -> str:
        return self.client_address[0]

    def log_message(self, format: str, *args: Any) -> None:
        ts = _ahora_local().strftime("%Y-%m-%d %H:%M:%S")
        sys.stderr.write(f"[{ts}] {self.address_string()} - {format % args}\n")

    def _lang(self) -> str:
        hdr = (self.headers.get("X-App-Lang") or self.headers.get("Accept-Language") or "").lower()
        return "es" if hdr.startswith("es") else "en"

    def _send_bytes(self, body: bytes, content_type: str, status: int = 200) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(body)
        self.close_connection = True

    def _send_json(self, obj: Any, status: int = 200) -> None:
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self._send_bytes(raw, "application/json; charset=utf-8", status=status)

    def _read_body(self) -> Optional[bytes]:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json({"ok": False, "error": "Invalid Content-Length."}, 400)
            return None
        if length < 0 or length > MAX_UPLOAD_BYTES:
            self._send_json({"ok": False, "error": "Upload exceeds 256 MB limit."}, 413)
            return None
        return self.rfile.read(length) if length > 0 else b""

    def _read_json(self) -> Dict[str, Any]:
        raw = self._read_body()
        if not raw:
            return {}
        try:
            parsed = json.loads(raw.decode("utf-8"))
            return parsed if isinstance(parsed, dict) else {}
        except Exception:
            return {}

    def _serve_file(self, directory: Path, rel_name: str) -> None:
        try:
            target = (directory / rel_name).resolve()
            dir_resolved = directory.resolve()
            if not str(target).startswith(str(dir_resolved) + os.sep) or not target.is_file():
                self._send_json({"ok": False, "error": "File not found."}, 404)
                return
            mime = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
            if mime.startswith("text/") or mime in ("application/javascript", "application/json"):
                mime += "; charset=utf-8"
            self._send_bytes(target.read_bytes(), mime, 200)
        except Exception:
            self._send_json({"ok": False, "error": "Error reading file."}, 500)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/" or path == "/index.html":
            self._serve_file(TEMPLATES_DIR, "index.html")
            return

        if path.startswith("/static/"):
            rel = urllib.parse.unquote(path[len("/static/") :])
            self._serve_file(STATIC_DIR, rel)
            return

        if path == "/favicon.ico":
            self._send_bytes(b"", "image/x-icon", HTTPStatus.NO_CONTENT)
            return

        if path == "/api/settings":
            self._send_json({"ok": True, "default_country": obtener_pais_defecto()})
            return

        if path == "/api/contacts":
            q = (qs.get("q", [""])[0] or "").strip()
            try:
                limit = min(int(qs.get("limit", ["60"])[0]), 200)
            except ValueError:
                limit = 60

            contactos, error = cargar_contactos()
            if error:
                self._send_json({"ok": False, "error": error, "contacts": [], "total": 0}, 200)
                return

            if not q:
                resultados = contactos[:limit]
            else:
                q_norm = _quitar_acentos(q)
                q_digits = re.sub(r"\D", "", q)
                tokens = [tok for tok in q_norm.split() if tok]
                resultados = []
                for c in contactos:
                    if all(tok in c["_search"] for tok in tokens) or (q_digits and q_digits in c["phone"]):
                        resultados.append(c)
                        if len(resultados) >= limit:
                            break

            salida = [
                {
                    "name": c["name"],
                    "phone": c["phone"],
                    "raw_phone": c["raw_phone"],
                    "display_phone": c["display_phone"],
                    "label": c["label"],
                }
                for c in resultados
            ]
            self._send_json(
                {
                    "ok": True,
                    "contacts": salida,
                    "total": len(contactos),
                    "source": _contacts_source,
                    "synced_at": _contacts_synced_at,
                    "sync_interval_minutes": CONTACTS_SYNC_INTERVAL // 60,
                    "sync_warning": _last_contacts_sync_error,
                    "default_country": obtener_pais_defecto(),
                }
            )
            return

        if path == "/api/clipboard":
            try:
                self._send_json({"ok": True, "text": leer_portapapeles_macos()})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, 500)
            return

        if path.startswith("/api/attachments/"):
            att_id = path[len("/api/attachments/") :].strip("/")
            archivo = _buscar_adjunto_en_disco(att_id)
            if not archivo:
                self._send_json({"ok": False, "error": "Attachment not found."}, 404)
                return
            self._serve_file(ATTACHMENTS_DIR, archivo.name)
            return

        if path == "/api/messages":
            with db_lock:
                snapshot = list(_messages)
            pendientes = [m for m in snapshot if m["status"] in ("pendiente", "enviando")]
            pendientes.sort(key=lambda m: (0 if m["status"] == "enviando" else 1, m["scheduled_at"]))
            historial = [m for m in snapshot if m["status"] in ("enviado", "cancelado", "error", "vencido")]
            historial.sort(
                key=lambda m: m.get("sent_at") or m.get("updated_at") or m.get("created_at") or "",
                reverse=True,
            )
            self._send_json(
                {
                    "ok": True,
                    "server_time": _ahora_local().isoformat(timespec="seconds"),
                    "pending": pendientes,
                    "history": historial[:100],
                }
            )
            return

        self._send_json({"ok": False, "error": "Not found."}, 404)

    def do_POST(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        lang = self._lang()

        if path == "/api/settings":
            body = self._read_json()
            updated = actualizar_pais_defecto(str(body.get("default_country", "")))
            cargar_contactos(force=True)
            self._send_json({"ok": True, **updated})
            return

        if path == "/api/contacts/reload":
            sync_ok, sync_err = sincronizar_contactos_macos(timeout=30, lang=lang)
            contactos, error = cargar_contactos(force=True)
            if error:
                self._send_json({"ok": False, "error": error, "total": 0}, 400)
                return
            self._send_json(
                {
                    "ok": True,
                    "total": len(contactos),
                    "source": _contacts_source,
                    "synced_at": _contacts_synced_at,
                    "synced_from_macos": sync_ok,
                    "sync_warning": sync_err,
                }
            )
            return

        if path == "/api/normalize-phone":
            body = self._read_json()
            raw = str(body.get("phone") or "")
            norm = normalizar_telefono(raw)
            self._send_json(
                {
                    "ok": True,
                    "raw": raw,
                    "phone": norm,
                    "display_phone": formatear_telefono_visual(norm),
                    "valid": len(norm) >= 6,
                }
            )
            return

        if path == "/api/attachments":
            _asegurar_dir_adjuntos()
            body = self._read_body()
            if body is None:
                return
            ctype = self.headers.get("Content-Type", "")
            archivos = parse_multipart_files(ctype, body)
            if not archivos:
                self._send_json(
                    {"ok": False, "error": _msg(lang, "No valid files received.", "No se recibieron archivos válidos.")},
                    400,
                )
                return

            subidos: List[Dict[str, Any]] = []
            for raw_name, part_mime, data_bytes in archivos:
                nombre_limpio = _limpiar_nombre_archivo(raw_name)
                att_id = uuid.uuid4().hex[:12]
                stored_name = f"{att_id}_{nombre_limpio}"
                destino = ATTACHMENTS_DIR / stored_name
                destino.write_bytes(data_bytes)
                mime_type = (
                    part_mime
                    if part_mime and part_mime != "application/octet-stream"
                    else (mimetypes.guess_type(nombre_limpio)[0] or "application/octet-stream")
                )
                subidos.append(
                    {
                        "id": att_id,
                        "name": nombre_limpio,
                        "stored_name": stored_name,
                        "size": len(data_bytes),
                        "mime_type": mime_type,
                        "is_image": _es_imagen(nombre_limpio, mime_type),
                        "url": f"/api/attachments/{att_id}",
                    }
                )

            self._send_json({"ok": True, "attachments": subidos}, 201)
            return

        if path == "/api/messages":
            data = self._read_json()
            parsed, error = _validar_payload_mensaje(data, lang)
            if error or parsed is None:
                self._send_json({"ok": False, "error": error}, 400)
                return

            ahora_iso = _ahora_local().isoformat(timespec="seconds")
            item = {
                "id": uuid.uuid4().hex[:12],
                "recipient_name": parsed["recipient_name"],
                "phone": parsed["phone"],
                "display_phone": parsed["display_phone"],
                "message": parsed["message"],
                "attachments": parsed["attachments"],
                "scheduled_at": parsed["scheduled_at"],
                "send_now": parsed["send_now"],
                "status": "pendiente",
                "error": None,
                "created_at": ahora_iso,
                "updated_at": ahora_iso,
                "sent_at": None,
            }
            with db_lock:
                _messages.append(item)
                _guardar_db(_messages)
            scheduler_wakeup.set()
            self._send_json({"ok": True, "message": item}, 201)
            return

        m_cancel = re.fullmatch(r"/api/messages/([a-f0-9]+)/cancel", path)
        if m_cancel:
            msg_id = m_cancel.group(1)
            with db_lock:
                msg = next((m for m in _messages if m["id"] == msg_id), None)
                if not msg:
                    self._send_json({"ok": False, "error": _msg(lang, "Message not found.", "Mensaje no encontrado.")}, 404)
                    return
                if msg["status"] != "pendiente":
                    self._send_json(
                        {"ok": False, "error": _msg(lang, "Only pending messages can be cancelled.", "Solo se pueden cancelar mensajes pendientes.")},
                        409,
                    )
                    return
                ahora_iso = _ahora_local().isoformat(timespec="seconds")
                msg["status"] = "cancelado"
                msg["updated_at"] = ahora_iso
                msg["sent_at"] = ahora_iso
                _guardar_db(_messages)
                actualizado = dict(msg)
            self._send_json({"ok": True, "message": actualizado})
            return

        if path == "/api/history/clear":
            removed_ids: List[str] = []
            with db_lock:
                for m in _messages:
                    if m["status"] not in ("pendiente", "enviando"):
                        for a in m.get("attachments") or []:
                            if isinstance(a, dict) and a.get("id"):
                                removed_ids.append(a["id"])
                _messages[:] = [m for m in _messages if m["status"] in ("pendiente", "enviando")]
                _guardar_db(_messages)
            if removed_ids:
                _limpiar_adjuntos_huerfanos(removed_ids)
            self._send_json({"ok": True})
            return

        self._send_json({"ok": False, "error": "Not found."}, 404)

    def do_PUT(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        lang = self._lang()
        m_upd = re.fullmatch(r"/api/messages/([a-f0-9]+)", path)
        if not m_upd:
            self._send_json({"ok": False, "error": "Not found."}, 404)
            return

        msg_id = m_upd.group(1)
        data = self._read_json()
        parsed, error = _validar_payload_mensaje(data, lang)
        if error or parsed is None:
            self._send_json({"ok": False, "error": error}, 400)
            return

        removed_ids: List[str] = []
        with db_lock:
            msg = next((m for m in _messages if m["id"] == msg_id), None)
            if not msg:
                self._send_json({"ok": False, "error": _msg(lang, "Message not found.", "Mensaje no encontrado.")}, 404)
                return
            if msg["status"] not in ("pendiente", "vencido", "error"):
                self._send_json(
                    {"ok": False, "error": _msg(lang, "Only pending or failed messages can be edited.", "Solo se pueden editar mensajes pendientes o con error.")},
                    409,
                )
                return
            old_ids = {a["id"] for a in (msg.get("attachments") or []) if isinstance(a, dict) and a.get("id")}
            new_ids = {a["id"] for a in parsed["attachments"]}
            removed_ids = list(old_ids - new_ids)

            msg["recipient_name"] = parsed["recipient_name"]
            msg["phone"] = parsed["phone"]
            msg["display_phone"] = parsed["display_phone"]
            msg["message"] = parsed["message"]
            msg["attachments"] = parsed["attachments"]
            msg["scheduled_at"] = parsed["scheduled_at"]
            msg["send_now"] = parsed["send_now"]
            msg["status"] = "pendiente"
            msg["error"] = None
            msg["updated_at"] = _ahora_local().isoformat(timespec="seconds")
            _guardar_db(_messages)
            actualizado = dict(msg)

        if removed_ids:
            _limpiar_adjuntos_huerfanos(removed_ids)
        scheduler_wakeup.set()
        self._send_json({"ok": True, "message": actualizado})

    def do_DELETE(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        lang = self._lang()

        m_att = re.fullmatch(r"/api/attachments/([a-f0-9]{12})", path)
        if m_att:
            _limpiar_adjuntos_huerfanos([m_att.group(1)])
            self._send_json({"ok": True})
            return

        m_del = re.fullmatch(r"/api/messages/([a-f0-9]+)", path)
        if m_del:
            msg_id = m_del.group(1)
            removed_ids: List[str] = []
            with db_lock:
                idx = next((i for i, m in enumerate(_messages) if m["id"] == msg_id), None)
                if idx is None:
                    self._send_json({"ok": False, "error": _msg(lang, "Record not found.", "Registro no encontrado.")}, 404)
                    return
                if _messages[idx]["status"] == "enviando":
                    self._send_json(
                        {"ok": False, "error": _msg(lang, "Cannot delete a message currently sending.", "No se puede eliminar un mensaje en curso.")},
                        409,
                    )
                    return
                removed_ids = [
                    a["id"] for a in (_messages[idx].get("attachments") or []) if isinstance(a, dict) and a.get("id")
                ]
                _messages.pop(idx)
                _guardar_db(_messages)
            if removed_ids:
                _limpiar_adjuntos_huerfanos(removed_ids)
            self._send_json({"ok": True})
            return

        self._send_json({"ok": False, "error": "Not found."}, 404)


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    def server_bind(self) -> None:
        TCPServer.server_bind(self)
        host, port = self.server_address[:2]
        self.server_name = str(host)
        self.server_port = int(port)


def main() -> None:
    asegurar_scheduler()
    cargar_contactos()

    host = os.environ.get("HOST", "127.0.0.1")
    port = DEFAULT_PORT
    url = f"http://{host}:{port}"

    server = ReusableThreadingHTTPServer((host, port), WhatsAppHTTPHandler)

    if "--no-browser" not in sys.argv and os.environ.get("NO_BROWSER") != "1":
        threading.Timer(0.9, lambda: webbrowser.open(url)).start()

    print(f"WhatsApp Scheduler active at {url}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
