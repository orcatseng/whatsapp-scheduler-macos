#!/bin/bash
# Self-contained launcher for WhatsApp Scheduler (macOS Universal: Apple Silicon & Intel)
set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="${SCRIPT_DIR}/app"
MACOS_DIR="${SCRIPT_DIR}/../MacOS"
DATA_DIR="${HOME}/Library/Application Support/WhatsAppScheduler"
CONTACTS_SYNC_BIN="${MACOS_DIR}/contacts_sync"
CLIPBOARD_FILE_BIN="${MACOS_DIR}/clipboard_file"
PORT="${PORT:-5050}"
URL="http://127.0.0.1:${PORT}"

mkdir -p "${DATA_DIR}"
LOG_FILE="${DATA_DIR}/whatsapp_server.log"

export PATH="/opt/homebrew/bin:/usr/local/bin:/Library/Frameworks/Python.framework/Versions/Current/bin:/usr/bin:/bin:/usr/sbin:/sbin:${PATH:-}"
export LANG="en_US.UTF-8"
export LC_ALL="en_US.UTF-8"
export PYTHONUTF8="1"

# Detect macOS system language (es vs en) for native launcher alerts
SYS_LANG="$(/usr/bin/defaults read -g AppleLanguages 2>/dev/null | /usr/bin/head -n 3 | /usr/bin/tr '\n' ' ')"
IS_ES=0
if echo "${SYS_LANG}" | /usr/bin/grep -qi '"es'; then
  IS_ES=1
fi

find_python3() {
  for cand in \
    "/opt/homebrew/bin/python3" \
    "/usr/local/bin/python3" \
    "/Library/Frameworks/Python.framework/Versions/Current/bin/python3" \
    "/Library/Developer/CommandLineTools/usr/bin/python3" \
    "/Applications/Xcode.app/Contents/Developer/usr/bin/python3"; do
    if [ -x "${cand}" ]; then
      echo "${cand}"
      return 0
    fi
  done
  if /usr/bin/xcode-select -p >/dev/null 2>&1 && [ -x "/usr/bin/python3" ]; then
    echo "/usr/bin/python3"
    return 0
  fi
  return 1
}

PYTHON_BIN="$(find_python3 || true)"
if [ -z "${PYTHON_BIN}" ]; then
  if [ "${IS_ES}" -eq 1 ]; then
    /usr/bin/osascript -e 'display alert "WhatsApp Scheduler" message "Para usar esta aplicación necesitás Python 3 instalado en esta Mac.\n\nPodés instalarlo en 1 minuto desde python.org o abriendo Terminal y escribiendo:\nxcode-select --install" as informational' >/dev/null 2>&1 || true
  else
    /usr/bin/osascript -e 'display alert "WhatsApp Scheduler" message "Python 3 is required to run this app on macOS.\n\nInstall it in 1 minute from python.org or run in Terminal:\nxcode-select --install" as informational' >/dev/null 2>&1 || true
  fi
  exit 1
fi

is_server_running() {
  /usr/bin/curl -sf --max-time 0.4 "${URL}/api/messages" >/dev/null 2>&1
}

# 1. Start local server in background if not already running
if ! is_server_running; then
  cd "${DATA_DIR}" || exit 1
  NO_BROWSER=1 \
  PORT="${PORT}" \
  WHATSAPP_DATA_DIR="${DATA_DIR}" \
  CONTACTS_SYNC_BIN="${CONTACTS_SYNC_BIN}" \
  CLIPBOARD_FILE_BIN="${CLIPBOARD_FILE_BIN}" \
  /usr/bin/nohup "${PYTHON_BIN}" "${APP_DIR}/whatsapp_server.py" --no-browser </dev/null >>"${LOG_FILE}" 2>&1 &
  disown 2>/dev/null || true
fi

# 2. Sync macOS Contacts in background (prompts once on first launch)
if [ -x "${CONTACTS_SYNC_BIN}" ]; then
  /usr/bin/nohup "${CONTACTS_SYNC_BIN}" --out "${DATA_DIR}/contactos_macos.json" </dev/null >/dev/null 2>&1 &
  disown 2>/dev/null || true
fi

# 3. Wait >= 0.5s and verify server is ready
/bin/sleep 0.5
READY=0
for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24; do
  if is_server_running; then
    READY=1
    break
  fi
  /bin/sleep 0.25
done

if [ "${READY}" -ne 1 ]; then
  ERR_LINE="$(/usr/bin/tail -n 3 "${LOG_FILE}" 2>/dev/null | /usr/bin/tr '\n' ' ' | /usr/bin/sed 's/"/\\"/g')"
  if [ "${IS_ES}" -eq 1 ]; then
    /usr/bin/osascript -e "display alert \"WhatsApp Scheduler\" message \"No se pudo iniciar el servidor local en ${URL}. Detalle: ${ERR_LINE}\" as critical" >/dev/null 2>&1 || true
  else
    /usr/bin/osascript -e "display alert \"WhatsApp Scheduler\" message \"Could not start local server at ${URL}. Detail: ${ERR_LINE}\" as critical" >/dev/null 2>&1 || true
  fi
  exit 1
fi

# 4. Open standalone app window (Chrome --app if installed, otherwise default browser)
if [ -d "/Applications/Google Chrome.app" ] || [ -d "${HOME}/Applications/Google Chrome.app" ]; then
  /usr/bin/open -na "Google Chrome" --args --app="${URL}"
else
  /usr/bin/open "${URL}"
fi

exit 0
