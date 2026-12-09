(() => {
  "use strict";

  // -------------------------------------------------------------------------
  // Bilingual dictionary (English / Spanish)
  // -------------------------------------------------------------------------
  const I18N = {
    en: {
      appTitle: "WhatsApp Scheduler",
      appSubtitle: "WhatsApp Desktop macOS · UTF-8 Clipboard",
      syncContactsNow: "Sync contacts now",
      countryCodeTitle: "Default country code for local numbers without '+'",
      stepRecipient: "1. Recipient",
      recipientHint: "Search macOS Contacts or type any phone number",
      contactSearchPlaceholder: "Type a name or phone number (e.g. Alex or +1 415...)",
      changeBtn: "Change",
      manualNameLabel: "Optional label for the queue:",
      manualNamePlaceholder: "e.g. New client, Vendor...",
      stepSchedule: "2. Schedule",
      scheduleHint: "Pick exact date, hour, and minute",
      dateLabel: "Date",
      hourLabel: "Hour (00–23)",
      minuteLabel: "Minute (00–59)",
      hourSuffix: "h",
      minSuffix: "min",
      preset5m: "+5 min",
      preset15m: "+15 min",
      preset30m: "+30 min",
      preset1h: "+1 hr",
      presetToday20: "Today 20:00",
      presetTomorrow9: "Tomorrow 09:00",
      stepMessage: "3. Message & attachments",
      messageHint: "Long text, emojis, *bold* / _italic_, and multiple files or images",
      dropTitle: "Drop your files or images here",
      dropSub: "You can attach multiple files at once",
      attachBtn: "Attach",
      attachTitle: "Attach one or more files or images",
      boldTitle: "Bold (*text*)",
      italicTitle: "Italic (_text_)",
      strikeTitle: "Strikethrough (~text~)",
      monoTitle: "Monospace (```text```)",
      emojisBtn: "Emojis",
      emojiTitle: "Insert emoji",
      pasteBtn: "Paste",
      pasteTitle: "Paste text from macOS clipboard preserving emojis and line breaks",
      clearBtn: "Clear",
      clearTitle: "Clear message editor",
      messagePlaceholder:
        "Write or paste from Apple Notes...\n\nPress Enter for real line breaks, use *bold*, _italic_, links and emojis 😊\nDrag & drop files/images or paste screenshots with Cmd + V.",
      dropTriggerText: "Drag images or files here, or click to attach multiple",
      removeAllBtn: "Remove all",
      addMoreBtn: "+ Add more",
      editorFooterPill: "UTF-8 · Multiple attachments",
      scheduleBtn: "Schedule message",
      sendNowBtn: "Send now",
      previewTitle: "WhatsApp preview",
      previewPlaceholder:
        "Your message will appear here just as in WhatsApp, with line breaks, *bold*, _italic_, emojis and attachments.",
      previewNoRecipient: "Recipient",
      previewNoPhone: "Select a contact or type a phone number",
      pendingTab: "Pending",
      historyTab: "Recent history",
      clearHistoryBtn: "Clear history",
      editModalTitle: "Edit scheduled message",
      editRecipientLabel: "Recipient",
      editRecipientPlaceholder: "Contact name",
      editPhoneLabel: "Phone (WhatsApp)",
      editMessageLabel: "Message",
      editAttachBtn: "+ Attach",
      editPasteBtn: "Paste clipboard",
      editDropHint: "You can drag files here",
      editNoAttachments: 'No attachments yet. Click "+ Attach" or drag files here.',
      cancelBtn: "Cancel",
      saveChangesBtn: "Save changes",
      today: "Today",
      tomorrow: "Tomorrow",
      sendingNowCountdown: "Sending...",
      inPrefix: "in",
      runningWhatsApp: "Running in WhatsApp...",
      openingWhatsApp: "Opening WhatsApp Desktop...",
      scheduledPrefix: "Scheduled:",
      updatedPrefix: "Updated:",
      emptyPending: "No scheduled messages pending.",
      emptyHistory: "No messages in recent history yet.",
      statusPendiente: "Pending",
      statusEnviando: "Sending...",
      statusEnviado: "Sent",
      statusCancelado: "Cancelled",
      statusError: "Error",
      statusVencido: "Missed",
      editBtn: "Edit",
      rescheduleBtn: "Reschedule",
      reuseBtn: "Reuse",
      deleteBtn: "Delete",
      showMore: "Show full message",
      showLess: "Show less",
      manualBadge: "Manual number",
      contactsMacosBadge: "macOS Contacts",
      contactsVcfBadge: "Contactos.vcf",
      useManualPrefix: "Use manual number:",
      manualLabel: "Manual",
      noContactsFound: (q) => `No contacts found for "${q}".<br>You can type any phone number directly.`,
      contactsPillMacos: (n, hhmm) => `${n} contacts · macOS (${hhmm})`,
      contactsPillVcf: (n) => `${n} contacts (Contactos.vcf)`,
      contactsPillEmpty: "0 contacts · Click ↻ to sync macOS",
      contactsSyncing: "Syncing contacts...",
      contactsError: "Error loading contacts",
      contactsOffline: "Server disconnected",
      contactsTooltipMacos: (m) => `Auto-syncs with macOS Contacts every ${m} min`,
      statsFmt: (chars, lines, paras, atts) =>
        `${chars} chars · ${lines} ${lines === 1 ? "line" : "lines"} · ${paras} ${paras === 1 ? "paragraph" : "paragraphs"}${atts > 0 ? ` · 📎 ${atts} ${atts === 1 ? "file" : "files"}` : ""}`,
      attachedCount: (n) => `${n} ${n === 1 ? "file attached" : "files attached"}`,
      editAttCount: (n) => `Attachments (${n})`,
      toastAttachedOne: (name) => `Attached "${name}".`,
      toastAttachedMany: (n) => `Attached ${n} files.`,
      toastUploadErr: "Could not upload attachments.",
      toastUploadNetErr: "Error uploading files to local server.",
      toastClipEmpty: "Clipboard is empty.",
      toastClipErr: "Could not read clipboard. Try Cmd + V.",
      toastClipPasted: "Pasted from clipboard preserving formatting and emojis.",
      toastWaitUpload: "Please wait a moment for files to finish uploading.",
      toastNeedRecipient: "Select a contact or enter a valid phone number.",
      toastNeedContent: "Write a message or attach at least one file or image.",
      toastSendingNow: (name) => `Sending now to ${name}...`,
      toastScheduled: (name, when) => `Scheduled for ${name} (${when}).`,
      toastScheduleErr: "Could not schedule message.",
      toastServerErr: "Could not reach local server.",
      toastUpdated: "Scheduled message updated.",
      toastCancelled: "Message cancelled before sending.",
      toastHistoryCleared: "Recent history cleared.",
      toastReused: "Message and attachments loaded into editor.",
      toastContactsSynced: (n) => `Synced ${n} contacts from macOS.`,
      toastContactsReloaded: (n) => `Reloaded ${n} contacts.`,
      toastCountryUpdated: (cc) => cc ? `Default country code set to +${cc}.` : "Default country code set to international (+).",
      wrapPlaceholder: "text",
      emojiCats: {
        Frequent: "Frequent",
        Greetings: "Greetings",
        Work: "Work",
        Time: "Time",
      },
    },
    es: {
      appTitle: "Programador de WhatsApp",
      appSubtitle: "WhatsApp Desktop macOS · Portapapeles UTF-8",
      syncContactsNow: "Sincronizar contactos ahora",
      countryCodeTitle: "Código de país por defecto para números locales sin '+'",
      stepRecipient: "1. Destinatario",
      recipientHint: "Buscá en Contactos de macOS o escribí cualquier número",
      contactSearchPlaceholder: "Escribí un nombre o teléfono (ej. Juan o +54 9 11...)",
      changeBtn: "Cambiar",
      manualNameLabel: "Nombre opcional para identificar en la cola:",
      manualNamePlaceholder: "Ej. Cliente nuevo, Proveedor...",
      stepSchedule: "2. Programación de envío",
      scheduleHint: "Elegí fecha, hora y minuto exactos",
      dateLabel: "Fecha",
      hourLabel: "Hora (00–23)",
      minuteLabel: "Minuto (00–59)",
      hourSuffix: "hs",
      minSuffix: "min",
      preset5m: "+5 min",
      preset15m: "+15 min",
      preset30m: "+30 min",
      preset1h: "+1 hora",
      presetToday20: "Hoy 20:00",
      presetTomorrow9: "Mañana 09:00",
      stepMessage: "3. Mensaje y adjuntos",
      messageHint: "Texto largo, emojis, *negrita* / _cursiva_ y múltiples archivos o imágenes",
      dropTitle: "Soltá tus archivos o imágenes acá",
      dropSub: "Podés adjuntar varios a la vez",
      attachBtn: "Adjuntar",
      attachTitle: "Adjuntar uno o varios archivos o imágenes",
      boldTitle: "Negrita (*texto*)",
      italicTitle: "Cursiva (_texto_)",
      strikeTitle: "Tachado (~texto~)",
      monoTitle: "Monoespaciado (```texto```)",
      emojisBtn: "Emojis",
      emojiTitle: "Insertar emoji",
      pasteBtn: "Pegar",
      pasteTitle: "Pegar texto del portapapeles de macOS conservando emojis y saltos de línea",
      clearBtn: "Limpiar",
      clearTitle: "Limpiar cuadro de mensaje",
      messagePlaceholder:
        "Escribí o pegá tu mensaje desde Notas de Apple...\n\nUsá Enter para saltos de línea reales, *negrita*, _cursiva_, enlaces y emojis 😊\nTambién podés arrastrar archivos/imágenes o pegar capturas con Cmd + V.",
      dropTriggerText: "Arrastrá imágenes o archivos acá, o hacé clic para adjuntar varios",
      removeAllBtn: "Quitar todos",
      addMoreBtn: "+ Agregar más",
      editorFooterPill: "UTF-8 · Múltiples adjuntos",
      scheduleBtn: "Programar envío",
      sendNowBtn: "Enviar ahora",
      previewTitle: "Vista previa en WhatsApp",
      previewPlaceholder:
        "Tu mensaje aparecerá acá tal como se verá en WhatsApp, con saltos de línea, *negrita*, _cursiva_, emojis y archivos adjuntos.",
      previewNoRecipient: "Destinatario",
      previewNoPhone: "Seleccioná un contacto o escribí un número",
      pendingTab: "Pendientes",
      historyTab: "Historial reciente",
      clearHistoryBtn: "Limpiar historial",
      editModalTitle: "Editar mensaje programado",
      editRecipientLabel: "Destinatario",
      editRecipientPlaceholder: "Nombre del contacto",
      editPhoneLabel: "Teléfono (WhatsApp)",
      editMessageLabel: "Mensaje",
      editAttachBtn: "+ Adjuntar",
      editPasteBtn: "Pegar portapapeles",
      editDropHint: "Podés arrastrar archivos acá",
      editNoAttachments: 'Sin archivos adjuntos. Tocá "+ Adjuntar" o arrastralos acá.',
      cancelBtn: "Cancelar",
      saveChangesBtn: "Guardar cambios",
      today: "Hoy",
      tomorrow: "Mañana",
      sendingNowCountdown: "Saliendo...",
      inPrefix: "en",
      runningWhatsApp: "Ejecutando en WhatsApp...",
      openingWhatsApp: "Abriendo WhatsApp Desktop...",
      scheduledPrefix: "Programado:",
      updatedPrefix: "Actualizado:",
      emptyPending: "No hay mensajes programados pendientes.",
      emptyHistory: "Todavía no hay envíos en el historial reciente.",
      statusPendiente: "Pendiente",
      statusEnviando: "Enviando...",
      statusEnviado: "Enviado",
      statusCancelado: "Cancelado",
      statusError: "Error",
      statusVencido: "Vencido",
      editBtn: "Editar",
      rescheduleBtn: "Reprogramar",
      reuseBtn: "Reutilizar",
      deleteBtn: "Eliminar",
      showMore: "Ver mensaje completo",
      showLess: "Ver menos",
      manualBadge: "Número manual",
      contactsMacosBadge: "Contactos macOS",
      contactsVcfBadge: "Contactos.vcf",
      useManualPrefix: "Usar número manual:",
      manualLabel: "Manual",
      noContactsFound: (q) => `No se encontraron contactos para "${q}".<br>Podés escribir cualquier número manual.`,
      contactsPillMacos: (n, hhmm) => `${n} contactos · macOS (${hhmm})`,
      contactsPillVcf: (n) => `${n} contactos (Contactos.vcf)`,
      contactsPillEmpty: "0 contactos · Tocá ↻ para sincronizar macOS",
      contactsSyncing: "Sincronizando contactos...",
      contactsError: "Error cargando contactos",
      contactsOffline: "Sin conexión al servidor",
      contactsTooltipMacos: (m) => `Sincronizado automáticamente con Contactos de macOS cada ${m} min`,
      statsFmt: (chars, lines, paras, atts) =>
        `${chars} caracteres · ${lines} ${lines === 1 ? "línea" : "líneas"} · ${paras} ${paras === 1 ? "párrafo" : "párrafos"}${atts > 0 ? ` · 📎 ${atts} ${atts === 1 ? "adjunto" : "adjuntos"}` : ""}`,
      attachedCount: (n) => `${n} ${n === 1 ? "archivo adjunto" : "archivos adjuntos"}`,
      editAttCount: (n) => `Adjuntos (${n})`,
      toastAttachedOne: (name) => `Adjuntado: "${name}".`,
      toastAttachedMany: (n) => `Adjuntados ${n} archivos.`,
      toastUploadErr: "No se pudieron adjuntar los archivos.",
      toastUploadNetErr: "Error subiendo los archivos al servidor local.",
      toastClipEmpty: "El portapapeles está vacío.",
      toastClipErr: "No se pudo leer el portapapeles. Probá pegar con Cmd + V.",
      toastClipPasted: "Texto pegado desde el portapapeles conservando formato y emojis.",
      toastWaitUpload: "Esperá un segundo a que terminen de subirse los archivos.",
      toastNeedRecipient: "Seleccioná un contacto o escribí un número de teléfono válido.",
      toastNeedContent: "Escribí un mensaje o adjuntá al menos un archivo o imagen.",
      toastSendingNow: (name) => `Enviando ahora a ${name}...`,
      toastScheduled: (name, when) => `Programado para ${name} (${when}).`,
      toastScheduleErr: "No se pudo programar el mensaje.",
      toastServerErr: "Error de comunicación con el servidor local.",
      toastUpdated: "Mensaje actualizado correctamente.",
      toastCancelled: "Mensaje cancelado antes del envío.",
      toastHistoryCleared: "Historial reciente limpiado.",
      toastReused: "Mensaje y adjuntos cargados en el editor para reutilizar.",
      toastContactsSynced: (n) => `Contactos sincronizados desde macOS (${n}).`,
      toastContactsReloaded: (n) => `Contactos recargados (${n}).`,
      toastCountryUpdated: (cc) => cc ? `Código de país por defecto: +${cc}.` : "Modo internacional (+).",
      wrapPlaceholder: "texto",
      emojiCats: {
        Frequent: "Frecuentes",
        Greetings: "Saludos",
        Work: "Trabajo",
        Time: "Tiempo",
      },
    },
  };

  function detectInitialLang() {
    const saved = localStorage.getItem("wa_scheduler_lang");
    if (saved === "en" || saved === "es") return saved;
    const nav = (navigator.language || "en").toLowerCase();
    return nav.startsWith("es") ? "es" : "en";
  }

  const state = {
    lang: detectInitialLang(),
    selectedRecipient: null,
    dropdownResults: [],
    activeDropdownIndex: -1,
    activeTab: "pending",
    pendingMessages: [],
    historyMessages: [],
    expandedIds: new Set(),
    activeEmojiCategory: "Frequent",
    composerAttachments: [],
    editAttachments: [],
    uploading: false,
    contactsSource: "none",
    lastContactsStatus: null,
  };

  const t = (key) => I18N[state.lang][key];

  const EMOJI_CATEGORIES = {
    Frequent: [
      "😊", "👍", "🙏", "👋", "✅", "🎉", "❤️", "😂",
      "😉", "🙌", "🤝", "🔥", "✨", "👏", "👌", "💪",
      "😎", "🤗", "😅", "🥳", "💯", "📌", "📅", "⏰",
    ],
    Greetings: [
      "👋", "🙋", "🙋‍♂️", "🙋‍♀️", "🤝", "🙏", "🤗", "😊",
      "😁", "😃", "😄", "😉", "🥰", "😍", "😘", "☀️",
      "🌤️", "🌙", "☕", "🧉", "💐", "🌷", "🫶", "💛",
    ],
    Work: [
      "💼", "📋", "📝", "📎", "📄", "📊", "📈", "💻",
      "📱", "📞", "📧", "📍", "🏢", "🏦", "💳", "💵",
      "💰", "🧾", "📦", "🚚", "✅", "☑️", "🔔", "📣",
    ],
    Time: [
      "⏰", "🕒", "📅", "📆", "🗓️", "⏳", "🚀", "⚡",
      "🔴", "🟢", "🟡", "⚠️", "❗", "❓", "💡", "🎯",
      "👉", "👇", "➡️", "🔗", "🏠", "✈️", "🚗", "🎉",
    ],
  };

  // -------------------------------------------------------------------------
  // DOM references
  // -------------------------------------------------------------------------
  const el = {
    liveClock: document.getElementById("liveClock"),
    contactsPill: document.getElementById("contactsStatusPill"),
    contactsCountText: document.getElementById("contactsCountText"),
    reloadContactsBtn: document.getElementById("reloadContactsBtn"),
    countryCodeSelect: document.getElementById("countryCodeSelect"),

    messageForm: document.getElementById("messageForm"),
    contactSearchWrap: document.getElementById("contactSearchWrap"),
    contactSearch: document.getElementById("contactSearch"),
    clearRecipientBtn: document.getElementById("clearRecipientBtn"),
    contactDropdown: document.getElementById("contactDropdown"),
    recipientSummary: document.getElementById("recipientSummary"),
    recipientAvatar: document.getElementById("recipientAvatar"),
    recipientNameDisplay: document.getElementById("recipientNameDisplay"),
    recipientSourceBadge: document.getElementById("recipientSourceBadge"),
    recipientPhoneDisplay: document.getElementById("recipientPhoneDisplay"),
    recipientDigitsDisplay: document.getElementById("recipientDigitsDisplay"),
    changeRecipientBtn: document.getElementById("changeRecipientBtn"),
    manualNameRow: document.getElementById("manualNameRow"),
    manualNameInput: document.getElementById("manualNameInput"),

    scheduleDate: document.getElementById("scheduleDate"),
    scheduleHour: document.getElementById("scheduleHour"),
    scheduleMinute: document.getElementById("scheduleMinute"),

    editorDropZone: document.getElementById("editorDropZone"),
    editorDropOverlay: document.getElementById("editorDropOverlay"),
    attachFilesBtn: document.getElementById("attachFilesBtn"),
    attachmentFileInput: document.getElementById("attachmentFileInput"),
    attachmentsDropTrigger: document.getElementById("attachmentsDropTrigger"),
    attachmentsTrayWrap: document.getElementById("attachmentsTrayWrap"),
    attachmentsCountLabel: document.getElementById("attachmentsCountLabel"),
    clearAttachmentsBtn: document.getElementById("clearAttachmentsBtn"),
    attachmentsGrid: document.getElementById("attachmentsGrid"),

    messageInput: document.getElementById("messageInput"),
    messageStats: document.getElementById("messageStats"),
    emojiToggleBtn: document.getElementById("emojiToggleBtn"),
    emojiPopover: document.getElementById("emojiPopover"),
    emojiTabs: document.getElementById("emojiTabs"),
    emojiGrid: document.getElementById("emojiGrid"),
    pasteClipboardBtn: document.getElementById("pasteClipboardBtn"),
    clearMessageBtn: document.getElementById("clearMessageBtn"),

    scheduleBtn: document.getElementById("scheduleBtn"),
    sendNowBtn: document.getElementById("sendNowBtn"),

    previewScheduleTag: document.getElementById("previewScheduleTag"),
    previewAvatar: document.getElementById("previewAvatar"),
    previewContactName: document.getElementById("previewContactName"),
    previewContactPhone: document.getElementById("previewContactPhone"),
    previewBubble: document.getElementById("previewBubble"),
    previewText: document.getElementById("previewText"),
    previewTime: document.getElementById("previewTime"),
    previewAttachments: document.getElementById("previewAttachments"),

    tabPending: document.getElementById("tabPending"),
    tabHistory: document.getElementById("tabHistory"),
    pendingCount: document.getElementById("pendingCount"),
    historyCount: document.getElementById("historyCount"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    pendingList: document.getElementById("pendingList"),
    historyList: document.getElementById("historyList"),

    editModalBackdrop: document.getElementById("editModalBackdrop"),
    closeEditModalBtn: document.getElementById("closeEditModalBtn"),
    cancelEditModalBtn: document.getElementById("cancelEditModalBtn"),
    editForm: document.getElementById("editForm"),
    editMsgId: document.getElementById("editMsgId"),
    editRecipientName: document.getElementById("editRecipientName"),
    editPhone: document.getElementById("editPhone"),
    editDate: document.getElementById("editDate"),
    editHour: document.getElementById("editHour"),
    editMinute: document.getElementById("editMinute"),
    editMessage: document.getElementById("editMessage"),
    editAttachBtn: document.getElementById("editAttachBtn"),
    editAttachmentFileInput: document.getElementById("editAttachmentFileInput"),
    editAttachmentsZone: document.getElementById("editAttachmentsZone"),
    editAttachmentsLabel: document.getElementById("editAttachmentsLabel"),
    editAttachmentsGrid: document.getElementById("editAttachmentsGrid"),
    editPasteBtn: document.getElementById("editPasteBtn"),
    editClearBtn: document.getElementById("editClearBtn"),

    toastContainer: document.getElementById("toastContainer"),
  };

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------
  const pad2 = (n) => String(n).padStart(2, "0");

  function apiHeaders(extra = {}) {
    return { "X-App-Lang": state.lang, ...extra };
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString(state.lang === "es" ? "es-AR" : "en-US");
  }

  function toLocalDateStr(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  }

  function getFileExt(name) {
    const clean = String(name || "").trim();
    const dot = clean.lastIndexOf(".");
    if (dot <= 0 || dot === clean.length - 1) return "FILE";
    return clean.slice(dot + 1, dot + 6).toUpperCase();
  }

  function getInitials(name) {
    const clean = (name || "").trim();
    if (!clean) return "WA";
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function showToast(message, type = "info") {
    const node = document.createElement("div");
    node.className = `toast ${type === "success" ? "toast-success" : type === "error" ? "toast-error" : ""}`;
    node.textContent = message;
    el.toastContainer.appendChild(node);
    setTimeout(() => {
      node.style.opacity = "0";
      node.style.transition = "opacity 0.2s";
      setTimeout(() => node.remove(), 220);
    }, 3400);
  }

  function populateTimeSelects(hourSel, minuteSel) {
    const prevH = hourSel.value;
    const prevM = minuteSel.value;
    hourSel.innerHTML = "";
    for (let h = 0; h < 24; h++) {
      const opt = document.createElement("option");
      opt.value = String(h);
      opt.textContent = `${pad2(h)} ${t("hourSuffix")}`;
      hourSel.appendChild(opt);
    }
    minuteSel.innerHTML = "";
    for (let m = 0; m < 60; m++) {
      const opt = document.createElement("option");
      opt.value = String(m);
      opt.textContent = `${pad2(m)} ${t("minSuffix")}`;
      minuteSel.appendChild(opt);
    }
    if (prevH !== "") hourSel.value = prevH;
    if (prevM !== "") minuteSel.value = prevM;
  }

  function setScheduleFromDate(dateObj) {
    el.scheduleDate.value = toLocalDateStr(dateObj);
    el.scheduleHour.value = String(dateObj.getHours());
    el.scheduleMinute.value = String(dateObj.getMinutes());
    updatePreviewMeta();
  }

  function formatScheduledLabel(isoStr) {
    if (!isoStr) return "—";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;

    const now = new Date();
    const todayStr = toLocalDateStr(now);
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const tomorrowStr = toLocalDateStr(tomorrow);
    const dStr = toLocalDateStr(d);

    const timePart = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    if (dStr === todayStr) return `${t("today")} · ${timePart}`;
    if (dStr === tomorrowStr) return `${t("tomorrow")} · ${timePart}`;
    if (state.lang === "es") {
      return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} · ${timePart}`;
    }
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} · ${timePart}`;
  }

  function formatCountdown(isoStr) {
    const target = new Date(isoStr).getTime();
    const diffSec = Math.round((target - Date.now()) / 1000);
    if (diffSec <= 0) return t("sendingNowCountdown");
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    const pfx = t("inPrefix");
    if (days > 0) return `${pfx} ${days}d ${hours}h ${mins}m`;
    if (hours > 0) return `${pfx} ${hours}h ${pad2(mins)}m ${pad2(secs)}s`;
    if (mins > 0) return `${pfx} ${mins}m ${pad2(secs)}s`;
    return `${pfx} ${secs}s`;
  }

  function sourceLabel(src) {
    if (src === "macos") return t("contactsMacosBadge");
    if (src === "vcf") return t("contactsVcfBadge");
    return t("contactsMacosBadge");
  }

  // -------------------------------------------------------------------------
  // Apply Language (ES / EN)
  // -------------------------------------------------------------------------
  function applyLanguage(lang) {
    state.lang = lang === "es" ? "es" : "en";
    localStorage.setItem("wa_scheduler_lang", state.lang);
    document.documentElement.lang = state.lang;
    document.title = t("appTitle");

    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === state.lang);
    });

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (typeof I18N[state.lang][key] === "string") {
        node.textContent = I18N[state.lang][key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      if (typeof I18N[state.lang][key] === "string") {
        node.setAttribute("placeholder", I18N[state.lang][key]);
      }
    });

    document.querySelectorAll("[data-i18n-title]").forEach((node) => {
      const key = node.getAttribute("data-i18n-title");
      if (typeof I18N[state.lang][key] === "string") {
        node.setAttribute("title", I18N[state.lang][key]);
      }
    });

    populateTimeSelects(el.scheduleHour, el.scheduleMinute);
    populateTimeSelects(el.editHour, el.editMinute);
    renderEmojiPicker();
    renderComposerAttachments();
    renderEditAttachments();
    if (state.selectedRecipient) {
      el.recipientSourceBadge.textContent = state.selectedRecipient.isManual
        ? t("manualBadge")
        : sourceLabel(state.contactsSource);
    }
    if (state.lastContactsStatus) {
      renderContactsPill(state.lastContactsStatus);
    }
    updatePreview();
    updatePreviewMeta();
    renderQueues();
  }

  // -------------------------------------------------------------------------
  // Attachments
  // -------------------------------------------------------------------------
  async function uploadFiles(fileList, targetKey) {
    const files = Array.from(fileList || []).filter((f) => f && f.size >= 0);
    if (!files.length) return;

    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file, file.name || "image.png");
    }

    state.uploading = true;
    try {
      const res = await fetch("/api/attachments", {
        method: "POST",
        headers: apiHeaders(),
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || t("toastUploadErr"), "error");
        return;
      }

      const added = data.attachments || [];
      if (targetKey === "edit") {
        state.editAttachments.push(...added);
        renderEditAttachments();
      } else {
        state.composerAttachments.push(...added);
        renderComposerAttachments();
        updatePreview();
      }

      showToast(
        added.length === 1 ? t("toastAttachedOne")(added[0].name) : t("toastAttachedMany")(added.length),
        "success"
      );
    } catch {
      showToast(t("toastUploadNetErr"), "error");
    } finally {
      state.uploading = false;
    }
  }

  function renderAttachmentCardsHtml(list, scope) {
    return list
      .map((att) => {
        const thumbHtml = att.is_image
          ? `<img class="att-thumb" src="${escapeHtml(att.url)}" alt="${escapeHtml(att.name)}">`
          : `<div class="att-file-badge">${escapeHtml(getFileExt(att.name))}</div>`;
        return `
          <div class="att-card" data-att-id="${escapeHtml(att.id)}">
            ${thumbHtml}
            <div class="att-meta">
              <div class="att-name" title="${escapeHtml(att.name)}">${escapeHtml(att.name)}</div>
              <div class="att-size">${escapeHtml(formatBytes(att.size))}</div>
            </div>
            <button type="button" class="att-remove-btn" data-remove-scope="${scope}" data-att-id="${escapeHtml(att.id)}">&times;</button>
          </div>
        `;
      })
      .join("");
  }

  function renderComposerAttachments() {
    const list = state.composerAttachments;
    const hasItems = list.length > 0;
    el.attachmentsDropTrigger.classList.toggle("hidden", hasItems);
    el.attachmentsTrayWrap.classList.toggle("hidden", !hasItems);

    if (hasItems) {
      el.attachmentsCountLabel.textContent = t("attachedCount")(list.length);
      el.attachmentsGrid.innerHTML =
        renderAttachmentCardsHtml(list, "composer") +
        `<button type="button" class="att-add-more" id="addMoreAttachmentsBtn">${escapeHtml(t("addMoreBtn"))}</button>`;
    } else {
      el.attachmentsGrid.innerHTML = "";
    }
  }

  function renderEditAttachments() {
    const list = state.editAttachments;
    el.editAttachmentsLabel.textContent = t("editAttCount")(list.length);
    if (!list.length) {
      el.editAttachmentsGrid.innerHTML = `<span class="section-hint">${escapeHtml(t("editNoAttachments"))}</span>`;
    } else {
      el.editAttachmentsGrid.innerHTML = renderAttachmentCardsHtml(list, "edit");
    }
  }

  async function removeAttachment(scope, attId) {
    if (scope === "composer") {
      state.composerAttachments = state.composerAttachments.filter((a) => a.id !== attId);
      renderComposerAttachments();
      updatePreview();
      fetch(`/api/attachments/${attId}`, { method: "DELETE", headers: apiHeaders() }).catch(() => {});
    } else if (scope === "edit") {
      state.editAttachments = state.editAttachments.filter((a) => a.id !== attId);
      renderEditAttachments();
    }
  }

  // -------------------------------------------------------------------------
  // WhatsApp Preview Renderer
  // -------------------------------------------------------------------------
  function renderWhatsAppHtml(rawText) {
    const placeholders = [];
    const stash = (html) => {
      const idx = placeholders.length;
      placeholders.push(html);
      return `\u0000PH${idx}\u0000`;
    };

    let text = escapeHtml(rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n"));
    text = text.replace(/```([\s\S]+?)```/g, (_, code) => stash(`<code class="wa-mono">${code}</code>`));
    text = text.replace(/`([^`\n]+)`/g, (_, code) => stash(`<code class="wa-mono">${code}</code>`));
    text = text.replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/gi, (url) => stash(`<span class="wa-link">${url}</span>`));
    text = text.replace(/(^|[\s(>\[{"'¿¡])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?=$|[\s.,;:!?)\]}"'])/gm, "$1<strong>$2</strong>");
    text = text.replace(/(^|[\s(>\[{"'¿¡])_([^\s_](?:[^_\n]*[^\s_])?)_(?=$|[\s.,;:!?)\]}"'])/gm, "$1<em>$2</em>");
    text = text.replace(/(^|[\s(>\[{"'¿¡])~([^\s~](?:[^~\n]*[^\s~])?)~(?=$|[\s.,;:!?)\]}"'])/gm, "$1<del>$2</del>");
    return text.replace(/\u0000PH(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)] || "");
  }

  function updatePreview() {
    const text = el.messageInput.value;
    const atts = state.composerAttachments;
    const h = pad2(Number(el.scheduleHour.value || 0));
    const m = pad2(Number(el.scheduleMinute.value || 0));
    const timeStr = `${h}:${m}`;

    if (!text.trim() && atts.length > 0) {
      el.previewBubble.classList.add("hidden");
    } else {
      el.previewBubble.classList.remove("hidden");
      if (!text.trim()) {
        el.previewText.classList.add("placeholder-text");
        el.previewText.textContent = t("previewPlaceholder");
      } else {
        el.previewText.classList.remove("placeholder-text");
        el.previewText.innerHTML = renderWhatsAppHtml(text);
      }
    }

    if (atts.length > 0) {
      el.previewAttachments.classList.remove("hidden");
      el.previewAttachments.innerHTML = atts
        .map((att) => {
          const contentHtml = att.is_image
            ? `<img class="wa-att-img" src="${escapeHtml(att.url)}" alt="${escapeHtml(att.name)}">`
            : `<div class="wa-att-doc">
                 <span class="wa-att-doc-ext">${escapeHtml(getFileExt(att.name))}</span>
                 <div>
                   <div class="wa-att-doc-name">${escapeHtml(att.name)}</div>
                   <div class="wa-att-doc-size">${escapeHtml(formatBytes(att.size))}</div>
                 </div>
               </div>`;
          return `
            <div class="wa-att-bubble">
              ${contentHtml}
              <div class="wa-bubble-meta">
                <span>${timeStr}</span>
                <span class="wa-ticks" aria-hidden="true">✓✓</span>
              </div>
            </div>
          `;
        })
        .join("");
    } else {
      el.previewAttachments.classList.add("hidden");
      el.previewAttachments.innerHTML = "";
    }

    const charCount = Array.from(text).length;
    const paragraphs = text.trim()
      ? text.replace(/\r\n/g, "\n").split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const lines = text ? text.replace(/\r\n/g, "\n").split("\n").length : 0;
    el.messageStats.textContent = t("statsFmt")(formatNumber(charCount), lines, paragraphs, atts.length);
  }

  function updatePreviewMeta() {
    const rec = state.selectedRecipient;
    if (rec) {
      const displayName = rec.isManual
        ? (el.manualNameInput.value.trim() || rec.display_phone)
        : rec.name;
      el.previewAvatar.textContent = getInitials(displayName);
      el.previewContactName.textContent = displayName;
      el.previewContactPhone.textContent = rec.display_phone;
    } else {
      el.previewAvatar.textContent = "WA";
      el.previewContactName.textContent = t("previewNoRecipient");
      el.previewContactPhone.textContent = t("previewNoPhone");
    }

    const d = el.scheduleDate.value;
    const h = pad2(Number(el.scheduleHour.value || 0));
    const m = pad2(Number(el.scheduleMinute.value || 0));
    el.previewTime.textContent = `${h}:${m}`;
    if (d) {
      el.previewScheduleTag.textContent = formatScheduledLabel(`${d}T${h}:${m}:00`);
    }
    if (state.composerAttachments.length > 0) {
      updatePreview();
    }
  }

  // -------------------------------------------------------------------------
  // Contacts & Settings
  // -------------------------------------------------------------------------
  let searchDebounce = null;

  async function fetchContacts(query = "") {
    const params = new URLSearchParams({ q: query, limit: "50" });
    const res = await fetch(`/api/contacts?${params.toString()}`, { headers: apiHeaders() });
    return res.json();
  }

  async function normalizeManualPhone(raw) {
    const res = await fetch("/api/normalize-phone", {
      method: "POST",
      headers: apiHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ phone: raw }),
    });
    return res.json();
  }

  function renderContactsPill(data) {
    state.lastContactsStatus = data;
    if (!data || !data.ok) {
      el.contactsPill.classList.add("error");
      el.contactsCountText.textContent = (data && data.error) || t("contactsError");
      return;
    }
    el.contactsPill.classList.remove("error");
    state.contactsSource = data.source || "none";
    const num = formatNumber(data.total || 0);

    if (data.source === "macos") {
      let hhmm = "--:--";
      if (data.synced_at) {
        const d = new Date(data.synced_at);
        if (!Number.isNaN(d.getTime())) hhmm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
      }
      el.contactsCountText.textContent = t("contactsPillMacos")(num, hhmm);
      el.contactsPill.title = t("contactsTooltipMacos")(data.sync_interval_minutes || 60);
    } else if (data.source === "vcf") {
      el.contactsCountText.textContent = t("contactsPillVcf")(num);
    } else {
      el.contactsCountText.textContent = t("contactsPillEmpty");
      if (data.sync_warning) el.contactsPill.title = data.sync_warning;
    }

    if (typeof data.default_country === "string") {
      el.countryCodeSelect.value = data.default_country;
    }
  }

  async function loadInitialContactsStatus() {
    try {
      const data = await fetchContacts("");
      renderContactsPill(data);
    } catch {
      el.contactsPill.classList.add("error");
      el.contactsCountText.textContent = t("contactsOffline");
    }
  }

  async function renderContactDropdown(query) {
    const trimmed = query.trim();
    const digitsOnly = trimmed.replace(/\D/g, "");
    const looksLikePhone = digitsOnly.length >= 6;

    const [contactsData, manualData] = await Promise.all([
      fetchContacts(trimmed),
      looksLikePhone ? normalizeManualPhone(trimmed) : Promise.resolve(null),
    ]);

    const options = [];
    if (looksLikePhone && manualData && manualData.valid) {
      options.push({
        isManual: true,
        name: `${t("useManualPrefix")} ${manualData.display_phone}`,
        phone: manualData.phone,
        display_phone: manualData.display_phone,
        raw_phone: trimmed,
        label: t("manualLabel"),
      });
    }

    if (contactsData.ok && Array.isArray(contactsData.contacts)) {
      for (const c of contactsData.contacts) {
        options.push({ ...c, isManual: false });
      }
    }

    state.dropdownResults = options;
    state.activeDropdownIndex = options.length > 0 ? 0 : -1;

    if (!options.length) {
      el.contactDropdown.innerHTML = `<div class="dropdown-empty">${t("noContactsFound")(escapeHtml(trimmed))}</div>`;
    } else {
      el.contactDropdown.innerHTML = options
        .map((opt, idx) => {
          const isActive = idx === state.activeDropdownIndex ? "active" : "";
          const manualCls = opt.isManual ? "manual-option" : "";
          const avatarTxt = opt.isManual ? "#" : getInitials(opt.name);
          const labelHtml = opt.label ? `<span class="contact-opt-label">${escapeHtml(opt.label)}</span>` : "";
          return `
            <div class="contact-option ${manualCls} ${isActive}" data-index="${idx}" role="option">
              <div class="contact-opt-avatar">${escapeHtml(avatarTxt)}</div>
              <div class="contact-opt-main">
                <div class="contact-opt-name">${escapeHtml(opt.name)}</div>
                <div class="contact-opt-sub">
                  <span>${escapeHtml(opt.display_phone)}</span>
                  ${labelHtml}
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    el.contactDropdown.classList.remove("hidden");
  }

  function selectRecipient(item) {
    const rec = {
      name: item.isManual ? (el.manualNameInput.value.trim() || item.display_phone) : item.name,
      phone: item.phone,
      display_phone: item.display_phone,
      isManual: Boolean(item.isManual),
    };
    state.selectedRecipient = rec;

    el.contactDropdown.classList.add("hidden");
    el.contactSearchWrap.classList.add("hidden");
    el.recipientSummary.classList.remove("hidden");

    el.recipientAvatar.textContent = rec.isManual ? "#" : getInitials(rec.name);
    el.recipientNameDisplay.textContent = rec.name;
    el.recipientSourceBadge.textContent = rec.isManual ? t("manualBadge") : sourceLabel(state.contactsSource);
    el.recipientPhoneDisplay.textContent = rec.display_phone;
    el.recipientDigitsDisplay.textContent = `whatsapp://send?phone=${rec.phone}`;

    el.manualNameRow.classList.toggle("hidden", !rec.isManual);
    el.manualNameInput.value = "";
    updatePreviewMeta();
  }

  function clearRecipient(focusSearch = true) {
    state.selectedRecipient = null;
    el.recipientSummary.classList.add("hidden");
    el.manualNameRow.classList.add("hidden");
    el.manualNameInput.value = "";
    el.contactSearchWrap.classList.remove("hidden");
    el.contactSearch.value = "";
    el.clearRecipientBtn.classList.add("hidden");
    updatePreviewMeta();
    if (focusSearch) el.contactSearch.focus();
  }

  function highlightDropdownItem(index) {
    const items = el.contactDropdown.querySelectorAll(".contact-option");
    if (!items.length) return;
    const bounded = Math.max(0, Math.min(index, items.length - 1));
    state.activeDropdownIndex = bounded;
    items.forEach((node, i) => {
      node.classList.toggle("active", i === bounded);
      if (i === bounded) node.scrollIntoView({ block: "nearest" });
    });
  }

  // -------------------------------------------------------------------------
  // Message Editor
  // -------------------------------------------------------------------------
  function insertAtCursor(textarea, textToInsert) {
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    textarea.value = textarea.value.slice(0, start) + textToInsert + textarea.value.slice(end);
    const newPos = start + textToInsert.length;
    textarea.setSelectionRange(newPos, newPos);
    textarea.focus();
    if (textarea === el.messageInput) updatePreview();
  }

  function wrapSelection(textarea, prefix, suffix) {
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const selected = textarea.value.slice(start, end);
    const content = selected || t("wrapPlaceholder");
    const wrapped = `${prefix}${content}${suffix}`;
    textarea.value = textarea.value.slice(0, start) + wrapped + textarea.value.slice(end);
    if (selected) {
      textarea.setSelectionRange(start + wrapped.length, start + wrapped.length);
    } else {
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + content.length);
    }
    textarea.focus();
    updatePreview();
  }

  async function pasteFromMacClipboard(targetTextarea) {
    let text = null;
    try {
      const res = await fetch("/api/clipboard", { headers: apiHeaders() });
      const data = await res.json();
      if (data.ok && typeof data.text === "string") text = data.text;
    } catch {
      // Fallback
    }
    if (text === null && navigator.clipboard && navigator.clipboard.readText) {
      try {
        text = await navigator.clipboard.readText();
      } catch {
        // Ignored
      }
    }
    if (text === null) {
      showToast(t("toastClipErr"), "error");
      return;
    }
    if (!text) {
      showToast(t("toastClipEmpty"), "info");
      return;
    }
    insertAtCursor(targetTextarea, text.replace(/\r\n/g, "\n").replace(/\r/g, "\n"));
    showToast(t("toastClipPasted"), "success");
  }

  function renderEmojiPicker() {
    const labels = t("emojiCats");
    el.emojiTabs.innerHTML = Object.keys(EMOJI_CATEGORIES)
      .map(
        (cat) => `
        <button type="button" class="emoji-tab ${cat === state.activeEmojiCategory ? "active" : ""}" data-cat="${cat}">
          ${escapeHtml(labels[cat] || cat)}
        </button>`
      )
      .join("");

    const list = EMOJI_CATEGORIES[state.activeEmojiCategory] || [];
    el.emojiGrid.innerHTML = list
      .map((emoji) => `<button type="button" class="emoji-item" data-emoji="${emoji}">${emoji}</button>`)
      .join("");
  }

  // -------------------------------------------------------------------------
  // Real-time Queue & History
  // -------------------------------------------------------------------------
  function statusBadgeHtml(status) {
    const map = {
      pendiente: [t("statusPendiente"), "badge-pendiente"],
      enviando: [t("statusEnviando"), "badge-enviando"],
      enviado: [t("statusEnviado"), "badge-enviado"],
      cancelado: [t("statusCancelado"), "badge-cancelado"],
      error: [t("statusError"), "badge-error"],
      vencido: [t("statusVencido"), "badge-vencido"],
    };
    const [label, cls] = map[status] || [status, "badge-cancelado"];
    return `<span class="status-badge ${cls}">${escapeHtml(label)}</span>`;
  }

  function renderQueueAttachmentsHtml(attachments) {
    const list = Array.isArray(attachments) ? attachments : [];
    if (!list.length) return "";
    return `
      <div class="queue-attachments">
        ${list
          .map((att) => {
            const media = att.is_image
              ? `<img src="${escapeHtml(att.url)}" alt="${escapeHtml(att.name)}">`
              : `<span>📎</span>`;
            return `<div class="queue-att-chip" title="${escapeHtml(att.name)} (${escapeHtml(formatBytes(att.size))})">${media}<span>${escapeHtml(att.name)}</span></div>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderMessageCard(msg, isPendingTab) {
    const isExpanded = state.expandedIds.has(msg.id);
    const hasText = Boolean((msg.message || "").trim());
    const needsExpand = hasText && (msg.message.length > 220 || msg.message.split("\n").length > 4);
    const atts = Array.isArray(msg.attachments) ? msg.attachments : [];

    const timeInfo = isPendingTab
      ? `<span>${escapeHtml(t("scheduledPrefix"))} <strong>${escapeHtml(formatScheduledLabel(msg.scheduled_at))}</strong></span>
         <span class="countdown-pill" data-countdown="${escapeHtml(msg.scheduled_at)}">${msg.status === "enviando" ? escapeHtml(t("runningWhatsApp")) : escapeHtml(formatCountdown(msg.scheduled_at))}</span>`
      : `<span>${escapeHtml(t("scheduledPrefix"))} ${escapeHtml(formatScheduledLabel(msg.scheduled_at))}</span>
         <span>${msg.sent_at ? `${escapeHtml(t("updatedPrefix"))} ${escapeHtml(formatScheduledLabel(msg.sent_at))}` : ""}</span>`;

    const errorHtml = msg.error ? `<div class="queue-error-box">${escapeHtml(msg.error)}</div>` : "";

    let actionsHtml = "";
    if (isPendingTab) {
      if (msg.status === "pendiente") {
        actionsHtml = `
          <button type="button" class="btn-ghost-sm" data-action="edit" data-id="${msg.id}">${escapeHtml(t("editBtn"))}</button>
          <button type="button" class="btn-ghost-sm btn-ghost-danger" data-action="cancel" data-id="${msg.id}">${escapeHtml(t("cancelBtn"))}</button>
        `;
      } else {
        actionsHtml = `<span style="font-size:12px;color:var(--wa-green-dark);font-weight:600;">${escapeHtml(t("openingWhatsApp"))}</span>`;
      }
    } else {
      const rescheduleBtn =
        msg.status === "error" || msg.status === "vencido"
          ? `<button type="button" class="btn-ghost-sm" data-action="edit" data-id="${msg.id}">${escapeHtml(t("rescheduleBtn"))}</button>`
          : "";
      actionsHtml = `
        ${rescheduleBtn}
        <button type="button" class="btn-ghost-sm" data-action="reuse" data-id="${msg.id}">${escapeHtml(t("reuseBtn"))}</button>
        <button type="button" class="btn-ghost-sm btn-ghost-danger" data-action="delete" data-id="${msg.id}">${escapeHtml(t("deleteBtn"))}</button>
      `;
    }

    const bodyHtml = hasText
      ? `<div class="queue-msg-body ${isExpanded ? "expanded" : ""}">${escapeHtml(msg.message)}</div>
         ${needsExpand ? `<button type="button" class="expand-msg-btn" data-action="toggle-expand" data-id="${msg.id}">${escapeHtml(isExpanded ? t("showLess") : t("showMore"))}</button>` : ""}`
      : "";

    const attCountBadge = atts.length > 0 ? `<span class="badge-soft" style="margin-left:6px;">📎 ${atts.length}</span>` : "";

    return `
      <article class="queue-card status-${escapeHtml(msg.status)}" data-msg-id="${msg.id}">
        <div class="queue-card-top">
          <div class="queue-recipient">
            <div class="queue-recipient-name">${escapeHtml(msg.recipient_name)}${attCountBadge}</div>
            <div class="queue-recipient-phone">${escapeHtml(msg.display_phone || "+" + msg.phone)}</div>
          </div>
          ${statusBadgeHtml(msg.status)}
        </div>
        <div class="queue-time-row">${timeInfo}</div>
        ${bodyHtml}
        ${renderQueueAttachmentsHtml(atts)}
        ${errorHtml}
        <div class="queue-card-actions">${actionsHtml}</div>
      </article>
    `;
  }

  function renderQueues() {
    el.pendingCount.textContent = String(state.pendingMessages.length);
    el.historyCount.textContent = String(state.historyMessages.length);

    if (!state.pendingMessages.length) {
      el.pendingList.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🕒</div><p>${escapeHtml(t("emptyPending"))}</p></div>`;
    } else {
      el.pendingList.innerHTML = state.pendingMessages.map((m) => renderMessageCard(m, true)).join("");
    }

    if (!state.historyMessages.length) {
      el.historyList.innerHTML = `<div class="empty-state"><div class="empty-state-icon">✅</div><p>${escapeHtml(t("emptyHistory"))}</p></div>`;
    } else {
      el.historyList.innerHTML = state.historyMessages.map((m) => renderMessageCard(m, false)).join("");
    }

    el.clearHistoryBtn.classList.toggle("hidden", state.activeTab !== "history" || state.historyMessages.length === 0);
  }

  async function refreshMessages() {
    try {
      const res = await fetch("/api/messages", { headers: apiHeaders() });
      const data = await res.json();
      if (!data.ok) return;
      state.pendingMessages = data.pending || [];
      state.historyMessages = data.history || [];
      renderQueues();
    } catch {
      // Transient polling error
    }
  }

  function updateCountdownsAndClock() {
    const now = new Date();
    el.liveClock.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

    document.querySelectorAll("[data-countdown]").forEach((node) => {
      const card = node.closest(".queue-card");
      if (card && card.classList.contains("status-enviando")) {
        node.textContent = t("runningWhatsApp");
        return;
      }
      const iso = node.getAttribute("data-countdown");
      if (iso) node.textContent = formatCountdown(iso);
    });
  }

  // -------------------------------------------------------------------------
  // Submit / Edit / Cancel
  // -------------------------------------------------------------------------
  async function resolveRecipientBeforeSubmit() {
    if (state.selectedRecipient) {
      const rec = state.selectedRecipient;
      const name = rec.isManual ? (el.manualNameInput.value.trim() || rec.display_phone) : rec.name;
      return { name, phone: rec.phone };
    }
    const typed = el.contactSearch.value.trim();
    if (typed.replace(/\D/g, "").length >= 6) {
      const norm = await normalizeManualPhone(typed);
      if (norm.ok && norm.valid) {
        selectRecipient({
          isManual: true,
          name: norm.display_phone,
          phone: norm.phone,
          display_phone: norm.display_phone,
        });
        return { name: norm.display_phone, phone: norm.phone };
      }
    }
    return null;
  }

  async function submitMessage(sendNow) {
    if (state.uploading) {
      showToast(t("toastWaitUpload"), "info");
      return;
    }
    const recipient = await resolveRecipientBeforeSubmit();
    if (!recipient) {
      showToast(t("toastNeedRecipient"), "error");
      el.contactSearch.focus();
      return;
    }
    const message = el.messageInput.value;
    const attachments = state.composerAttachments;
    if (!message.trim() && attachments.length === 0) {
      showToast(t("toastNeedContent"), "error");
      el.messageInput.focus();
      return;
    }

    const payload = {
      recipient_name: recipient.name,
      phone: recipient.phone,
      message,
      attachments,
      send_now: Boolean(sendNow),
      date: el.scheduleDate.value,
      hour: Number(el.scheduleHour.value),
      minute: Number(el.scheduleMinute.value),
    };

    el.scheduleBtn.disabled = true;
    el.sendNowBtn.disabled = true;
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || t("toastScheduleErr"), "error");
        return;
      }
      showToast(
        sendNow
          ? t("toastSendingNow")(recipient.name)
          : t("toastScheduled")(recipient.name, formatScheduledLabel(data.message.scheduled_at)),
        "success"
      );
      el.messageInput.value = "";
      state.composerAttachments = [];
      renderComposerAttachments();
      updatePreview();
      switchTab("pending");
      await refreshMessages();
    } catch {
      showToast(t("toastServerErr"), "error");
    } finally {
      el.scheduleBtn.disabled = false;
      el.sendNowBtn.disabled = false;
    }
  }

  function openEditModal(msgId) {
    const all = [...state.pendingMessages, ...state.historyMessages];
    const msg = all.find((m) => m.id === msgId);
    if (!msg) return;

    const d = new Date(msg.scheduled_at);
    const validDate = !Number.isNaN(d.getTime()) && d > new Date() ? d : new Date(Date.now() + 5 * 60000);

    el.editMsgId.value = msg.id;
    el.editRecipientName.value = msg.recipient_name || "";
    el.editPhone.value = msg.display_phone || `+${msg.phone}`;
    el.editDate.value = toLocalDateStr(validDate);
    el.editHour.value = String(validDate.getHours());
    el.editMinute.value = String(validDate.getMinutes());
    el.editMessage.value = msg.message || "";
    state.editAttachments = Array.isArray(msg.attachments) ? msg.attachments.map((a) => ({ ...a })) : [];
    renderEditAttachments();

    el.editModalBackdrop.classList.remove("hidden");
    el.editMessage.focus();
  }

  function closeEditModal() {
    el.editModalBackdrop.classList.add("hidden");
  }

  async function saveEditModal(e) {
    e.preventDefault();
    const id = el.editMsgId.value;
    const payload = {
      recipient_name: el.editRecipientName.value.trim(),
      phone: el.editPhone.value.trim(),
      date: el.editDate.value,
      hour: Number(el.editHour.value),
      minute: Number(el.editMinute.value),
      message: el.editMessage.value,
      attachments: state.editAttachments,
      send_now: false,
    };

    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PUT",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || t("toastScheduleErr"), "error");
        return;
      }
      closeEditModal();
      showToast(t("toastUpdated"), "success");
      await refreshMessages();
    } catch {
      showToast(t("toastServerErr"), "error");
    }
  }

  async function cancelScheduledMessage(id) {
    try {
      const res = await fetch(`/api/messages/${id}/cancel`, { method: "POST", headers: apiHeaders() });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || t("toastServerErr"), "error");
        return;
      }
      showToast(t("toastCancelled"), "info");
      await refreshMessages();
    } catch {
      showToast(t("toastServerErr"), "error");
    }
  }

  async function deleteHistoryMessage(id) {
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE", headers: apiHeaders() });
      if (res.ok) await refreshMessages();
    } catch {
      showToast(t("toastServerErr"), "error");
    }
  }

  function reuseMessage(id) {
    const all = [...state.pendingMessages, ...state.historyMessages];
    const msg = all.find((m) => m.id === id);
    if (!msg) return;

    selectRecipient({
      isManual: false,
      name: msg.recipient_name,
      phone: msg.phone,
      display_phone: msg.display_phone || `+${msg.phone}`,
    });
    el.messageInput.value = msg.message || "";
    state.composerAttachments = Array.isArray(msg.attachments) ? msg.attachments.map((a) => ({ ...a })) : [];
    renderComposerAttachments();
    updatePreview();
    el.messageInput.focus();
    showToast(t("toastReused"), "info");
  }

  function switchTab(tab) {
    state.activeTab = tab;
    const isPending = tab === "pending";
    el.tabPending.classList.toggle("active", isPending);
    el.tabPending.setAttribute("aria-selected", String(isPending));
    el.tabHistory.classList.toggle("active", !isPending);
    el.tabHistory.setAttribute("aria-selected", String(!isPending));
    el.pendingList.classList.toggle("hidden", !isPending);
    el.historyList.classList.toggle("hidden", isPending);
    el.clearHistoryBtn.classList.toggle("hidden", isPending || state.historyMessages.length === 0);
  }

  function setupDropZone(zoneEl, overlayEl, targetKey) {
    let dragDepth = 0;
    zoneEl.addEventListener("dragenter", (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes("Files")) return;
      e.preventDefault();
      dragDepth += 1;
      zoneEl.classList.add("drag-over");
      if (overlayEl) overlayEl.classList.remove("hidden");
    });
    zoneEl.addEventListener("dragover", (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes("Files")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    });
    zoneEl.addEventListener("dragleave", (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes("Files")) return;
      e.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        zoneEl.classList.remove("drag-over");
        if (overlayEl) overlayEl.classList.add("hidden");
      }
    });
    zoneEl.addEventListener("drop", (e) => {
      e.preventDefault();
      dragDepth = 0;
      zoneEl.classList.remove("drag-over");
      if (overlayEl) overlayEl.classList.add("hidden");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        uploadFiles(e.dataTransfer.files, targetKey);
      }
    });
  }

  // -------------------------------------------------------------------------
  // Event Listeners
  // -------------------------------------------------------------------------
  function bindEvents() {
    window.addEventListener("dragover", (e) => e.preventDefault());
    window.addEventListener("drop", (e) => e.preventDefault());

    // Language switch
    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.getAttribute("data-lang")));
    });

    // Default country code selector
    el.countryCodeSelect.addEventListener("change", async () => {
      const cc = el.countryCodeSelect.value;
      try {
        const res = await fetch("/api/settings", {
          method: "POST",
          headers: apiHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ default_country: cc }),
        });
        if (res.ok) {
          showToast(t("toastCountryUpdated")(cc), "success");
          await loadInitialContactsStatus();
        }
      } catch {
        showToast(t("toastServerErr"), "error");
      }
    });

    // Reload / Sync Contacts
    el.reloadContactsBtn.addEventListener("click", async () => {
      el.reloadContactsBtn.disabled = true;
      el.contactsCountText.textContent = t("contactsSyncing");
      try {
        const res = await fetch("/api/contacts/reload", { method: "POST", headers: apiHeaders() });
        const data = await res.json();
        if (data.ok) {
          renderContactsPill(data);
          if (data.synced_from_macos) {
            showToast(t("toastContactsSynced")(formatNumber(data.total)), "success");
          } else if (data.sync_warning) {
            showToast(data.sync_warning, "info");
          } else {
            showToast(t("toastContactsReloaded")(formatNumber(data.total)), "success");
          }
        } else {
          showToast(data.error || t("contactsError"), "error");
          loadInitialContactsStatus();
        }
      } catch {
        showToast(t("contactsError"), "error");
        loadInitialContactsStatus();
      } finally {
        el.reloadContactsBtn.disabled = false;
      }
    });

    // Contact search
    el.contactSearch.addEventListener("focus", () => renderContactDropdown(el.contactSearch.value));
    el.contactSearch.addEventListener("input", () => {
      const val = el.contactSearch.value;
      el.clearRecipientBtn.classList.toggle("hidden", !val);
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => renderContactDropdown(val), 90);
    });
    el.contactSearch.addEventListener("keydown", (e) => {
      if (el.contactDropdown.classList.contains("hidden")) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        highlightDropdownItem(state.activeDropdownIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        highlightDropdownItem(state.activeDropdownIndex - 1);
      } else if (e.key === "Enter") {
        if (state.activeDropdownIndex >= 0 && state.dropdownResults[state.activeDropdownIndex]) {
          e.preventDefault();
          selectRecipient(state.dropdownResults[state.activeDropdownIndex]);
        }
      } else if (e.key === "Escape") {
        el.contactDropdown.classList.add("hidden");
      }
    });
    el.contactDropdown.addEventListener("mousedown", (e) => {
      const option = e.target.closest(".contact-option");
      if (!option) return;
      e.preventDefault();
      const idx = Number(option.getAttribute("data-index"));
      if (!Number.isNaN(idx) && state.dropdownResults[idx]) {
        selectRecipient(state.dropdownResults[idx]);
      }
    });
    el.clearRecipientBtn.addEventListener("click", () => {
      el.contactSearch.value = "";
      el.clearRecipientBtn.classList.add("hidden");
      renderContactDropdown("");
      el.contactSearch.focus();
    });
    el.changeRecipientBtn.addEventListener("click", () => clearRecipient(true));
    el.manualNameInput.addEventListener("input", () => {
      if (state.selectedRecipient && state.selectedRecipient.isManual) {
        el.recipientNameDisplay.textContent = el.manualNameInput.value.trim() || state.selectedRecipient.display_phone;
        updatePreviewMeta();
      }
    });

    document.addEventListener("click", (e) => {
      if (!el.contactSearchWrap.contains(e.target)) el.contactDropdown.classList.add("hidden");
      if (!el.emojiPopover.contains(e.target) && !el.emojiToggleBtn.contains(e.target)) {
        el.emojiPopover.classList.add("hidden");
      }
    });

    // Schedule selectors & presets
    [el.scheduleDate, el.scheduleHour, el.scheduleMinute].forEach((n) => n.addEventListener("change", updatePreviewMeta));
    document.querySelectorAll(".chip[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.getAttribute("data-preset");
        const now = new Date();
        if (preset === "5m") now.setMinutes(now.getMinutes() + 5);
        else if (preset === "15m") now.setMinutes(now.getMinutes() + 15);
        else if (preset === "30m") now.setMinutes(now.getMinutes() + 30);
        else if (preset === "1h") now.setHours(now.getHours() + 1);
        else if (preset === "today20") {
          now.setHours(20, 0, 0, 0);
          if (now <= new Date()) now.setDate(now.getDate() + 1);
        } else if (preset === "tomorrow9") {
          now.setDate(now.getDate() + 1);
          now.setHours(9, 0, 0, 0);
        }
        setScheduleFromDate(now);
      });
    });

    // Attachments
    const openComposerPicker = () => {
      el.attachmentFileInput.value = "";
      el.attachmentFileInput.click();
    };
    el.attachFilesBtn.addEventListener("click", openComposerPicker);
    el.attachmentsDropTrigger.addEventListener("click", openComposerPicker);
    el.attachmentFileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length > 0) uploadFiles(e.target.files, "composer");
    });
    el.attachmentsGrid.addEventListener("click", (e) => {
      if (e.target.closest("#addMoreAttachmentsBtn")) {
        openComposerPicker();
        return;
      }
      const removeBtn = e.target.closest(".att-remove-btn");
      if (removeBtn) removeAttachment("composer", removeBtn.getAttribute("data-att-id"));
    });
    el.clearAttachmentsBtn.addEventListener("click", () => {
      const ids = state.composerAttachments.map((a) => a.id);
      state.composerAttachments = [];
      renderComposerAttachments();
      updatePreview();
      for (const id of ids) fetch(`/api/attachments/${id}`, { method: "DELETE", headers: apiHeaders() }).catch(() => {});
    });
    setupDropZone(el.editorDropZone, el.editorDropOverlay, "composer");

    el.messageInput.addEventListener("paste", (e) => {
      const files = e.clipboardData && e.clipboardData.files;
      if (files && files.length > 0) {
        e.preventDefault();
        uploadFiles(files, "composer");
      }
    });

    // Editor toolbar
    el.messageInput.addEventListener("input", updatePreview);
    document.querySelectorAll(".tool-btn[data-format]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fmt = btn.getAttribute("data-format");
        if (fmt === "bold") wrapSelection(el.messageInput, "*", "*");
        else if (fmt === "italic") wrapSelection(el.messageInput, "_", "_");
        else if (fmt === "strike") wrapSelection(el.messageInput, "~", "~");
        else if (fmt === "mono") wrapSelection(el.messageInput, "```", "```");
      });
    });
    el.emojiToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      el.emojiPopover.classList.toggle("hidden");
    });
    el.emojiTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".emoji-tab");
      if (!tab) return;
      state.activeEmojiCategory = tab.getAttribute("data-cat");
      renderEmojiPicker();
    });
    el.emojiGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".emoji-item");
      if (btn) insertAtCursor(el.messageInput, btn.getAttribute("data-emoji"));
    });
    el.pasteClipboardBtn.addEventListener("click", () => pasteFromMacClipboard(el.messageInput));
    el.clearMessageBtn.addEventListener("click", () => {
      el.messageInput.value = "";
      updatePreview();
      el.messageInput.focus();
    });

    // Submit
    el.messageForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitMessage(false);
    });
    el.sendNowBtn.addEventListener("click", () => submitMessage(true));

    // Tabs & Queue actions
    el.tabPending.addEventListener("click", () => switchTab("pending"));
    el.tabHistory.addEventListener("click", () => switchTab("history"));
    el.clearHistoryBtn.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/history/clear", { method: "POST", headers: apiHeaders() });
        if (res.ok) {
          showToast(t("toastHistoryCleared"), "info");
          await refreshMessages();
        }
      } catch {
        showToast(t("toastServerErr"), "error");
      }
    });

    const handleListClick = (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const id = btn.getAttribute("data-id");
      if (action === "toggle-expand") {
        if (state.expandedIds.has(id)) state.expandedIds.delete(id);
        else state.expandedIds.add(id);
        renderQueues();
      } else if (action === "edit") openEditModal(id);
      else if (action === "cancel") cancelScheduledMessage(id);
      else if (action === "delete") deleteHistoryMessage(id);
      else if (action === "reuse") reuseMessage(id);
    };
    el.pendingList.addEventListener("click", handleListClick);
    el.historyList.addEventListener("click", handleListClick);

    // Edit Modal
    el.closeEditModalBtn.addEventListener("click", closeEditModal);
    el.cancelEditModalBtn.addEventListener("click", closeEditModal);
    el.editModalBackdrop.addEventListener("click", (e) => {
      if (e.target === el.editModalBackdrop) closeEditModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.editModalBackdrop.classList.contains("hidden")) closeEditModal();
    });
    el.editForm.addEventListener("submit", saveEditModal);
    el.editPasteBtn.addEventListener("click", () => pasteFromMacClipboard(el.editMessage));
    el.editClearBtn.addEventListener("click", () => {
      el.editMessage.value = "";
      el.editMessage.focus();
    });
    el.editAttachBtn.addEventListener("click", () => {
      el.editAttachmentFileInput.value = "";
      el.editAttachmentFileInput.click();
    });
    el.editAttachmentFileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length > 0) uploadFiles(e.target.files, "edit");
    });
    el.editAttachmentsGrid.addEventListener("click", (e) => {
      const removeBtn = e.target.closest(".att-remove-btn");
      if (removeBtn) removeAttachment("edit", removeBtn.getAttribute("data-att-id"));
    });
    setupDropZone(el.editAttachmentsZone, null, "edit");
  }

  // -------------------------------------------------------------------------
  // Init
  // -------------------------------------------------------------------------
  function init() {
    populateTimeSelects(el.scheduleHour, el.scheduleMinute);
    populateTimeSelects(el.editHour, el.editMinute);
    setScheduleFromDate(new Date(Date.now() + 5 * 60000));

    bindEvents();
    applyLanguage(state.lang);
    updateCountdownsAndClock();

    loadInitialContactsStatus();
    refreshMessages();

    setInterval(updateCountdownsAndClock, 1000);
    setInterval(refreshMessages, 2000);
    setInterval(loadInitialContactsStatus, 30000);
  }

  init();
})();
