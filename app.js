/* Trip Checklist UI. All data stays in localStorage on this device. */
(function () {
  'use strict';
  const TC = window.TC;
  const KEY = 'trip-checklist-data';
  const THEME_KEY = 'trip-checklist-theme';
  const LANG_KEY = 'trip-checklist-lang';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (k, v) => I18N.t(k, v);
  const plural = (n, noun) => I18N.n(n, noun);

  /* ---------- icons (Lucide-style, 24×24 stroke) ---------- */
  const ICONS = {
    suitcase: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="m8.5 13.5 2.5 2.5 4.5-5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/>',
    pencil: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M9.9 4.24A9 9 0 0 1 12 4c6.5 0 10 7 10 7a13 13 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="m2 2 20 20"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
    copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    up: '<path d="m5 12 7-7 7 7M12 19V5"/>',
    down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1Z"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    restore: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
  };
  const icon = (name, cls) => '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>';

  /* ---------- storage ---------- */
  let storageWarned = false;
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* blocked */ }
    if (raw) {
      try { return TC.sanitizeState(JSON.parse(raw), []); } catch (e) {
        try { localStorage.setItem(KEY + '-unreadable-' + Date.now(), raw); } catch (e2) { /* ignore */ }
      }
    }
    return TC.emptyState();
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) {
      if (!storageWarned) { storageWarned = true; toast(L('save_failed')); }
      return false;
    }
  }
  /* Every normal save also tells Tuna Sync (Google Drive) that something changed. Pulls from Drive use persist(), so they never echo back. */
  function save() {
    const ok = persist();
    try { if (window.TunaSync) window.TunaSync.changed('trip-checklist'); } catch (e) { /* sync is optional */ }
    return ok;
  }
  /* ---------- language ---------- */
  function savedLang() { try { const l = localStorage.getItem(LANG_KEY); return I18N.LANGS.includes(l) ? l : 'auto'; } catch (e) { return 'auto'; } }
  function applyLang() {
    const l = savedLang() === 'auto' ? I18N.detect(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) : savedLang();
    I18N.setLang(l);
    document.documentElement.lang = l === 'pt' ? 'pt-PT' : 'en';
  }
  const locale = () => (I18N.getLang() === 'pt' ? 'pt-PT' : 'en-GB');
  applyLang();

  let state = load();
  if (TC.localizeStarters(state, I18N.getLang())) save();

  function setLanguage(l) {
    try { if (l === 'auto') localStorage.removeItem(LANG_KEY); else localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignore */ }
    applyLang();
    if (TC.localizeStarters(state, I18N.getLang())) save();
    render();
  }

  /* ---------- theme ---------- */
  const mqDark = window.matchMedia('(prefers-color-scheme: dark)');
  function savedTheme() { try { const t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : 'system'; } catch (e) { return 'system'; } }
  function effectiveTheme() { const t = savedTheme(); return t === 'system' ? (mqDark.matches ? 'dark' : 'light') : t; }
  function setTheme(t) {
    try { if (t === 'system') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ }
    if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    render();
  }
  mqDark.addEventListener && mqDark.addEventListener('change', () => render());

  /* ---------- ui state (not persisted) ---------- */
  const ui = { edit: false, addingIn: null, showAllBack: false, route: '', flash: new Set(), listening: null };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let rec = null;

  /* ---------- routing ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [view, id] = h.split('/');
    if (view === 'trip' && id) return { view: 'trip', id };
    if (view === 'template' && id) return { view: 'template', id };
    if (view === 'templates') return { view: 'templates' };
    if (view === 'archive') return { view: 'archive' };
    if (view === 'settings') return { view: 'settings' };
    return { view: 'trips' };
  }
  // after: tweak ui state once the new view has reset it (e.g. open edit mode on a new list)
  const go = (hash, after) => { ui.after = after || null; if (location.hash !== hash) location.hash = hash; render(); };

  const findTrip = id => state.trips.find(t => t.id === id);
  const findTpl = id => state.templates.find(t => t.id === id);
  const touch = obj => { obj.updatedAt = new Date().toISOString(); };

  /* ---------- mutations with undo ---------- */
  function commit(mutate, undoMsg, opts) {
    const before = undoMsg ? JSON.stringify(state) : null;
    mutate(state);
    save();
    render();
    if (undoMsg) {
      toast(undoMsg, {
        action: L('undo'),
        onAction() {
          state = JSON.parse(before); save();
          if (opts && opts.undoRoute) go(opts.undoRoute); else render();
          toast(L('undone'));
        },
      });
    }
  }

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(msg, opts) {
    opts = opts || {};
    const host = $('#toasts');
    host.innerHTML = '<div class="toast"><span class="msg">' + esc(msg) + '</span>' + (opts.action ? '<button type="button">' + esc(opts.action) + '</button>' : '') + '</div>';
    const btn = $('button', host);
    if (btn) btn.addEventListener('click', () => { host.innerHTML = ''; clearTimeout(toastTimer); opts.onAction(); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { host.innerHTML = ''; }, opts.action ? 7000 : 2600);
  }

  /* ---------- sheet (dialog) ---------- */
  const sheet = $('#sheet');
  let sheetClose = null;
  function openSheet({ title, body, foot, onMount, onClose, wide }) {
    // A fresh inner element per sheet, so listeners added in onMount never pile up on the dialog.
    sheet.innerHTML = '<div class="sheet-inner">' +
      '<div class="sheet-head"><h2 id="sheet-title">' + esc(title) + '</h2><button type="button" class="icon-btn" data-close aria-label="' + esc(L('close')) + '">' + icon('x') + '</button></div>' +
      '<div class="sheet-body">' + body + '</div>' + (foot ? '<div class="sheet-foot">' + foot + '</div>' : '') + '</div>';
    const inner = sheet.firstElementChild;
    sheet.style.maxWidth = wide ? '640px' : '';
    sheetClose = onClose || null;
    if (!sheet.open) sheet.showModal();
    $$('[data-close]', sheet).forEach(b => b.addEventListener('click', closeSheet));
    if (onMount) onMount(inner);
  }
  function closeSheet() { if (sheet.open) sheet.close(); }
  sheet.addEventListener('close', () => {
    if (sheet.open) return; // another sheet opened right after this one closed
    const f = sheetClose; sheetClose = null; sheet.innerHTML = ''; if (f) f();
  });
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

  /* ---------- helpers for lists ---------- */
  function tplItemCount(tpl) { return tpl.sections.reduce((n, s) => n + s.items.length, 0); }
  function nightsText(n) { return n == null ? '' : plural(n, 'night'); }
  function tripMeta(trip) {
    const n = TC.tripNights(trip);
    return [TC.formatDateRange(trip.start, trip.end), nightsText(n)].filter(Boolean).join(' · ');
  }
  function tripIcons(trip) {
    return trip.templateIds.map(id => (findTpl(id) || {}).icon).filter(Boolean).slice(0, 3).join('');
  }
  function sortTrips(list) {
    return list.slice().sort((a, b) => (a.start || '9999') < (b.start || '9999') ? -1 : (a.start || '9999') > (b.start || '9999') ? 1 : (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }

  /* ---------- top bar & tabs ---------- */
  const TABS = [
    { view: 'trips', hash: '#/', label: 'tab_trips', icon: 'suitcase' },
    { view: 'templates', hash: '#/templates', label: 'tab_templates', icon: 'layers' },
    { view: 'archive', hash: '#/archive', label: 'tab_archive', icon: 'archive' },
    { view: 'settings', hash: '#/settings', label: 'tab_settings', icon: 'sliders' },
  ];
  function themeBtn() {
    const dark = effectiveTheme() === 'dark';
    const label = esc(L(dark ? 'to_light' : 'to_dark'));
    return '<button type="button" class="icon-btn" data-act="theme" aria-label="' + label + '" title="' + label + '">' + icon(dark ? 'sun' : 'moon') + '</button>';
  }
  function hubLink() {
    const label = esc(L('all_tools'));
    return '<a class="icon-btn hub-link" href="https://afonsobranco.github.io/" aria-label="' + label + '" title="' + label + '">' + icon('grid') + '</a>';
  }
  function renderTopbar(r, extra) {
    const top = $('#topbar');
    if (extra) { top.innerHTML = '<div class="wrap">' + extra + '</div>'; return; }
    top.innerHTML = '<div class="wrap"><h1 class="brand"><span class="logo">' + icon('suitcase') + '</span>Trip Checklist</h1>' +
      '<nav class="desk-nav" aria-label="' + esc(L('nav_label')) + '">' + TABS.map(t => '<a href="' + t.hash + '"' + (t.view === r.view ? ' aria-current="page"' : '') + '>' + icon(t.icon) + esc(L(t.label)) + '</a>').join('') + '</nav>' +
      '<span data-tuna-sync></span>' + hubLink() + themeBtn() + '</div>';
    if (window.TunaSync && window.TunaSync.mount) window.TunaSync.mount();
  }
  function renderTabbar(r) {
    $('#tabbar').innerHTML = '<div class="wrap">' + TABS.map(t => '<a class="tab" href="' + t.hash + '"' + (t.view === r.view ? ' aria-current="page"' : '') + '>' + icon(t.icon) + '<span>' + esc(L(t.label)) + '</span></a>').join('') + '</div>';
    $('#tabbar').setAttribute('aria-label', L('nav_label'));
  }

  /* ---------- views ---------- */
  function viewTrips() {
    const active = sortTrips(state.trips.filter(t => !t.archived));
    let h = '<div class="wrap">';
    if (!active.length) {
      h += '<div class="empty"><div class="big">🧳</div><h3>' + L('no_trips') + '</h3><p>' + L('no_trips_p') + '</p>' +
        '<button type="button" class="btn primary" data-act="new-trip">' + icon('plus') + L('new_trip') + '</button></div>';
    } else {
      h += '<h2 class="h">' + L('current_trips') + '</h2><ul class="list">';
      for (const t of active) h += '<li>' + tripCard(t) + '</li>';
      h += '</ul>';
    }
    if (state.templates.length) {
      h += '<h2 class="h">' + L('quick_start') + '</h2><div class="quick">' +
        state.templates.map(t => '<button type="button" data-act="new-trip" data-tpl="' + esc(t.id) + '"><span aria-hidden="true">' + esc(t.icon || '🧳') + '</span>' + esc(t.name) + '</button>').join('') + '</div>';
    }
    h += privacyFooter() + '</div>';
    if (active.length) h += '<button type="button" class="fab" data-act="new-trip">' + icon('plus') + L('new_trip') + '</button>';
    return h;
  }

  function tripCard(t) {
    const p = TC.progress(t);
    const home = t.phase === 'back';
    const done = p.total && p.done === p.total;
    return '<a class="card trip-card' + (home ? ' home' : '') + '" href="#/trip/' + esc(t.id) + '">' +
      '<div class="top"><div class="grow"><p class="name">' + esc(t.name) + '</p><p class="meta">' + (esc(tripMeta(t)) || L('no_dates')) + '</p></div><span class="icons" aria-hidden="true">' + esc(tripIcons(t)) + '</span></div>' +
      '<div class="bar' + (home ? ' home' : '') + '"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="foot"><span class="chip ' + (home ? 'home' : 'accent') + '">' + icon(home ? 'home' : 'plane') + L(home ? 'coming_home' : 'going') + '</span>' +
      '<span>' + (done ? L('all_packed') : L('x_of_y_packed', { d: p.done, t: p.total })) + '</span></div></a>';
  }

  function privacyFooter() {
    return '<footer class="foot">' + L('privacy_footer') + ' <a href="#/settings">' + L('back_up') + '</a></footer>';
  }

  function viewTemplates() {
    let h = '<div class="wrap"><h2 class="h">' + L('packing_templates') + '</h2>';
    if (!state.templates.length) {
      h += '<div class="empty"><div class="big">🗂️</div><h3>' + L('no_templates') + '</h3><p>' + L('no_templates_p') + '</p></div>';
    } else {
      h += '<ul class="list">' + state.templates.map(t =>
        '<li><a class="card tpl-card" href="#/template/' + esc(t.id) + '"><span class="emo" aria-hidden="true">' + esc(t.icon || '🧳') + '</span>' +
        '<span class="grow"><p class="name">' + esc(t.name) + '</p><p class="meta">' + plural(t.sections.length, 'section') + ' · ' + plural(tplItemCount(t), 'item') + '</p></span>' + icon('right', 'chev') + '</a></li>').join('') + '</ul>';
    }
    h += '<p class="hint" style="margin-top:14px">' + L('tpl_hint') + '</p>';
    h += privacyFooter() + '</div><button type="button" class="fab" data-act="new-template">' + icon('plus') + L('new_template') + '</button>';
    return h;
  }

  function viewArchive() {
    const list = state.trips.filter(t => t.archived).sort((a, b) => (b.archivedAt || b.updatedAt || '').localeCompare(a.archivedAt || a.updatedAt || ''));
    let h = '<div class="wrap"><h2 class="h">' + L('past_trips') + '</h2>';
    if (!list.length) {
      h += '<div class="empty"><div class="big">🗄️</div><h3>' + L('nothing_archived') + '</h3><p>' + L('nothing_archived_p') + '</p></div>';
    } else {
      h += '<ul class="list">' + list.map(t => '<li>' + tripCard(t) + '</li>').join('') + '</ul>';
    }
    return h + privacyFooter() + '</div>';
  }

  function viewSettings() {
    const th = savedTheme();
    const n = state.trips.length; const tn = state.templates.length;
    let h = '<div class="wrap">';
    h += '<h2 class="h">' + L('your_data') + '</h2><div class="card privacy">' + icon('lock') + '<p><b>' + L('privacy_title') + '</b> ' + L('privacy_body') + (SR ? L('voice_privacy') : '') + '</p></div>';
    h += '<div class="card set" style="margin-top:10px">' +
      '<div class="line"><div class="txt"><b>' + L('export_backup') + '</b><span>' + L('export_sub', { a: plural(tn, 'template'), b: plural(n, 'trip') }) + '</span></div><button type="button" class="btn" data-act="export">' + icon('download') + L('export') + '</button></div>' +
      '<div class="line"><div class="txt"><b>' + L('import_backup') + '</b><span>' + L('import_sub') + '</span></div><button type="button" class="btn" data-act="import">' + icon('upload') + L('import') + '</button></div>' +
      '<div class="line"><div class="txt"><b>' + L('starters') + '</b><span>' + L('starters_sub') + '</span></div><button type="button" class="btn" data-act="restore-starters">' + icon('restore') + L('restore') + '</button></div>' +
      '<div class="line"><div class="txt"><b>' + L('delete_all') + '</b><span>' + L('delete_all_sub') + '</span></div><button type="button" class="btn danger" data-act="wipe">' + icon('trash') + L('delete') + '</button></div>' +
      '</div>';
    const lg = savedLang();
    h += '<h2 class="h">' + L('appearance') + '</h2><div class="card set"><div class="line wrap"><div class="txt"><b>' + L('theme') + '</b><span>' + L('theme_sub') + '</span></div>' +
      '<div class="seg" role="group" aria-label="' + esc(L('theme')) + '">' + ['system', 'light', 'dark'].map(t => '<button type="button" data-act="set-theme" data-theme="' + t + '" aria-pressed="' + (th === t) + '">' + L('th_' + t) + '</button>').join('') + '</div></div>' +
      '<div class="line wrap"><div class="txt"><b>' + L('language') + (I18N.getLang() === 'pt' ? ' · Language' : ' · Idioma') + '</b><span>' + L('language_sub') + '</span></div>' +
      '<div class="seg" role="group" aria-label="' + esc(L('language')) + '">' + [['auto', L('lang_auto')], ['en', 'English'], ['pt', 'Português']].map(([v, label]) => '<button type="button" data-act="set-lang" data-lang="' + v + '"' + (v === 'auto' ? '' : ' lang="' + (v === 'pt' ? 'pt-PT' : 'en') + '"') + ' aria-pressed="' + (lg === v) + '">' + esc(label) + '</button>').join('') + '</div></div></div>';
    h += '<h2 class="h">' + L('qty_rules') + '</h2><div class="card help"><p style="margin:0">' + L('qty_rules_p') + '</p><table>' +
      [['2', 'r_always2'], ['n + 1', 'r_n1'], ['n / 2', 'r_n2'], ['d', 'r_d'], ['max(2, n / 3)', 'r_max'], ['min(n, 7)', 'r_min']]
        .map(([r, d]) => '<tr><td><code>' + esc(r) + '</code></td><td>' + esc(L(d)) + '</td></tr>').join('') +
      '</table><p class="hint">' + L('qty_type_hint') + (SR ? ' ' + L('voice_hint') : '') + '</p></div>';
    h += '<footer class="foot">Trip Checklist · ' + L('footer_offline') + ' · <a href="https://github.com/afonsobranco/trip-checklist" rel="noopener">' + L('source') + '</a> · <a href="https://afonsobranco.github.io/">' + L('more_tools') + '</a></footer>';
    return h + '</div>';
  }

  /* ----- trip ----- */
  function viewTrip(trip) {
    const phase = trip.phase;
    const home = phase === 'back';
    const k = TC.tickKey(phase);
    const nights = TC.tripNights(trip);
    const p = TC.progress(trip);
    const hide = state.settings.hidePacked;
    const edit = ui.edit && !trip.archived;
    const scoped = home && TC.backScopeActive(trip);
    const needsNights = nights == null && trip.sections.some(s => s.items.some(it => TC.evalQty(it.qty, null).needsNights));

    let h = '<div class="wrap' + (home ? ' home' : '') + '">';
    if (trip.archived) {
      h += '<div class="banner">' + icon('archive') + '<span class="grow">' + L('archived_banner') + '</span>' +
        '<button type="button" class="btn" data-act="unarchive">' + L('restore') + '</button><button type="button" class="btn primary" data-act="duplicate">' + icon('copy') + L('duplicate') + '</button></div>';
    }
    h += '<div class="card summary">' +
      '<button type="button" class="when" data-act="edit-trip">' + icon('calendar') + '<span>' + (esc(tripMeta(trip)) || L('add_dates')) + '</span>' + icon('pencil') + '</button>' +
      '<div class="prog"><b>' + p.done + '</b><span class="muted">' + L(home ? 'of_items_home' : 'of_items_packed', { items: plural(p.total, 'item') }) + '</span><span class="pct">' + p.pct + '%</span></div>' +
      '<div class="bar' + (p.total && p.done === p.total ? ' done' : '') + '"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="seg" role="group" aria-label="' + esc(L('packing_pass')) + '">' +
      '<button type="button" data-act="phase" data-phase="out" aria-pressed="' + !home + '">' + icon('plane') + L('going') + '</button>' +
      '<button type="button" data-act="phase" data-phase="back" aria-pressed="' + home + '">' + icon('home') + L('coming_home') + '</button></div>';
    if (needsNights) h += '<div class="note">' + icon('info') + '<span>' + L('needs_nights') + ' <button type="button" class="linkish" data-act="edit-trip">' + L('add_dates_nights') + '</button></span></div>';
    if (home && p.done < p.total) h += '<div class="note">' + icon('home') + '<span>' + L('home_note') + (scoped ? L('home_note_scoped') : '') + '</span></div>';
    if (p.total && p.done === p.total) {
      h += home
        ? '<div class="note good">' + icon('check') + '<span>' + L('home_done') + '<br><button type="button" class="btn" data-act="save-back">' + icon('save') + L('save_to_tpl') + '</button> <button type="button" class="btn" data-act="archive">' + icon('archive') + L('archive_trip') + '</button></span></div>'
        : '<div class="note good">' + icon('check') + '<span>' + L('out_done') + '</span></div>';
    }
    h += '</div>';

    h += '<div id="sections">';
    trip.sections.forEach((s, si) => {
      const sp = p.sections[si];
      const collapsed = !edit && s.collapsed;
      const visible = s.items.filter(it => (TC.inScope(trip, it) || ui.showAllBack));
      const shown = edit ? s.items : visible.filter(it => !(hide && it[k] && TC.inScope(trip, it)));
      if (!edit && !visible.length && (trip.archived || (home && scoped))) return;
      h += '<section class="sec' + (edit ? ' edit' : '') + '" data-sid="' + esc(s.id) + '">';
      if (edit) {
        h += '<div class="sec-head"><button type="button" class="handle" data-drag="section" id="h-' + esc(s.id) + '" aria-label="' + esc(L('move_section', { name: s.name })) + '">' + icon('grip') + '</button>' +
          '<input class="in-sec" value="' + esc(s.name) + '" aria-label="' + esc(L('section_name')) + '" data-field="sec-name" maxlength="120">' +
          '<button type="button" class="icon-btn danger" data-act="del-sec" aria-label="' + esc(L('delete_section', { name: s.name })) + '">' + icon('trash') + '</button></div>';
      } else {
        const full = sp.total && sp.done === sp.total;
        h += '<h2 class="sec-head"><button type="button" class="sec-toggle" data-act="collapse" aria-expanded="' + !collapsed + '" aria-controls="items-' + esc(s.id) + '">' + icon('chev') +
          '<span class="nm">' + esc(s.name) + '</span><span class="cnt' + (full ? ' full' : '') + '">' + (full ? '✓ ' : '') + sp.done + '/' + sp.total + '</span></button></h2>' +
          '<div class="bar' + (home ? ' home' : '') + '"><i style="width:' + (sp.total ? Math.round(sp.done / sp.total * 100) : 0) + '%"></i></div>';
      }
      if (!collapsed) {
        h += '<ul class="items" id="items-' + esc(s.id) + '">' + shown.map(it => edit ? editRow(it, nights) : packRow(trip, it, k, nights)).join('') + '</ul>';
        if (!edit && hide && shown.length === 0 && visible.length) h += '<div class="all-packed">' + L('all_n_packed', { n: visible.length }) + '</div>';
        if (!trip.archived) h += addArea(s, edit);
      }
      h += '</section>';
    });
    h += '</div>';
    if (home && scoped) {
      const hidden = p.hidden;
      if (hidden) h += '<p class="hint" style="text-align:center;margin-top:16px">' + L(ui.showAllBack ? 'hidden_back_shown' : 'hidden_back_hidden', { items: plural(hidden, 'item') }) +
        ' <button type="button" class="linkish" data-act="toggle-all-back">' + L(ui.showAllBack ? 'hide_them' : 'show_them') + '</button></p>';
    }
    if (!trip.archived && edit) h += '<div style="margin-top:16px"><button type="button" class="btn block" data-act="add-sec">' + icon('plus') + L('add_section') + '</button></div>';
    if (!trip.sections.length && !edit) h += '<div class="empty"><p>' + L('list_empty') + '</p><button type="button" class="btn" data-act="edit-mode">' + icon('pencil') + L('add_sections') + '</button></div>';
    h += '</div>';

    // bottom action bar
    h += '<div class="actionbar"><div class="wrap">' +
      (edit
        ? '<button type="button" class="btn primary" data-act="edit-mode">' + icon('check') + '<span class="lbl">' + L('done_editing') + '</span></button>'
        : '<button type="button" class="btn" data-act="hide-packed" aria-pressed="' + hide + '" aria-label="' + esc(L(hide ? 'show_packed' : 'hide_packed')) + '">' + icon(hide ? 'eyeoff' : 'eye') +
            '<span class="lbl lbl-l">' + L(hide ? 'show_packed' : 'hide_packed') + '</span><span class="lbl lbl-s">' + L(hide ? 'show_packed_short' : 'hide_packed_short') + '</span></button>' +
          (trip.archived ? '' : '<button type="button" class="btn" data-act="edit-mode" aria-pressed="false">' + icon('pencil') + '<span class="lbl">' + L('edit') + '</span></button>') +
          '<button type="button" class="btn" data-act="share">' + icon('share') + '<span class="lbl">' + L('share') + '</span></button>') +
      '</div></div>';
    return h;
  }

  function qtyBadge(rule, nights) {
    const r = TC.evalQty(rule, nights);
    if (r.qty != null && (r.qty !== 1 || r.usesNights)) return '<span class="qty" aria-hidden="true">×' + r.qty + '</span>';
    if (r.needsNights) return '<span class="qty unknown" title="' + esc(L('qty_unknown_title')) + '">' + esc(TC.tidyRule(rule)) + '</span>';
    return '';
  }

  function qtyText(rule, nights) {
    const r = TC.evalQty(rule, nights);
    return r.qty != null && (r.qty !== 1 || r.usesNights) ? L('qty_needed', { n: r.qty }) : '';
  }

  function packRow(trip, it, k, nights) {
    const done = !!it[k];
    const out = !TC.inScope(trip, it);
    const oneOff = !(it.srcs || []).length;
    return '<li class="item' + (done ? ' done' : '') + (out ? ' out-of-scope' : '') + (ui.flash.has(it.id) ? ' flash' : '') + '" data-id="' + esc(it.id) + '">' +
      '<label class="check" data-longpress>' +
      '<input type="checkbox" class="tick" id="cb-' + esc(it.id) + '" data-act="tick" aria-label="' + esc(it.name + (qtyText(it.qty, nights) ? ', ' + qtyText(it.qty, nights) : '')) + '"' + (done ? ' checked' : '') + (trip.archived ? ' disabled' : '') + '>' +
      '<span class="nm">' + esc(it.name) + '</span>' + (oneOff ? '<span class="tag" title="' + esc(L('added_for_trip')) + '">' + L('tag_trip') + '</span>' : '') + qtyBadge(it.qty, nights) + '</label></li>';
  }

  function editRow(it, nights) {
    const r = TC.evalQty(it.qty, nights);
    const title = r.error ? r.error : (r.qty != null ? '= ' + r.qty : (r.needsNights ? L('needs_nights_short') : ''));
    return '<li class="item edit" data-id="' + esc(it.id) + '">' +
      '<button type="button" class="handle" data-drag="item" data-act="item-menu" id="h-' + esc(it.id) + '" aria-label="' + esc(L('move_item', { name: it.name })) + '">' + icon('grip') + '</button>' +
      '<input class="in-name" value="' + esc(it.name) + '" aria-label="' + esc(L('item_name')) + '" data-field="name" maxlength="120">' +
      '<input class="in-qty' + (r.error ? ' bad' : '') + '" value="' + esc(it.qty) + '" aria-label="' + esc(L('qty_for', { name: it.name })) + '" placeholder="1" data-field="qty" maxlength="120" title="' + esc(title) + '" autocapitalize="off" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="icon-btn danger" data-act="del-item" aria-label="' + esc(L('delete_x', { name: it.name })) + '">' + icon('trash') + '</button></li>';
  }

  function addArea(s, edit) {
    if (ui.addingIn === s.id) {
      return '<form class="add-form" data-act="add-item" data-sid="' + esc(s.id) + '">' +
        '<input class="input" name="item" id="add-' + esc(s.id) + '" placeholder="' + esc(ui.listening === s.id ? L('voice_listening') : L('add_to', { name: s.name })) + '" aria-label="' + esc(L('new_item_in', { name: s.name })) + '" autocomplete="off" enterkeyhint="done">' +
        micBtn(s) + '<button type="submit" class="btn primary" aria-label="' + esc(L('add')) + '">' + icon('plus') + '</button></form>';
    }
    return '<div class="add-row"><button type="button" class="add-btn" data-act="adding" data-sid="' + esc(s.id) + '">' + icon('plus') + L('add_item') + '</button>' + micBtn(s) + '</div>';
  }

  function micBtn(s) {
    if (!SR) return '';
    const on = ui.listening === s.id;
    return '<button type="button" class="mic' + (on ? ' on' : '') + '" data-act="voice" data-sid="' + esc(s.id) + '" aria-pressed="' + on + '" aria-label="' + esc(L(on ? 'voice_stop' : 'voice_add')) + '" title="' + esc(L(on ? 'voice_stop' : 'voice_add')) + '">' + icon('mic') + '</button>';
  }

  /* ----- template editor ----- */
  function viewTemplate(tpl) {
    let h = '<div class="wrap">';
    h += '<div class="tpl-head"><label class="field"><span>' + L('icon') + '</span><input class="input emo" value="' + esc(tpl.icon || '') + '" data-field="tpl-icon" maxlength="8" aria-label="' + esc(L('icon_label')) + '"></label>' +
      '<label class="field"><span>' + L('template_name') + '</span><input class="input" value="' + esc(tpl.name) + '" data-field="tpl-name" maxlength="120"></label></div>';
    h += '<p class="hint">' + L('tpl_edit_hint') + '</p>';
    h += '<div id="sections">';
    for (const s of tpl.sections) {
      h += '<section class="sec edit" data-sid="' + esc(s.id) + '"><div class="sec-head">' +
        '<button type="button" class="handle" data-drag="section" id="h-' + esc(s.id) + '" aria-label="' + esc(L('move_section', { name: s.name })) + '">' + icon('grip') + '</button>' +
        '<input class="in-sec" value="' + esc(s.name) + '" aria-label="' + esc(L('section_name')) + '" data-field="sec-name" maxlength="120">' +
        '<button type="button" class="icon-btn danger" data-act="del-sec" aria-label="' + esc(L('delete_section', { name: s.name })) + '">' + icon('trash') + '</button></div>' +
        '<ul class="items">' + s.items.map(it => editRow(it, 7)).join('') + '</ul>' + addArea(s, true) + '</section>';
    }
    h += '</div><div style="margin-top:16px"><button type="button" class="btn block" data-act="add-sec">' + icon('plus') + L('add_section') + '</button></div>';
    h += '</div><div class="actionbar"><div class="wrap">' +
      '<button type="button" class="btn primary" data-act="new-trip" data-tpl="' + esc(tpl.id) + '">' + icon('suitcase') + '<span class="lbl">' + L('start_a_trip') + '</span></button>' +
      '<button type="button" class="btn" data-act="share">' + icon('share') + '<span class="lbl">' + L('share') + '</span></button></div></div>';
    return h;
  }

  /* ---------- render ---------- */
  function render() {
    const r = route();
    const key = r.view + ':' + (r.id || '');
    const changed = key !== ui.route;
    if (changed) { ui.edit = false; ui.addingIn = null; ui.showAllBack = false; stopVoice(); }
    if (ui.after) { const f = ui.after; ui.after = null; f(); }
    ui.route = key;
    const activeId = document.activeElement && document.activeElement.id;
    const main = $('#main');
    let html = '';
    let detail = false;
    if (r.view === 'trip') {
      const trip = findTrip(r.id);
      if (!trip) { location.replace('#/'); return; }
      detail = true;
      document.title = trip.name + ' · Trip Checklist';
      renderTopbar(r, '<a class="icon-btn" href="' + (trip.archived ? '#/archive' : '#/') + '" aria-label="' + esc(L(trip.archived ? 'back_to_archive' : 'back_to_trips')) + '">' + icon('back') + '</a>' +
        '<h1 class="title">' + esc(trip.name) + '</h1>' + themeBtn() +
        '<button type="button" class="icon-btn" data-act="trip-menu" aria-label="' + esc(L('trip_options')) + '" aria-haspopup="dialog">' + icon('more') + '</button>');
      html = viewTrip(trip);
    } else if (r.view === 'template') {
      const tpl = findTpl(r.id);
      if (!tpl) { location.replace('#/templates'); return; }
      detail = true;
      document.title = L('template_title', { name: tpl.name }) + ' · Trip Checklist';
      renderTopbar(r, '<a class="icon-btn" href="#/templates" aria-label="' + esc(L('back_to_templates')) + '">' + icon('back') + '</a>' +
        '<h1 class="title">' + esc((tpl.icon ? tpl.icon + ' ' : '') + tpl.name) + '</h1>' + themeBtn() +
        '<button type="button" class="icon-btn" data-act="tpl-menu" aria-label="' + esc(L('template_options')) + '" aria-haspopup="dialog">' + icon('more') + '</button>');
      html = viewTemplate(tpl);
    } else {
      document.title = 'Trip Checklist';
      renderTopbar(r);
      html = r.view === 'templates' ? viewTemplates() : r.view === 'archive' ? viewArchive() : r.view === 'settings' ? viewSettings() : viewTrips();
    }
    document.body.classList.toggle('detail', detail);
    renderTabbar(r);
    main.innerHTML = html;
    ui.flash = new Set();
    if (changed) window.scrollTo(0, 0);
    if (activeId) {
      const el = document.getElementById(activeId);
      if (el && el !== document.activeElement) el.focus({ preventScroll: true });
    }
    if (ui.addingIn && !ui.listening) {
      const inp = document.getElementById('add-' + ui.addingIn);
      if (inp && document.activeElement !== inp && !activeId) inp.focus({ preventScroll: false });
    }
  }

  /* ---------- context: which list are we editing? ---------- */
  function ctx() {
    const r = route();
    if (r.view === 'trip') { const t = findTrip(r.id); return t ? { kind: 'trip', obj: t } : null; }
    if (r.view === 'template') { const t = findTpl(r.id); return t ? { kind: 'template', obj: t } : null; }
    return null;
  }
  function locate(obj, itemId) {
    for (let si = 0; si < obj.sections.length; si++) {
      const ii = obj.sections[si].items.findIndex(it => it.id === itemId);
      if (ii >= 0) return { si, ii, sec: obj.sections[si], item: obj.sections[si].items[ii] };
    }
    return null;
  }
  function newItem(kind, name, qty, phase) {
    return kind === 'trip'
      ? { id: TC.uid('i'), name, qty: qty || '', srcs: [], packed: false, back: false, added: phase === 'back' ? 'back' : 'out' }
      : { id: TC.uid('ti'), name, qty: qty || '' };
  }
  function moveItem(obj, itemId, dir) {
    const loc = locate(obj, itemId); if (!loc) return false;
    const { si, ii, sec } = loc;
    if (dir < 0 && ii > 0) { [sec.items[ii - 1], sec.items[ii]] = [sec.items[ii], sec.items[ii - 1]]; return true; }
    if (dir > 0 && ii < sec.items.length - 1) { [sec.items[ii + 1], sec.items[ii]] = [sec.items[ii], sec.items[ii + 1]]; return true; }
    const target = obj.sections[si + dir]; if (!target) return false;
    const [it] = sec.items.splice(ii, 1);
    if (dir < 0) target.items.push(it); else target.items.unshift(it);
    return true;
  }
  function moveSection(obj, sid, dir) {
    const i = obj.sections.findIndex(s => s.id === sid); const j = i + dir;
    if (i < 0 || j < 0 || j >= obj.sections.length) return false;
    [obj.sections[i], obj.sections[j]] = [obj.sections[j], obj.sections[i]];
    return true;
  }

  /* ---------- event handling ---------- */
  const main = $('#main');

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'FORM' || el.dataset.act === 'tick') return;
    if (suppressClick) { suppressClick = false; e.preventDefault(); return; }
    const act = el.dataset.act;
    const c = ctx();
    const secEl = el.closest('[data-sid]');
    const itemEl = el.closest('.item[data-id]');
    switch (act) {
      case 'theme': setTheme(effectiveTheme() === 'dark' ? 'light' : 'dark'); break;
      case 'set-theme': setTheme(el.dataset.theme); break;
      case 'set-lang': setLanguage(el.dataset.lang); break;
      case 'new-trip': newTripSheet(el.dataset.tpl ? [el.dataset.tpl] : []); break;
      case 'new-template': {
        const tpl = { id: TC.uid('tpl'), name: L('new_template_name'), icon: '🧳', sections: [{ id: TC.uid('ts'), name: L('clothes'), items: [] }], updatedAt: new Date().toISOString() };
        state.templates.push(tpl); save();
        go('#/template/' + tpl.id, () => { ui.addingIn = tpl.sections[0].id; });
        break;
      }
      case 'phase': if (c) commit(() => { c.obj.phase = el.dataset.phase; touch(c.obj); ui.showAllBack = false; }); break;
      case 'collapse': if (c) { const s = c.obj.sections.find(x => x.id === secEl.dataset.sid); s.collapsed = !s.collapsed; save(); render(); } break;
      case 'hide-packed': state.settings.hidePacked = !state.settings.hidePacked; save(); render(); break;
      case 'toggle-all-back': ui.showAllBack = !ui.showAllBack; render(); break;
      case 'edit-mode': ui.edit = !ui.edit; ui.addingIn = null; render(); break;
      case 'adding': ui.addingIn = secEl.dataset.sid; render(); { const inp = document.getElementById('add-' + ui.addingIn); if (inp) inp.focus(); } break;
      case 'del-item': if (c && itemEl) {
        const loc = locate(c.obj, itemEl.dataset.id);
        commit(() => { loc.sec.items.splice(loc.ii, 1); touch(c.obj); }, L('deleted_x', { name: loc.item.name }));
      } break;
      case 'del-sec': if (c && secEl) {
        const i = c.obj.sections.findIndex(s => s.id === secEl.dataset.sid); const s = c.obj.sections[i];
        commit(() => { c.obj.sections.splice(i, 1); touch(c.obj); }, s.items.length ? L('deleted_section_items', { name: s.name, items: plural(s.items.length, 'item') }) : L('deleted_section', { name: s.name }));
      } break;
      case 'add-sec': if (c) {
        const sec = c.kind === 'trip' ? { id: TC.uid('s'), name: L('new_section'), srcs: [], items: [] } : { id: TC.uid('ts'), name: L('new_section'), items: [] };
        commit(() => { c.obj.sections.push(sec); touch(c.obj); });
        const inp = $('[data-sid="' + sec.id + '"] .in-sec'); if (inp) { inp.focus(); inp.select(); }
      } break;
      case 'edit-trip': if (c) tripDetailsSheet(c.obj); break;
      case 'voice': if (ui.listening === secEl.dataset.sid) stopVoice(true); else startVoice(secEl.dataset.sid); break;
      case 'item-menu': if (c && itemEl) itemSheet(c, itemEl.dataset.id); break;
      case 'trip-menu': if (c) tripMenu(c.obj); break;
      case 'tpl-menu': if (c) tplMenu(c.obj); break;
      case 'share': if (c) shareSheet(c); break;
      case 'save-back': if (c) saveBackSheet(c.obj); break;
      case 'archive': if (c) archiveTrip(c.obj); break;
      case 'unarchive': if (c) commit(() => { c.obj.archived = false; delete c.obj.archivedAt; touch(c.obj); }, L('restored_current')); break;
      case 'duplicate': if (c) duplicate(c.obj); break;
      case 'export': exportBackup(); break;
      case 'import': $('#import-file').click(); break;
      case 'restore-starters': restoreStarters(); break;
      case 'wipe': wipeSheet(); break;
      default: break;
    }
  });

  // ticking
  main.addEventListener('change', e => {
    const el = e.target;
    const c = ctx(); if (!c) return;
    if (el.dataset.act === 'tick') {
      const loc = locate(c.obj, el.closest('.item').dataset.id); if (!loc) return;
      const k = TC.tickKey(c.obj.phase);
      loc.item[k] = el.checked; touch(c.obj);
      save(); render();
      const p = TC.progress(c.obj);
      if (el.checked && p.total && p.done === p.total) toast(L(c.obj.phase === 'back' ? 'home_all_packed' : 'all_packed_bang'));
      return;
    }
    const field = el.dataset.field;
    if (!field) return;
    const retitle = () => { const t = $('#topbar .title'); if (t) t.textContent = (c.obj.icon ? c.obj.icon + ' ' : '') + c.obj.name; };
    if (field === 'tpl-name') { const v = TC.cleanName(el.value); if (v) { c.obj.name = v; touch(c.obj); save(); retitle(); } else el.value = c.obj.name; return; }
    if (field === 'tpl-icon') { c.obj.icon = [...el.value.trim()].slice(0, 2).join(''); el.value = c.obj.icon; touch(c.obj); save(); retitle(); return; }
    if (field === 'sec-name') {
      const s = c.obj.sections.find(x => x.id === el.closest('[data-sid]').dataset.sid);
      const v = TC.cleanName(el.value); if (v) { s.name = v; touch(c.obj); save(); } else el.value = s.name;
      return;
    }
    const loc = locate(c.obj, el.closest('.item').dataset.id); if (!loc) return;
    if (field === 'name') {
      const v = TC.cleanName(el.value); if (v) { loc.item.name = v; touch(c.obj); save(); } else el.value = loc.item.name;
    } else if (field === 'qty') {
      const raw = el.value.trim();
      if (!raw || TC.isValidRule(raw)) {
        loc.item.qty = raw && !/^\d+$/.test(raw) ? TC.tidyRule(raw) : raw; touch(c.obj); save();
        el.value = loc.item.qty; el.classList.remove('bad');
        const r = TC.evalQty(loc.item.qty, c.kind === 'trip' ? TC.tripNights(c.obj) : 7);
        el.title = r.qty != null ? '= ' + r.qty : (r.needsNights ? L('needs_nights_short') : '');
      } else {
        el.classList.add('bad'); el.title = TC.evalQty(raw, 1).error || L('not_valid_rule');
        toast(L('bad_qty_toast', { q: raw }));
      }
    }
  });

  // live validation of qty fields
  main.addEventListener('input', e => {
    if (e.target.dataset.field === 'qty') e.target.classList.toggle('bad', !!e.target.value.trim() && !TC.isValidRule(e.target.value));
  });

  // add item
  main.addEventListener('submit', e => {
    const form = e.target.closest('form[data-act="add-item"]'); if (!form) return;
    e.preventDefault();
    const c = ctx(); if (!c) return;
    const inp = form.querySelector('input');
    const { name, qty } = TC.parseItemInput(inp.value);
    if (!name) { inp.focus(); return; }
    const sec = c.obj.sections.find(s => s.id === form.dataset.sid);
    const item = newItem(c.kind, name, qty, c.obj.phase);
    sec.items.push(item); touch(c.obj); ui.flash = new Set([item.id]); ui.addingIn = sec.id;
    save(); render();
    const again = document.getElementById('add-' + sec.id); if (again) again.focus();
  });

  main.addEventListener('keydown', e => {
    const t = e.target;
    if (t.matches('form[data-act="add-item"] input') && e.key === 'Escape') { ui.addingIn = null; render(); return; }
    if ((t.matches('.in-name, .in-sec, .in-qty')) && e.key === 'Enter') { e.preventDefault(); t.blur(); return; }
    if (t.matches('.handle') && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const c = ctx(); if (!c) return;
      const dir = e.key === 'ArrowUp' ? -1 : 1;
      const ok = t.dataset.drag === 'section' ? moveSection(c.obj, t.closest('[data-sid]').dataset.sid, dir) : moveItem(c.obj, t.closest('.item').dataset.id, dir);
      if (ok) { touch(c.obj); save(); render(); const h = document.getElementById(t.id); if (h) { h.focus(); h.scrollIntoView({ block: 'nearest' }); } }
    }
  });

  // close the add field when focus leaves it empty
  main.addEventListener('focusout', e => {
    const t = e.target;
    if (t.matches('form[data-act="add-item"] input') && !t.value.trim()) {
      setTimeout(() => {
        const a = document.activeElement;
        if (a && a.closest && a.closest('form[data-act="add-item"]')) return;
        if (sheet.open || ui.listening) return;
        if (ui.addingIn) { ui.addingIn = null; render(); }
      }, 150);
    }
  });

  /* ---------- long-press (pack mode) and drag (edit mode) ---------- */
  let suppressClick = false;
  let press = null;
  let drag = null;

  main.addEventListener('contextmenu', e => {
    const row = e.target.closest('[data-longpress]');
    if (!row) return;
    e.preventDefault();
    const c = ctx(); if (c && !c.obj.archived) itemSheet(c, row.closest('.item').dataset.id);
  });

  main.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    const row = e.target.closest('[data-longpress]');
    if (row && e.pointerType !== 'mouse') {
      const id = row.closest('.item').dataset.id;
      press = { x: e.clientX, y: e.clientY, timer: setTimeout(() => {
        press = null; suppressTick = true;
        if (navigator.vibrate) try { navigator.vibrate(12); } catch (err) { /* ignore */ }
        const c = ctx(); if (c && !c.obj.archived) itemSheet(c, id);
      }, 520) };
      return;
    }
    const h = e.target.closest('.handle');
    if (!h) return;
    const kind = h.dataset.drag;
    const el = kind === 'section' ? h.closest('.sec') : h.closest('.item');
    drag = { h, el, kind, y0: e.clientY, y: e.clientY, active: false, raf: 0 };
    try { h.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });

  let suppressTick = false;
  main.addEventListener('click', e => {
    if (suppressTick && e.target.closest('[data-longpress]')) { e.preventDefault(); suppressTick = false; }
  }, true);

  window.addEventListener('pointermove', e => {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) { clearTimeout(press.timer); press = null; }
    if (!drag) return;
    drag.y = e.clientY;
    if (!drag.active) {
      if (Math.abs(e.clientY - drag.y0) < 6) return;
      drag.active = true;
      drag.el.classList.add('dragging');
      document.body.classList.add('is-dragging');
      const loop = () => { if (!drag || !drag.active) return; autoScroll(); placeDragged(); drag.raf = requestAnimationFrame(loop); };
      drag.raf = requestAnimationFrame(loop);
    }
    placeDragged();
    e.preventDefault();
  }, { passive: false });

  function autoScroll() {
    const edge = 90; const y = drag.y; const H = window.innerHeight;
    if (y < edge) window.scrollBy(0, -Math.ceil((edge - y) / 6));
    else if (y > H - edge - 40) window.scrollBy(0, Math.ceil((y - (H - edge - 40)) / 6));
  }

  function placeDragged() {
    const y = drag.y;
    if (drag.kind === 'section') {
      const wrap = $('#sections');
      const others = $$('#sections > .sec').filter(s => s !== drag.el);
      let before = null;
      for (const s of others) { const r = s.getBoundingClientRect(); if (y < r.top + r.height / 2) { before = s; break; } }
      if (before) { if (drag.el.nextElementSibling !== before) wrap.insertBefore(drag.el, before); }
      else if (wrap.lastElementChild !== drag.el) wrap.appendChild(drag.el);
      return;
    }
    // items: pick the section under the pointer (or nearest), then the slot inside its list
    const secs = $$('#sections > .sec');
    let target = null;
    for (const s of secs) { const r = s.getBoundingClientRect(); if (y >= r.top && y <= r.bottom) { target = s; break; } }
    if (!target) {
      let best = Infinity;
      for (const s of secs) { const r = s.getBoundingClientRect(); const d = Math.min(Math.abs(y - r.top), Math.abs(y - r.bottom)); if (d < best) { best = d; target = s; } }
    }
    const list = target && $('.items', target); if (!list) return;
    const rows = $$('.item', list).filter(r => r !== drag.el);
    let before = null;
    for (const r of rows) { const b = r.getBoundingClientRect(); if (y < b.top + b.height / 2) { before = r; break; } }
    if (before) { if (drag.el.nextElementSibling !== before || drag.el.parentNode !== list) list.insertBefore(drag.el, before); }
    else if (list.lastElementChild !== drag.el) list.appendChild(drag.el);
  }

  function endDrag(cancelled) {
    if (press) { clearTimeout(press.timer); press = null; }
    if (!drag) return;
    const d = drag; drag = null;
    cancelAnimationFrame(d.raf);
    document.body.classList.remove('is-dragging');
    if (!d.active) return; // a plain tap: the click handler opens the item's options
    suppressClick = true; setTimeout(() => { suppressClick = false; }, 400);
    d.el.classList.remove('dragging');
    const c = ctx(); if (!c) return;
    if (cancelled) { render(); return; }
    drag = d; placeDragged(); drag = null;
    // read the new order from the DOM
    const secMap = new Map(c.obj.sections.map(s => [s.id, s]));
    const itemMap = new Map(); for (const s of c.obj.sections) for (const it of s.items) itemMap.set(it.id, it);
    const order = $$('#sections > .sec').map(sel => {
      const s = secMap.get(sel.dataset.sid);
      s.items = $$('.items > .item', sel).map(li => itemMap.get(li.dataset.id)).filter(Boolean);
      return s;
    });
    if (order.length === c.obj.sections.length) c.obj.sections = order;
    touch(c.obj); save(); render();
    const h = document.getElementById(d.h.id); if (h) h.focus({ preventScroll: true });
  }
  window.addEventListener('pointerup', () => endDrag(false));
  window.addEventListener('pointercancel', () => endDrag(true));

  /* ---------- voice input ---------- */
  function stopVoice(keepResult) {
    if (!rec) { ui.listening = null; return; }
    const r = rec;
    if (keepResult) { try { r.stop(); } catch (e) { /* ignore */ } return; } // onend adds what was heard
    rec = null; ui.listening = null;
    try { r.abort(); } catch (e) { /* ignore */ }
  }

  function startVoice(sid) {
    if (!SR) return;
    stopVoice();
    const r = new SR();
    r.lang = I18N.getLang() === 'pt' ? 'pt-PT' : 'en-GB';
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    let heard = '';
    r.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) heard += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      const inp = document.getElementById('add-' + sid);
      if (inp) inp.value = (heard + interim).trim();
    };
    r.onerror = e => {
      const key = { 'not-allowed': 'voice_blocked', 'service-not-allowed': 'voice_blocked', 'no-speech': 'voice_no_speech', network: 'voice_network', 'audio-capture': 'voice_no_mic' }[e.error];
      if (e.error !== 'aborted') toast(L(key || 'voice_failed'));
    };
    r.onend = () => {
      if (rec !== r) return; // replaced or aborted
      rec = null; ui.listening = null;
      const text = heard.trim();
      if (text) addSpoken(sid, text); else render();
    };
    rec = r; ui.listening = sid; ui.addingIn = sid;
    render();
    try { r.start(); } catch (e) { rec = null; ui.listening = null; render(); toast(L('voice_failed')); }
  }

  function addSpoken(sid, text) {
    const c = ctx(); if (!c) return;
    const sec = c.obj.sections.find(s => s.id === sid); if (!sec) { render(); return; }
    const items = TC.parseSpokenItems(text, I18N.getLang());
    const have = new Set(c.obj.sections.flatMap(s => s.items.map(i => TC.norm(i.name))));
    const fresh = items.filter(i => !have.has(TC.norm(i.name)));
    ui.addingIn = sid;
    if (!fresh.length) { render(); toast(items.length ? L('voice_already') : L('voice_nothing', { text })); return; }
    const made = fresh.map(i => newItem(c.kind, i.name, i.qty, c.obj.phase));
    ui.flash = new Set(made.map(i => i.id));
    commit(() => { sec.items.push(...made); touch(c.obj); },
      L('voice_added', { items: fresh.map(i => i.name + (i.qty ? ' ×' + TC.tidyRule(i.qty) : '')).join(', ') }) + (items.length > fresh.length ? L('voice_skipped', { n: items.length - fresh.length }) : ''));
  }

  /* ---------- sheets ---------- */
  function tplPickList(selected, type) {
    return '<ul class="pick">' + state.templates.map(t =>
      '<li><label><input type="' + (type || 'checkbox') + '" class="' + (type === 'radio' ? '' : 'tick') + '" name="tpl" value="' + esc(t.id) + '"' + (selected.includes(t.id) ? ' checked' : '') + '>' +
      '<span class="emo" aria-hidden="true">' + esc(t.icon || '🧳') + '</span><span class="t"><b>' + esc(t.name) + '</b><span>' + plural(tplItemCount(t), 'item') + '</span></span></label></li>').join('') + '</ul>';
  }

  function datesFields(trip) {
    const n = trip && Number.isFinite(trip.nights) ? trip.nights : '';
    return '<div class="grid3" style="margin-top:12px">' +
      '<label class="field"><span>' + L('date_from') + '</span><input class="input" type="date" name="start" value="' + esc(trip ? trip.start : '') + '"></label>' +
      '<label class="field"><span>' + L('date_to') + '</span><input class="input" type="date" name="end" value="' + esc(trip ? trip.end : '') + '"></label>' +
      '<label class="field"><span>' + L('nights') + '</span><input class="input" type="number" name="nights" min="0" max="365" inputmode="numeric" value="' + esc(n) + '" placeholder="' + esc(L('auto')) + '"></label></div>' +
      '<p class="hint" data-nights-hint></p>';
  }
  function wireDates(root, initialManual) {
    const start = $('[name=start]', root); const end = $('[name=end]', root); const nights = $('[name=nights]', root); const hint = $('[data-nights-hint]', root);
    let manual = !!initialManual;
    const upd = () => {
      const auto = TC.nightsBetween(start.value, end.value);
      if (start.value && end.value && auto == null) { hint.innerHTML = '<span class="err">' + L('end_before_start') + '</span>'; return; }
      if (!manual) nights.value = auto == null ? '' : auto;
      hint.textContent = manual && nights.value !== '' ? L('qty_use', { nights: plural(+nights.value, 'night') }) : (auto != null ? L('qty_scale', { nights: plural(auto, 'night') }) : L('qty_add_dates'));
    };
    nights.addEventListener('input', () => { manual = nights.value !== ''; upd(); });
    start.addEventListener('change', () => { if (start.value && (!end.value || end.value < start.value)) end.min = start.value; upd(); });
    end.addEventListener('change', upd);
    upd();
  }
  function readDates(root) {
    const start = $('[name=start]', root).value; const end = $('[name=end]', root).value; const nv = $('[name=nights]', root).value;
    const auto = TC.nightsBetween(start, end);
    let nights = nv === '' ? null : Math.max(0, Math.min(365, parseInt(nv, 10)));
    if (!Number.isFinite(nights)) nights = null;
    if (nights != null && nights === auto) nights = null; // follow the dates
    return { start, end, nights };
  }

  function newTripSheet(preselect) {
    openSheet({
      title: L('new_trip'),
      body: '<form id="nt" novalidate><label class="field"><span>' + L('trip_name') + '</span><input class="input" name="name" autocomplete="off" placeholder="' + esc(L('trip_name_ph')) + '"></label>' +
        datesFields(null) +
        '<h3 class="h" style="margin:18px 2px 8px;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)">' + L('pack_from') + '</h3>' +
        (state.templates.length ? tplPickList(preselect) : '<p class="muted">' + L('no_templates_yet') + '</p>') +
        '<p class="hint" id="nt-sum"></p></form>',
      foot: '<button type="button" class="btn" data-close>' + L('cancel') + '</button><button type="submit" form="nt" class="btn primary">' + icon('suitcase') + L('start_packing') + '</button>',
      onMount(root) {
        const form = $('#nt', root);
        wireDates(form);
        const name = $('[name=name]', form);
        const sum = () => {
          const ids = $$('[name=tpl]:checked', form).map(i => i.value);
          const tpls = ids.map(findTpl).filter(Boolean);
          const secs = TC.mergeTemplates(tpls);
          const count = secs.reduce((n, s) => n + s.items.length, 0);
          const raw = tpls.reduce((n, t) => n + tplItemCount(t), 0);
          $('#nt-sum', root).textContent = tpls.length
            ? L('merge_sum', { items: plural(count, 'item'), sections: plural(secs.length, 'section') }) + (raw > count ? L('merge_dups', { dups: plural(raw - count, 'duplicate') }) : '')
            : L('pick_templates');
          name.placeholder = tpls.length ? tpls.map(t => t.name).join(' + ') : L('trip_name_ph');
        };
        form.addEventListener('change', sum); sum();
        form.addEventListener('submit', e => {
          e.preventDefault();
          const d = readDates(form);
          if (d.start && d.end && TC.nightsBetween(d.start, d.end) == null) { $('[name=end]', form).focus(); return; }
          const tpls = $$('[name=tpl]:checked', form).map(i => findTpl(i.value)).filter(Boolean);
          const trip = TC.createTrip({ name: name.value, start: d.start, end: d.end, nights: d.nights, templates: tpls });
          state.trips.push(trip); save();
          closeSheet();
          go('#/trip/' + trip.id, tpls.length ? null : () => { ui.edit = true; });
        });
        setTimeout(() => name.focus(), 50);
      },
    });
  }

  function tripDetailsSheet(trip) {
    openSheet({
      title: L('trip_details'),
      body: '<form id="td" novalidate><label class="field"><span>' + L('trip_name') + '</span><input class="input" name="name" value="' + esc(trip.name) + '" autocomplete="off" maxlength="120"></label>' + datesFields(trip) + '</form>',
      foot: '<button type="button" class="btn" data-close>' + L('cancel') + '</button><button type="submit" form="td" class="btn primary">' + L('save') + '</button>',
      onMount(root) {
        const form = $('#td', root);
        wireDates(form, Number.isFinite(trip.nights));
        form.addEventListener('submit', e => {
          e.preventDefault();
          const d = readDates(form);
          if (d.start && d.end && TC.nightsBetween(d.start, d.end) == null) { $('[name=end]', form).focus(); return; }
          commit(() => { trip.name = TC.cleanName($('[name=name]', form).value) || trip.name; Object.assign(trip, d); touch(trip); });
          closeSheet();
        });
      },
    });
  }

  function menuItem(act, ic, label, sub, danger) {
    return '<li><button type="button" data-m="' + act + '"' + (danger ? ' class="danger"' : '') + '>' + icon(ic) + '<span>' + esc(label) + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</span></button></li>';
  }

  function tripMenu(trip) {
    const k = TC.tickKey(trip.phase);
    const ticks = trip.sections.reduce((n, s) => n + s.items.filter(it => it[k]).length, 0);
    const items = [
      menuItem('details', 'calendar', L('m_details')),
      trip.archived ? '' : menuItem('add-tpl', 'layers', L('m_add_tpl'), L('m_add_tpl_sub')),
      trip.archived ? '' : menuItem('reset', 'reset', L('m_reset'), ticks ? L(trip.phase === 'back' ? 'm_reset_home' : 'm_reset_going', { items: plural(ticks, 'item') }) : L('m_nothing_ticked')),
      menuItem('save-back', 'save', L('save_to_tpl'), L('m_save_back_sub')),
      menuItem('share', 'share', L('m_share')),
      '<hr>',
      trip.archived ? menuItem('unarchive', 'restore', L('m_restore')) : menuItem('archive', 'archive', L('archive_trip'), L('m_archive_sub')),
      menuItem('duplicate', 'copy', L('m_duplicate'), L('m_duplicate_sub')),
      menuItem('delete', 'trash', L('m_delete'), '', true),
    ].join('');
    openSheet({
      title: trip.name, body: '<ul class="menu">' + items + '</ul>',
      onMount(root) {
        root.addEventListener('click', e => {
          const b = e.target.closest('[data-m]'); if (!b) return;
          const m = b.dataset.m;
          closeSheet();
          if (m === 'details') tripDetailsSheet(trip);
          else if (m === 'add-tpl') addTemplateSheet(trip);
          else if (m === 'reset') { if (ticks) commit(() => { for (const s of trip.sections) for (const it of s.items) it[k] = false; touch(trip); }, L('unticked', { items: plural(ticks, 'item') })); }
          else if (m === 'save-back') saveBackSheet(trip);
          else if (m === 'share') shareSheet({ kind: 'trip', obj: trip });
          else if (m === 'archive') archiveTrip(trip);
          else if (m === 'unarchive') commit(() => { trip.archived = false; delete trip.archivedAt; touch(trip); }, L('restored_current'));
          else if (m === 'duplicate') duplicate(trip);
          else if (m === 'delete') {
            const back = '#/trip/' + trip.id;
            commit(s => { s.trips = s.trips.filter(t => t.id !== trip.id); }, L('deleted_x', { name: trip.name }), { undoRoute: back });
            go(trip.archived ? '#/archive' : '#/');
          }
        });
      },
    });
  }

  function archiveTrip(trip) {
    commit(() => { trip.archived = true; trip.archivedAt = new Date().toISOString(); touch(trip); }, L('archived_x', { name: trip.name }), { undoRoute: '#/trip/' + trip.id });
    go('#/');
  }

  function duplicate(trip) {
    const copy = TC.duplicateTrip(trip);
    state.trips.push(copy); save();
    go('#/trip/' + copy.id);
    toast(L('duplicated_dates'));
    tripDetailsSheet(copy);
  }

  function addTemplateSheet(trip) {
    openSheet({
      title: L('add_from_tpl'),
      body: '<p class="muted small" style="margin-top:0">' + L('add_from_tpl_p') + '</p>' + tplPickList([], 'radio'),
      foot: '<button type="button" class="btn" data-close>' + L('cancel') + '</button><button type="button" class="btn primary" id="at-go" disabled>' + L('add_items') + '</button>',
      onMount(root) {
        const goBtn = $('#at-go', root);
        root.addEventListener('change', () => { goBtn.disabled = !$('[name=tpl]:checked', root); });
        goBtn.addEventListener('click', () => {
          const tpl = findTpl($('[name=tpl]:checked', root).value);
          let added = 0;
          commit(() => { added = TC.addTemplateToTrip(trip, tpl); }, null);
          closeSheet();
          toast(added ? L('added_from', { items: plural(added, 'item'), name: tpl.name }) : L('all_already', { name: tpl.name }));
        });
      },
    });
  }

  function tplMenu(tpl) {
    openSheet({
      title: tpl.name,
      body: '<ul class="menu">' + [
        menuItem('trip', 'suitcase', L('t_start')),
        menuItem('dup', 'copy', L('t_dup')),
        menuItem('share', 'share', L('m_share')),
        '<hr>', menuItem('delete', 'trash', L('t_delete'), L('t_delete_sub'), true),
      ].join('') + '</ul>',
      onMount(root) {
        root.addEventListener('click', e => {
          const b = e.target.closest('[data-m]'); if (!b) return;
          const m = b.dataset.m; closeSheet();
          if (m === 'trip') newTripSheet([tpl.id]);
          else if (m === 'share') shareSheet({ kind: 'template', obj: tpl });
          else if (m === 'dup') {
            const c = TC.clone(tpl); c.id = TC.uid('tpl'); c.name = tpl.name + ' ' + L('copy_suffix'); delete c.starter;
            for (const s of c.sections) { s.id = TC.uid('ts'); for (const it of s.items) it.id = TC.uid('ti'); }
            commit(s => s.templates.push(c)); go('#/template/' + c.id); toast(L('duplicated_tpl'));
          } else if (m === 'delete') {
            commit(s => { s.templates = s.templates.filter(t => t.id !== tpl.id); }, L('deleted_tpl', { name: tpl.name }), { undoRoute: '#/template/' + tpl.id });
            go('#/templates');
          }
        });
      },
    });
  }

  function itemSheet(c, itemId) {
    const loc = locate(c.obj, itemId); if (!loc) return;
    const it = loc.item;
    const nights = c.kind === 'trip' ? TC.tripNights(c.obj) : null;
    openSheet({
      title: it.name,
      body: '<form id="is" novalidate><label class="field"><span>' + L('name') + '</span><input class="input" name="name" value="' + esc(it.name) + '" maxlength="120" autocomplete="off"></label>' +
        '<label class="field" style="margin-top:12px"><span>' + L('quantity') + '</span><input class="input" name="qty" value="' + esc(it.qty) + '" placeholder="' + esc(L('qty_ph')) + '" maxlength="120" autocapitalize="off" autocomplete="off" spellcheck="false"></label><p class="hint" id="is-q"></p>' +
        '<label class="field" style="margin-top:12px"><span>' + L('section') + '</span><select class="input" name="sec">' + c.obj.sections.map(s => '<option value="' + esc(s.id) + '"' + (s.id === loc.sec.id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></label>' +
        '<div class="grid2" style="margin-top:14px"><button type="button" class="btn" data-mv="-1">' + icon('up') + L('move_up') + '</button><button type="button" class="btn" data-mv="1">' + icon('down') + L('move_down') + '</button></div>' +
        '<button type="button" class="btn danger block" style="margin-top:10px" data-del>' + icon('trash') + L('delete_item') + '</button></form>',
      foot: '<button type="button" class="btn" data-close>' + L('cancel') + '</button><button type="submit" form="is" class="btn primary">' + L('save') + '</button>',
      onMount(root) {
        const form = $('#is', root); const q = $('[name=qty]', form); const qh = $('#is-q', root);
        const upd = () => {
          const v = q.value.trim(); const r = TC.evalQty(v, nights);
          q.classList.toggle('bad', !!r.error);
          qh.innerHTML = r.error ? '<span class="err">' + esc(r.error) + esc(L('qty_err_try')) + '</span>'
            : !v ? esc(L('qty_empty'))
              : r.needsNights ? esc(c.kind === 'trip' ? L('qty_add_nights') : L('qty_examples', { a: TC.evalQty(v, 3).qty, b: TC.evalQty(v, 7).qty }))
                : r.usesNights ? esc(L('qty_with', { nights: plural(nights, 'night'), q: r.qty })) : '';
        };
        q.addEventListener('input', upd); upd();
        $$('[data-mv]', root).forEach(b => b.addEventListener('click', () => {
          if (moveItem(c.obj, it.id, +b.dataset.mv)) { touch(c.obj); save(); render(); const l = locate(c.obj, it.id); $('[name=sec]', form).value = l.sec.id; }
        }));
        $('[data-del]', root).addEventListener('click', () => {
          closeSheet();
          const l = locate(c.obj, it.id);
          commit(() => { l.sec.items.splice(l.ii, 1); touch(c.obj); }, L('deleted_x', { name: it.name }));
        });
        form.addEventListener('submit', e => {
          e.preventDefault();
          const v = q.value.trim();
          if (v && !TC.isValidRule(v)) { q.focus(); return; }
          const name = TC.cleanName($('[name=name]', form).value) || it.name;
          const secId = $('[name=sec]', form).value;
          commit(() => {
            it.name = name; it.qty = v && !/^\d+$/.test(v) ? TC.tidyRule(v) : v;
            const l = locate(c.obj, it.id);
            if (l.sec.id !== secId) { l.sec.items.splice(l.ii, 1); c.obj.sections.find(s => s.id === secId).items.push(it); }
            touch(c.obj);
          });
          closeSheet();
        });
      },
    });
  }

  function shareSheet(c) {
    const isTrip = c.kind === 'trip';
    const go2 = (text, title) => shareText(text, title);
    if (!isTrip) { go2(TC.templateToText(c.obj), c.obj.name); return; }
    const p = TC.progress(c.obj);
    openSheet({
      title: L('share_list'),
      body: '<ul class="menu">' + menuItem('all', 'list', L('whole_list'), L('whole_list_sub', { d: p.done, t: p.total })) +
        menuItem('left', 'suitcase', L('left_to_pack'), plural(p.total - p.done, 'item')) + '</ul><p class="hint">' + L('share_hint') + '</p>',
      onMount(root) {
        root.addEventListener('click', e => {
          const b = e.target.closest('[data-m]'); if (!b) return;
          closeSheet();
          go2(TC.tripToText(c.obj, { onlyUnpacked: b.dataset.m === 'left' }), c.obj.name);
        });
      },
    });
  }

  async function shareText(text, title) {
    if (navigator.share && (!navigator.canShare || navigator.canShare({ text }))) {
      try { await navigator.share({ title, text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(text); toast(L('copied')); return; } catch (e) { /* fall through */ }
    openSheet({
      title: L('copy_list'),
      body: '<textarea class="input" style="min-height:300px;font-family:inherit" readonly>' + esc(text) + '</textarea><p class="hint">' + L('select_copy') + '</p>',
      onMount(root) { const ta = $('textarea', root); ta.focus(); ta.select(); },
    });
  }

  function saveBackSheet(trip) {
    const srcIds = trip.templateIds.filter(id => findTpl(id));
    const oneOffs = trip.sections.reduce((n, s) => n + s.items.filter(it => !(it.srcs || []).length).length, 0);
    const opts = srcIds.map(id => findTpl(id));
    const body = '<p class="muted small" style="margin-top:0">' + L('sb_intro') + '</p>' +
      '<ul class="pick">' + opts.map((t, i) => '<li><label><input type="radio" name="dest" value="' + esc(t.id) + '"' + (i === 0 ? ' checked' : '') + '><span class="emo" aria-hidden="true">' + esc(t.icon || '🧳') + '</span><span class="t"><b>' + esc(t.name) + '</b><span>' + L('sb_update') + '</span></span></label></li>').join('') +
      '<li><label><input type="radio" name="dest" value="__new"' + (opts.length ? '' : ' checked') + '><span class="emo" aria-hidden="true">✨</span><span class="t"><b>' + L('sb_new') + '</b><span>' + L('sb_new_sub') + '</span></span></label></li></ul>' +
      '<div id="sb-new" hidden style="margin-top:12px"><label class="field"><span>' + L('template_name') + '</span><input class="input" name="tname" value="' + esc(trip.name) + '" maxlength="120"></label></div>' +
      (oneOffs ? '<label class="checkline" id="sb-oneoff" style="margin-top:8px"><input type="checkbox" class="tick" name="oneoffs" checked><span>' + L('sb_include', { items: plural(oneOffs, 'item') }) + '</span></label>' : '') +
      '<div id="sb-diff"></div>';
    openSheet({
      title: L('save_to_tpl'), body,
      foot: '<button type="button" class="btn" data-close>' + L('cancel') + '</button><button type="button" class="btn primary" id="sb-go">' + icon('save') + L('save') + '</button>',
      onMount(root) {
        let plan = null;
        const upd = () => {
          const dest = $('[name=dest]:checked', root).value;
          $('#sb-new', root).hidden = dest !== '__new';
          const oo = $('#sb-oneoff', root); if (oo) oo.hidden = dest === '__new';
          const diff = $('#sb-diff', root); const btn = $('#sb-go', root);
          if (dest === '__new') { plan = null; diff.innerHTML = '<p class="hint">' + L('merge_sum', { items: plural(trip.sections.reduce((n, s) => n + s.items.length, 0), 'item'), sections: plural(trip.sections.length, 'section') }) + '.</p>'; btn.disabled = false; return; }
          plan = TC.planSaveBack(trip, findTpl(dest), { includeOneOffs: !!($('[name=oneoffs]', root) || {}).checked });
          btn.disabled = !plan.count;
          if (!plan.count) { diff.innerHTML = '<p class="note">' + icon('check') + '<span>' + L('sb_nochange') + '</span></p>'; return; }
          const li = (cls, k, txt) => '<li class="' + cls + '"><span class="k">' + k + '</span><span>' + txt + '</span></li>';
          const lines = [];
          plan.added.forEach(a => lines.push(li('add', '+', esc(a.name) + ' <span class="faint">' + esc(L('sb_in', { name: a.section })) + '</span>')));
          plan.newSections.forEach(n => lines.push(li('add', '+', esc(L('sb_section', { name: n })))));
          plan.removed.forEach(r => lines.push(li('rem', '−', esc(r.name) + ' <span class="faint">' + esc(L('sb_from', { name: r.section })) + '</span>')));
          plan.changed.forEach(ch => lines.push(li('chg', '~', (ch.from.name !== ch.to.name ? esc(ch.from.name) + ' → ' + esc(ch.to.name) : esc(ch.to.name)) +
            (TC.tidyRule(ch.from.qty) !== TC.tidyRule(ch.to.qty) ? ' <span class="faint">' + L('sb_qty') + ' ' + esc(ch.from.qty || '1') + ' → ' + esc(ch.to.qty || '1') + '</span>' : ''))));
          plan.renamedSections.forEach(r => lines.push(li('chg', '~', esc(L('sb_section', { name: r.from })) + ' → ' + esc(r.to))));
          if (plan.reordered) lines.push(li('chg', '↕', L('sb_order')));
          diff.innerHTML = '<h3 class="h" style="margin:16px 2px 4px">' + L('sb_changes') + '</h3><ul class="diff">' + lines.join('') + '</ul>';
        };
        root.addEventListener('change', upd); upd();
        $('#sb-go', root).addEventListener('click', () => {
          const dest = $('[name=dest]:checked', root).value;
          if (dest === '__new') {
            const tpl = TC.templateFromTrip(trip, $('[name=tname]', root).value);
            commit(s => s.templates.push(tpl), L('saved_as_tpl', { name: tpl.name }));
          } else if (plan) {
            const name = findTpl(dest).name;
            commit(s => TC.applySaveBack(s, trip.id, plan), L('updated_tpl', { name }));
          }
          closeSheet();
        });
      },
    });
  }

  /* ---------- backup ---------- */
  function exportBackup() {
    const data = JSON.stringify(TC.makeBackup(state), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trip-checklist-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(L('backup_downloaded'));
  }

  $('#import-file').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast(L('too_big')); return; }
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try { parsed = JSON.parse(String(reader.result)); } catch (err) { importPreview(file.name, { ok: false, errors: [L('not_json')] }); return; }
      importPreview(file.name, TC.validateBackup(parsed));
    };
    reader.onerror = () => toast(L('cant_read'));
    reader.readAsText(file);
  });

  function importPreview(name, v) {
    if (!v.ok) {
      openSheet({ title: L('cant_import'), body: '<p class="muted" style="margin-top:0">' + esc(name) + '</p><ul class="warnings">' + v.errors.slice(0, 8).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>', foot: '<button type="button" class="btn" data-close>' + L('ok') + '</button>' });
      return;
    }
    const s = v.summary;
    const when = s.exportedAt ? new Date(s.exportedAt) : null;
    openSheet({
      title: L('import_backup'),
      body: '<p class="muted small" style="margin-top:0">' + esc(name) + (when && !isNaN(when) ? esc(L('exported_at', { d: when.toLocaleString(locale()) })) : '') + '</p>' +
        '<div class="stat"><div><b>' + s.templates + '</b><span>' + L('st_templates') + '</span></div><div><b>' + s.trips + '</b><span>' + L('st_trips') + '</span></div><div><b>' + s.archived + '</b><span>' + L('st_archived') + '</span></div></div>' +
        (v.errors.length ? '<p class="small" style="margin:0">' + L('fixed_reading') + '</p><ul class="warnings">' + v.errors.slice(0, 6).map(x => '<li>' + esc(x) + '</li>').join('') + (v.errors.length > 6 ? '<li>' + L('and_more', { n: v.errors.length - 6 }) + '</li>' : '') + '</ul>' : '') +
        '<ul class="pick" style="margin-top:14px">' +
        '<li><label><input type="radio" name="mode" value="merge" checked><span class="t"><b>' + L('imp_merge') + '</b><span>' + L('imp_merge_sub') + '</span></span></label></li>' +
        '<li><label><input type="radio" name="mode" value="replace"><span class="t"><b>' + L('imp_replace') + '</b><span>' + L('imp_replace_sub', { a: plural(state.templates.length, 'template'), b: plural(state.trips.length, 'trip') }) + '</span></span></label></li></ul>',
      foot: '<button type="button" class="btn" data-close>' + L('cancel') + '</button><button type="button" class="btn primary" id="im-go">' + icon('upload') + L('import') + '</button>',
      onMount(root) {
        $('#im-go', root).addEventListener('click', () => {
          const mode = $('[name=mode]:checked', root).value;
          closeSheet();
          if (mode === 'replace') {
            commit(() => { state = v.state; if (TC.localizeStarters(state, I18N.getLang())) { /* keep starters in the current language */ } }, L('imported_replaced'));
          } else {
            const snap = JSON.stringify(state);
            const res = TC.mergeStates(state, v.state);
            state = res.state; save(); render();
            toast(L('imported_n', { lists: plural(res.added, 'list') }) + (res.skipped ? L('imported_skipped', { n: res.skipped }) : ''), {
              action: L('undo'), onAction() { state = JSON.parse(snap); save(); render(); toast(L('undone')); },
            });
          }
          go('#/');
        });
      },
    });
  }
  function restoreStarters() {
    const have = new Set(state.templates.map(t => t.id));
    const missing = TC.starterTemplates().filter(t => !have.has(t.id));
    if (!missing.length) { toast(L('starters_all_here')); return; }
    commit(s => { s.templates.push(...missing); }, L('restored_x', { names: missing.map(t => t.name).join(', ') }));
  }

  function wipeSheet() {
    openSheet({
      title: L('wipe_title'),
      body: '<p style="margin-top:0">' + L('wipe_body', { a: plural(state.trips.length, 'trip'), b: plural(state.templates.length, 'template') }) + '</p>',
      foot: '<button type="button" class="btn" data-close>' + L('cancel') + '</button><button type="button" class="btn primary" id="w-go" style="background:var(--danger);border-color:var(--danger);color:#fff">' + icon('trash') + L('wipe_go') + '</button>',
      onMount(root) {
        $('#w-go', root).addEventListener('click', () => {
          closeSheet();
          commit(() => { state = TC.emptyState(); }, L('wiped'));
        });
      },
    });
  }

  /* ---------- Drive sync (Tuna Sync) ---------- */
  function registerSync() {
    const ts = window.TunaSync;
    if (!ts || !ts.register) return; // the shared script is missing (offline first visit, blocked): the app works as before
    ts.register({
      app: 'trip-checklist', title: 'Trip Checklist', schemaVersion: TC.DATA_VERSION,
      locale: I18N.getLang() === 'pt' ? 'pt-PT' : undefined,
      // Same shape as the manual backup file (minus its export time), and the same validator (TC.sanitizeState) on the way back.
      exportData: () => TC.backupBody(state),
      importData: (d) => {
        state = d ? TC.sanitizeState(d, []) : TC.emptyState();
        persist();
        // The data under the screen was replaced: drop the old undo and any sheet that was editing the old copy.
        clearTimeout(toastTimer); $('#toasts').innerHTML = '';
        closeSheet();
        render();
      },
      clearData: () => { state = TC.emptyState(); persist(); clearTimeout(toastTimer); $('#toasts').innerHTML = ''; closeSheet(); render(); },
      isEmpty: (d) => {
        const x = d && d.data;
        if (!x || (x.trips || []).length) return false;
        const starters = TC.starterTemplates().map(t => t.id).sort().join();
        return (x.templates || []).every(t => t.starter) && (x.templates || []).map(t => t.id).sort().join() === starters;
      },
      summarize: (d) => {
        const x = (d && d.data) || {}; const trips = x.trips || [];
        return plural((x.templates || []).length, 'template') + ' · ' + plural(trips.filter(t => !t.archived).length, 'trip');
      },
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', registerSync); else registerSync();

  /* ---------- boot ---------- */
  window.addEventListener('hashchange', render);
  window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); render(); } });
  window.addEventListener('scroll', () => { $('#topbar').classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });
  render();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support unavailable */ }); });
  }
})();
