#!/bin/bash
# Build Universal (Apple Silicon + Intel) WhatsApp Scheduler.app and DMG installer.
# Requires only macOS Xcode Command Line Tools (clang, codesign, hdiutil).

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DIST_DIR="${ROOT_DIR}/dist"
APP_NAME="WhatsApp Scheduler.app"
APP_PATH="${DIST_DIR}/${APP_NAME}"
DMG_STAGE="${DIST_DIR}/dmg_stage"
DMG_OUT="${DIST_DIR}/WhatsApp-Scheduler-macOS.dmg"

echo "Cleaning dist/..."
rm -rf "${DIST_DIR}"
mkdir -p \
  "${APP_PATH}/Contents/MacOS" \
  "${APP_PATH}/Contents/Resources/app/static" \
  "${APP_PATH}/Contents/Resources/app/templates"

echo "Compiling Universal (arm64 + x86_64) native helpers..."
clang -O2 -arch arm64 -arch x86_64 -Wall -Wextra \
  "${ROOT_DIR}/native/launcher.c" \
  -o "${APP_PATH}/Contents/MacOS/launcher"

clang -O2 -fobjc-arc -arch arm64 -arch x86_64 -Wall -Wextra \
  "${ROOT_DIR}/native/contacts_sync.m" \
  -framework Foundation -framework Contacts \
  -o "${APP_PATH}/Contents/MacOS/contacts_sync"

clang -O2 -fobjc-arc -arch arm64 -arch x86_64 -Wall -Wextra \
  "${ROOT_DIR}/native/clipboard_file.m" \
  -framework Foundation -framework AppKit \
  -o "${APP_PATH}/Contents/MacOS/clipboard_file"

echo "Bundling app resources..."
cp "${ROOT_DIR}/native/Info.plist" "${APP_PATH}/Contents/Info.plist"
cp "${ROOT_DIR}/native/AppIcon.icns" "${APP_PATH}/Contents/Resources/AppIcon.icns"
cp "${ROOT_DIR}/native/launch.sh" "${APP_PATH}/Contents/Resources/launch.sh"
cp "${ROOT_DIR}/app/whatsapp_server.py" "${APP_PATH}/Contents/Resources/app/whatsapp_server.py"
cp "${ROOT_DIR}/app/templates/index.html" "${APP_PATH}/Contents/Resources/app/templates/index.html"
cp "${ROOT_DIR}/app/static/style.css" "${APP_PATH}/Contents/Resources/app/static/style.css"
cp "${ROOT_DIR}/app/static/app.js" "${APP_PATH}/Contents/Resources/app/static/app.js"

chmod +x \
  "${APP_PATH}/Contents/MacOS/launcher" \
  "${APP_PATH}/Contents/MacOS/contacts_sync" \
  "${APP_PATH}/Contents/MacOS/clipboard_file" \
  "${APP_PATH}/Contents/Resources/launch.sh" \
  "${APP_PATH}/Contents/Resources/app/whatsapp_server.py"

plutil -lint "${APP_PATH}/Contents/Info.plist"
bash -n "${APP_PATH}/Contents/Resources/launch.sh"

echo "Signing app bundle (ad-hoc)..."
codesign --force --deep --sign - "${APP_PATH}"
codesign --verify --deep --strict "${APP_PATH}"

if [[ "${1:-}" == "--app-only" ]]; then
  echo "Done (app only): ${APP_PATH}"
  exit 0
fi

echo "Building DMG installer..."
mkdir -p "${DMG_STAGE}"
ditto "${APP_PATH}" "${DMG_STAGE}/${APP_NAME}"
ln -s /Applications "${DMG_STAGE}/Applications"

cat > "${DMG_STAGE}/README - Install (EN & ES).txt" <<'TXT'
==========================================================
  WHATSAPP SCHEDULER FOR macOS — INSTALL GUIDE (EN / ES)
==========================================================

ENGLISH
-------
1. Drag "WhatsApp Scheduler.app" into "Applications".
2. Make sure WhatsApp Desktop is installed and signed in, and Python 3 is installed.
3. First launch (unnotarized open-source app):
   - If macOS says "unidentified developer", go to:
     System Settings > Privacy & Security > Open Anyway.
   - If macOS says the app "is damaged" after downloading, run once in Terminal:
     xattr -cr "/Applications/WhatsApp Scheduler.app"
4. Allow Contacts, Automation (WhatsApp & System Events), and Accessibility once.
5. Switch language anytime with the EN | ES toggle in the top bar.

ESPAÑOL
-------
1. Arrastrá "WhatsApp Scheduler.app" adentro de "Applications" (Aplicaciones).
2. Verificá tener WhatsApp Desktop con sesión iniciada y Python 3 instalado.
3. Primera apertura (app open-source sin notarización paga de Apple):
   - Si macOS avisa "desarrollador no identificado", andá a:
     Ajustes del Sistema > Privacidad y seguridad > Abrir igualmente.
   - Si macOS dice que la app "está dañada" al bajarla de internet, ejecutá una vez en Terminal:
     xattr -cr "/Applications/WhatsApp Scheduler.app"
4. Aceptá una sola vez los permisos de Contactos, Automatización y Accesibilidad.
5. Cambiá el idioma en cualquier momento con el botón EN | ES arriba a la derecha.
TXT

hdiutil create -volname "WhatsApp Scheduler" -srcfolder "${DMG_STAGE}" -ov -format UDZO "${DMG_OUT}"
rm -rf "${DMG_STAGE}"

echo "Built successfully:"
ls -lh "${DMG_OUT}"
