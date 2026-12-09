# WhatsApp Scheduler for macOS

A lightweight, local, privacy-first **WhatsApp Desktop message scheduler for macOS** (Apple Silicon & Intel) with a clean standalone web interface, **English / Spanish (`EN | ES`)** support, automatic **macOS Contacts** sync, rich UTF-8 message editing, and **multi-file / image attachments**.

> Zero external Python packages required (100% Python 3 standard library + tiny native macOS helpers). All contacts, scheduled messages, and attachments stay 100% local on your Mac.

---

## Features / Características

- **Native macOS `.app` (Universal `arm64` + `x86_64`):** double-click to start the background scheduler and open a clean borderless app window (`Google Chrome --app` if installed, or your default browser).
- **Bilingual UI (`EN | ES`):** auto-detects your browser/macOS language and lets you switch anytime from the top bar.
- **Automatic macOS Contacts Sync:** reads your macOS Contacts (`Contacts.framework` / `CNContactStore`) silently every hour and on manual refresh, with optional `Contactos.vcf` fallback and manual phone number entry.
- **Configurable Default Country Code:** pick your default country code (`+1`, `+54`, `+34`, `+52`, `+44`, etc.) for local numbers without `+`, while keeping explicit international `+...` numbers intact.
- **Full UTF-8 Rich Editor + Live Preview:** unlimited multi-paragraph text, real `Enter` line breaks, full UTF-8 emoji picker, WhatsApp formatting (`*bold*`, `_italic_`, `~strikethrough~`, `` ```code``` ``), Apple Notes paste support (`pbpaste`), and a live WhatsApp bubble preview.
- **Multiple File & Image Attachments:** drag & drop, click `+ Attach`, or paste screenshots (`Cmd + V`) to attach multiple images, PDFs, Office docs, or videos. Files are pasted natively via macOS `NSPasteboard`.
- **Real-Time Queue & History:** schedule different messages to different people (even at the same minute — sent sequentially so chats never collide), with live countdowns, edit modal, cancel, reuse, and local persistence.

---

## Installation (DMG) / Instalación

1. Download **`WhatsApp-Scheduler-macOS.dmg`** from the **Releases** page (or build it yourself below).
2. Open the `.dmg` and drag **`WhatsApp Scheduler.app`** into **Applications**.
3. Make sure **WhatsApp Desktop** is installed & signed in, and **Python 3** is available (`xcode-select --install` or [python.org](https://www.python.org/downloads/macos/)).
4. **First launch (unnotarized open-source build):**
   - If macOS warns about an unidentified developer: open **System Settings → Privacy & Security → Open Anyway**.
   - If macOS says the app *"is damaged"* after downloading from the web, clear the quarantine flag once in Terminal:
     ```bash
     xattr -cr "/Applications/WhatsApp Scheduler.app"
     ```
5. Grant **Contacts**, **Automation** (`WhatsApp` & `System Events`), and **Accessibility** permissions when prompted once.

> **Important:** Your Mac must stay **awake and unlocked** at the scheduled time so macOS `System Events` can paste (`Cmd + V`) and send (`Enter`) in WhatsApp Desktop.

---

## Build From Source / Compilar desde el código fuente

Requires only macOS Xcode Command Line Tools (`xcode-select --install`):

```bash
chmod +x build_dmg.sh
./build_dmg.sh
```

Outputs:
- `dist/WhatsApp Scheduler.app` — signed Universal (`arm64` + `x86_64`) macOS app bundle
- `dist/WhatsApp-Scheduler-macOS.dmg` — ready-to-share macOS disk image installer

### Run Directly Without Building a DMG

```bash
python3 app/whatsapp_server.py
```

Opens at `http://127.0.0.1:5050`. Local user data is stored in `~/Library/Application Support/WhatsAppScheduler/`.

---

## How It Works

1. The local Python 3 server (`app/whatsapp_server.py`) runs a lightweight queue scheduler and serves the UI on `127.0.0.1:5050`.
2. When a scheduled message is due:
   - Activates **WhatsApp Desktop** and opens `whatsapp://send?phone=<digits>`.
   - Copies the full UTF-8 message via `pbcopy` and pastes with `Cmd + V` (`key code 9`, layout/IME-safe) + `Enter` (`key code 36`).
   - For each attached file/image, copies the file URL to macOS `NSPasteboard` via the native `clipboard_file` helper, pastes with `Cmd + V`, waits for the preview to load, and presses `Enter`.

---

## License

[MIT](LICENSE)
