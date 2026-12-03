/* Trip Checklist UI. All data stays in localStorage on this device. */
(function () {
  'use strict';
  const TC = window.TC;
  const KEY = 'trip-checklist-data';
  const THEME_KEY = 'trip-checklist-theme';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));

  /* ---------- icons (Lucide-style, 24×24 stroke) ---------- */
  const ICONS = {
    suitcase: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="m8.5 13.5 2.5 2.5 4.5-5"/>',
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
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) {
      if (!storageWarned) { storageWarned = true; toast('Couldn’t save on this device (storage is full or blocked). Export a backup to be safe.'); }
      return false;
    }
  }
  let state = load();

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
  const ui = { edit: false, addingIn: null, showAllBack: false, route: '', flash: null };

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
        action: 'Undo',
        onAction() {
          state = JSON.parse(before); save();
          if (opts && opts.undoRoute) go(opts.undoRoute); else render();
          toast('Undone');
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
      '<div class="sheet-head"><h2 id="sheet-title">' + esc(title) + '</h2><button type="button" class="icon-btn" data-close aria-label="Close">' + icon('x') + '</button></div>' +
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
    { view: 'trips', hash: '#/', label: 'Trips', icon: 'suitcase' },
    { view: 'templates', hash: '#/templates', label: 'Templates', icon: 'layers' },
    { view: 'archive', hash: '#/archive', label: 'Archive', icon: 'archive' },
    { view: 'settings', hash: '#/settings', label: 'Settings', icon: 'sliders' },
  ];
  function themeBtn() {
    const dark = effectiveTheme() === 'dark';
    return '<button type="button" class="icon-btn" data-act="theme" aria-label="Switch to ' + (dark ? 'light' : 'dark') + ' mode" title="Switch to ' + (dark ? 'light' : 'dark') + ' mode">' + icon(dark ? 'sun' : 'moon') + '</button>';
  }
  function renderTopbar(r, extra) {
    const top = $('#topbar');
    if (extra) { top.innerHTML = '<div class="wrap">' + extra + '</div>'; return; }
    top.innerHTML = '<div class="wrap"><h1 class="brand"><span class="logo">' + icon('suitcase') + '</span>Trip Checklist</h1>' +
      '<nav class="desk-nav" aria-label="Sections">' + TABS.map(t => '<a href="' + t.hash + '"' + (t.view === r.view ? ' aria-current="page"' : '') + '>' + icon(t.icon) + t.label + '</a>').join('') + '</nav>' +
      themeBtn() + '</div>';
  }
  function renderTabbar(r) {
    $('#tabbar').innerHTML = '<div class="wrap">' + TABS.map(t => '<a class="tab" href="' + t.hash + '"' + (t.view === r.view ? ' aria-current="page"' : '') + '>' + icon(t.icon) + '<span>' + t.label + '</span></a>').join('') + '</div>';
  }

  /* ---------- views ---------- */
  function viewTrips() {
    const active = sortTrips(state.trips.filter(t => !t.archived));
    let h = '<div class="wrap">';
    if (!active.length) {
      h += '<div class="empty"><div class="big">🧳</div><h3>No trips yet</h3><p>Start a trip from one or more packing templates, then tick things off as they go in the bag.</p>' +
        '<button type="button" class="btn primary" data-act="new-trip">' + icon('plus') + 'New trip</button></div>';
    } else {
      h += '<h2 class="h">Current trips</h2><ul class="list">';
      for (const t of active) h += '<li>' + tripCard(t) + '</li>';
      h += '</ul>';
    }
    if (state.templates.length) {
      h += '<h2 class="h">Quick start from a template</h2><div class="quick">' +
        state.templates.map(t => '<button type="button" data-act="new-trip" data-tpl="' + esc(t.id) + '"><span aria-hidden="true">' + esc(t.icon || '🧳') + '</span>' + esc(t.name) + '</button>').join('') + '</div>';
    }
    h += privacyFooter() + '</div>';
    if (active.length) h += '<button type="button" class="fab" data-act="new-trip">' + icon('plus') + 'New trip</button>';
    return h;
  }

  function tripCard(t) {
    const p = TC.progress(t);
    const home = t.phase === 'back';
    const done = p.total && p.done === p.total;
    return '<a class="card trip-card' + (home ? ' home' : '') + '" href="#/trip/' + esc(t.id) + '">' +
      '<div class="top"><div class="grow"><p class="name">' + esc(t.name) + '</p><p class="meta">' + (esc(tripMeta(t)) || 'No dates') + '</p></div><span class="icons" aria-hidden="true">' + esc(tripIcons(t)) + '</span></div>' +
      '<div class="bar' + (home ? ' home' : '') + '"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="foot"><span class="chip ' + (home ? 'home' : 'accent') + '">' + icon(home ? 'home' : 'plane') + (home ? 'Coming home' : 'Going') + '</span>' +
      '<span>' + (done ? 'All packed' : p.done + ' of ' + p.total + ' packed') + '</span></div></a>';
  }

  function privacyFooter() {
    return '<footer class="foot">Your lists are stored only on this device. <a href="#/settings">Back up</a></footer>';
  }

  function viewTemplates() {
    let h = '<div class="wrap"><h2 class="h">Packing templates</h2>';
    if (!state.templates.length) {
      h += '<div class="empty"><div class="big">🗂️</div><h3>No templates</h3><p>Templates are reusable lists you start trips from.</p></div>';
    } else {
      h += '<ul class="list">' + state.templates.map(t =>
        '<li><a class="card tpl-card" href="#/template/' + esc(t.id) + '"><span class="emo" aria-hidden="true">' + esc(t.icon || '🧳') + '</span>' +
        '<span class="grow"><p class="name">' + esc(t.name) + '</p><p class="meta">' + plural(t.sections.length, 'section') + ' · ' + plural(tplItemCount(t), 'item') + '</p></span>' + icon('right', 'chev') + '</a></li>').join('') + '</ul>';
    }
    h += '<p class="hint" style="margin-top:14px">Quantities can scale with the trip: <code class="mono">n + 1</code> means nights plus one. See Settings for all the rules.</p>';
    h += privacyFooter() + '</div><button type="button" class="fab" data-act="new-template">' + icon('plus') + 'New template</button>';
    return h;
  }

  function viewArchive() {
    const list = state.trips.filter(t => t.archived).sort((a, b) => (b.archivedAt || b.updatedAt || '').localeCompare(a.archivedAt || a.updatedAt || ''));
    let h = '<div class="wrap"><h2 class="h">Past trips</h2>';
    if (!list.length) {
      h += '<div class="empty"><div class="big">🗄️</div><h3>Nothing archived yet</h3><p>When a trip is over, archive it from its menu. You can duplicate an archived trip to reuse the same list.</p></div>';
    } else {
      h += '<ul class="list">' + list.map(t => '<li>' + tripCard(t) + '</li>').join('') + '</ul>';
    }
    return h + privacyFooter() + '</div>';
  }

  function viewSettings() {
    const th = savedTheme();
    const n = state.trips.length; const tn = state.templates.length;
    let h = '<div class="wrap">';
    h += '<h2 class="h">Your data</h2><div class="card privacy">' + icon('lock') + '<p><b>Everything stays on this device.</b> Trips and templates are saved in this browser only, with no account and no server. Clearing site data removes them, so export a backup now and then (and before switching phones).</p></div>';
    h += '<div class="card set" style="margin-top:10px">' +
      '<div class="line"><div class="txt"><b>Export backup</b><span>' + plural(tn, 'template') + ', ' + plural(n, 'trip') + ' as a JSON file</span></div><button type="button" class="btn" data-act="export">' + icon('download') + 'Export</button></div>' +
      '<div class="line"><div class="txt"><b>Import backup</b><span>Preview first, then replace or add to what’s here</span></div><button type="button" class="btn" data-act="import">' + icon('upload') + 'Import</button></div>' +
      '<div class="line"><div class="txt"><b>Starter templates</b><span>Bring back built-in templates you deleted</span></div><button type="button" class="btn" data-act="restore-starters">' + icon('restore') + 'Restore</button></div>' +
      '<div class="line"><div class="txt"><b>Delete everything</b><span>Removes all trips and templates from this device</span></div><button type="button" class="btn danger" data-act="wipe">' + icon('trash') + 'Delete</button></div>' +
      '</div>';
    h += '<h2 class="h">Appearance</h2><div class="card set"><div class="line wrap"><div class="txt"><b>Theme</b><span>System follows your device setting</span></div>' +
      '<div class="seg" role="group" aria-label="Theme">' + ['system', 'light', 'dark'].map(t => '<button type="button" data-act="set-theme" data-theme="' + t + '" aria-pressed="' + (th === t) + '">' + t[0].toUpperCase() + t.slice(1) + '</button>').join('') + '</div></div></div>';
    h += '<h2 class="h">Quantity rules</h2><div class="card help"><p style="margin:0">Give a template item a number or a rule. Rules use <code>n</code> for nights and <code>d</code> for days (nights + 1), and always round up.</p><table>' +
      [['2', 'Always 2'], ['n + 1', 'One per night, plus a spare'], ['n / 2', 'One for every two nights'], ['d', 'One per day'], ['max(2, n / 3)', 'At least 2, more on long trips'], ['min(n, 7)', 'One per night, at most 7']]
        .map(([r, d]) => '<tr><td><code>' + esc(r) + '</code></td><td>' + esc(d) + '</td></tr>').join('') +
      '</table><p class="hint">When adding an item you can type <code>Socks x3</code> or <code>Underwear x n+1</code>.</p></div>';
    h += '<footer class="foot">Trip Checklist · works offline · <a href="https://github.com/afonsobranco/trip-checklist" rel="noopener">Source</a> · <a href="https://afonsobranco.github.io/">More tools</a></footer>';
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
      h += '<div class="banner">' + icon('archive') + '<span class="grow">This trip is archived.</span>' +
        '<button type="button" class="btn" data-act="unarchive">Restore</button><button type="button" class="btn primary" data-act="duplicate">' + icon('copy') + 'Duplicate</button></div>';
    }
    h += '<div class="card summary">' +
      '<button type="button" class="when" data-act="edit-trip">' + icon('calendar') + '<span>' + (esc(tripMeta(trip)) || 'Add dates') + '</span>' + icon('pencil') + '</button>' +
      '<div class="prog"><b>' + p.done + '</b><span class="muted">of ' + plural(p.total, 'item') + ' ' + (home ? 'packed to come home' : 'packed') + '</span><span class="pct">' + p.pct + '%</span></div>' +
      '<div class="bar' + (p.total && p.done === p.total ? ' done' : '') + '"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="seg" role="group" aria-label="Packing pass">' +
      '<button type="button" data-act="phase" data-phase="out" aria-pressed="' + !home + '">' + icon('plane') + 'Going</button>' +
      '<button type="button" data-act="phase" data-phase="back" aria-pressed="' + home + '">' + icon('home') + 'Coming home</button></div>';
    if (needsNights) h += '<div class="note">' + icon('info') + '<span>Some quantities depend on the number of nights. <button type="button" class="linkish" data-act="edit-trip">Add dates or nights</button></span></div>';
    if (home && p.done < p.total) h += '<div class="note">' + icon('home') + '<span>Packing to come home: ticks start fresh, the list stays the same.' + (scoped ? ' Only what you packed on the way out is listed.' : '') + '</span></div>';
    if (p.total && p.done === p.total) {
      h += home
        ? '<div class="note good">' + icon('check') + '<span>Nothing left behind. Have a good trip home!<br><button type="button" class="btn" data-act="save-back">' + icon('save') + 'Save changes to template</button> <button type="button" class="btn" data-act="archive">' + icon('archive') + 'Archive trip</button></span></div>'
        : '<div class="note good">' + icon('check') + '<span>All packed. When it’s time to leave, switch to <b>Coming home</b>.</span></div>';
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
        h += '<div class="sec-head"><button type="button" class="handle" data-drag="section" id="h-' + esc(s.id) + '" aria-label="Move section ' + esc(s.name) + ' (drag, or use arrow keys)">' + icon('grip') + '</button>' +
          '<input class="in-sec" value="' + esc(s.name) + '" aria-label="Section name" data-field="sec-name" maxlength="120">' +
          '<button type="button" class="icon-btn danger" data-act="del-sec" aria-label="Delete section ' + esc(s.name) + '">' + icon('trash') + '</button></div>';
      } else {
        const full = sp.total && sp.done === sp.total;
        h += '<h2 class="sec-head"><button type="button" class="sec-toggle" data-act="collapse" aria-expanded="' + !collapsed + '" aria-controls="items-' + esc(s.id) + '">' + icon('chev') +
          '<span class="nm">' + esc(s.name) + '</span><span class="cnt' + (full ? ' full' : '') + '">' + (full ? '✓ ' : '') + sp.done + '/' + sp.total + '</span></button></h2>' +
          '<div class="bar' + (home ? ' home' : '') + '"><i style="width:' + (sp.total ? Math.round(sp.done / sp.total * 100) : 0) + '%"></i></div>';
      }
      if (!collapsed) {
        h += '<ul class="items" id="items-' + esc(s.id) + '">' + shown.map(it => edit ? editRow(it, nights) : packRow(trip, it, k, nights)).join('') + '</ul>';
        if (!edit && hide && shown.length === 0 && visible.length) h += '<div class="all-packed">All ' + visible.length + ' packed ✓</div>';
        if (!trip.archived) h += addArea(s, edit);
      }
      h += '</section>';
    });
    h += '</div>';
    if (home && scoped) {
      const hidden = p.hidden;
      if (hidden) h += '<p class="hint" style="text-align:center;margin-top:16px">' + plural(hidden, 'item') + ' you didn’t pack on the way out ' + (ui.showAllBack ? 'shown, not counted.' : (hidden === 1 ? 'is' : 'are') + ' hidden.') +
        ' <button type="button" class="linkish" data-act="toggle-all-back">' + (ui.showAllBack ? 'Hide them' : 'Show them') + '</button></p>';
    }
    if (!trip.archived && edit) h += '<div style="margin-top:16px"><button type="button" class="btn block" data-act="add-sec">' + icon('plus') + 'Add section</button></div>';
    if (!trip.sections.length && !edit) h += '<div class="empty"><p>This list is empty.</p><button type="button" class="btn" data-act="edit-mode">' + icon('pencil') + 'Add sections</button></div>';
    h += '</div>';

    // bottom action bar
    h += '<div class="actionbar"><div class="wrap">' +
      (edit
        ? '<button type="button" class="btn primary" data-act="edit-mode">' + icon('check') + '<span class="lbl">Done editing</span></button>'
        : '<button type="button" class="btn" data-act="hide-packed" aria-pressed="' + hide + '">' + icon(hide ? 'eyeoff' : 'eye') + '<span class="lbl">' + (hide ? 'Show packed' : 'Hide packed') + '</span></button>' +
          (trip.archived ? '' : '<button type="button" class="btn" data-act="edit-mode" aria-pressed="false">' + icon('pencil') + '<span class="lbl">Edit</span></button>') +
          '<button type="button" class="btn" data-act="share">' + icon('share') + '<span class="lbl">Share</span></button>') +
      '</div></div>';
    return h;
  }

  function qtyBadge(rule, nights) {
    const r = TC.evalQty(rule, nights);
    if (r.qty != null && (r.qty !== 1 || r.usesNights)) return '<span class="qty" aria-hidden="true">×' + r.qty + '</span>';
    if (r.needsNights) return '<span class="qty unknown" title="Add nights to work this out">' + esc(TC.tidyRule(rule)) + '</span>';
    return '';
  }

  function qtyText(rule, nights) {
    const r = TC.evalQty(rule, nights);
    return r.qty != null && (r.qty !== 1 || r.usesNights) ? r.qty + ' needed' : '';
  }

  function packRow(trip, it, k, nights) {
    const done = !!it[k];
    const out = !TC.inScope(trip, it);
    const oneOff = !(it.srcs || []).length;
    return '<li class="item' + (done ? ' done' : '') + (out ? ' out-of-scope' : '') + (ui.flash === it.id ? ' flash' : '') + '" data-id="' + esc(it.id) + '">' +
      '<label class="check" data-longpress>' +
      '<input type="checkbox" class="tick" id="cb-' + esc(it.id) + '" data-act="tick" aria-label="' + esc(it.name + (qtyText(it.qty, nights) ? ', ' + qtyText(it.qty, nights) : '')) + '"' + (done ? ' checked' : '') + (trip.archived ? ' disabled' : '') + '>' +
      '<span class="nm">' + esc(it.name) + '</span>' + (oneOff ? '<span class="tag" title="Added just for this trip">trip</span>' : '') + qtyBadge(it.qty, nights) + '</label></li>';
  }

  function editRow(it, nights) {
    const r = TC.evalQty(it.qty, nights);
    const title = r.error ? r.error : (r.qty != null ? '= ' + r.qty : (r.needsNights ? 'Needs nights' : ''));
    return '<li class="item edit" data-id="' + esc(it.id) + '">' +
      '<button type="button" class="handle" data-drag="item" data-act="item-menu" id="h-' + esc(it.id) + '" aria-label="Move ' + esc(it.name) + ' (drag, use arrow keys, or press for options)">' + icon('grip') + '</button>' +
      '<input class="in-name" value="' + esc(it.name) + '" aria-label="Item name" data-field="name" maxlength="120">' +
      '<input class="in-qty' + (r.error ? ' bad' : '') + '" value="' + esc(it.qty) + '" aria-label="Quantity or rule for ' + esc(it.name) + '" placeholder="1" data-field="qty" maxlength="120" title="' + esc(title) + '" autocapitalize="off" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="icon-btn danger" data-act="del-item" aria-label="Delete ' + esc(it.name) + '">' + icon('trash') + '</button></li>';
  }

  function addArea(s, edit) {
    if (ui.addingIn === s.id) {
      return '<form class="add-form" data-act="add-item" data-sid="' + esc(s.id) + '">' +
        '<input class="input" name="item" id="add-' + esc(s.id) + '" placeholder="Add to ' + esc(s.name) + ' (e.g. Socks x3)" aria-label="New item in ' + esc(s.name) + '" autocomplete="off" enterkeyhint="done">' +
        '<button type="submit" class="btn primary" aria-label="Add">' + icon('plus') + '</button></form>';
    }
    return '<button type="button" class="add-btn" data-act="adding" data-sid="' + esc(s.id) + '">' + icon('plus') + 'Add item' + (edit ? '' : '') + '</button>';
  }

  /* ----- template editor ----- */
  function viewTemplate(tpl) {
    let h = '<div class="wrap">';
    h += '<div class="tpl-head"><label class="field"><span>Icon</span><input class="input emo" value="' + esc(tpl.icon || '') + '" data-field="tpl-icon" maxlength="8" aria-label="Template icon (an emoji)"></label>' +
      '<label class="field"><span>Template name</span><input class="input" value="' + esc(tpl.name) + '" data-field="tpl-name" maxlength="120"></label></div>';
    h += '<p class="hint">Changes save as you go. Quantities: a number, or a rule like <code class="mono">n + 1</code> (nights + 1).</p>';
    h += '<div id="sections">';
    for (const s of tpl.sections) {
      h += '<section class="sec edit" data-sid="' + esc(s.id) + '"><div class="sec-head">' +
        '<button type="button" class="handle" data-drag="section" id="h-' + esc(s.id) + '" aria-label="Move section ' + esc(s.name) + ' (drag, or use arrow keys)">' + icon('grip') + '</button>' +
        '<input class="in-sec" value="' + esc(s.name) + '" aria-label="Section name" data-field="sec-name" maxlength="120">' +
        '<button type="button" class="icon-btn danger" data-act="del-sec" aria-label="Delete section ' + esc(s.name) + '">' + icon('trash') + '</button></div>' +
        '<ul class="items">' + s.items.map(it => editRow(it, 7)).join('') + '</ul>' + addArea(s, true) + '</section>';
    }
    h += '</div><div style="margin-top:16px"><button type="button" class="btn block" data-act="add-sec">' + icon('plus') + 'Add section</button></div>';
    h += '</div><div class="actionbar"><div class="wrap">' +
      '<button type="button" class="btn primary" data-act="new-trip" data-tpl="' + esc(tpl.id) + '">' + icon('suitcase') + '<span class="lbl">Start a trip</span></button>' +
      '<button type="button" class="btn" data-act="share">' + icon('share') + '<span class="lbl">Share</span></button></div></div>';
    return h;
  }

  /* ---------- render ---------- */
  function render() {
    const r = route();
    const key = r.view + ':' + (r.id || '');
    const changed = key !== ui.route;
    if (changed) { ui.edit = false; ui.addingIn = null; ui.showAllBack = false; }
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
      renderTopbar(r, '<a class="icon-btn" href="' + (trip.archived ? '#/archive' : '#/') + '" aria-label="Back to ' + (trip.archived ? 'archive' : 'trips') + '">' + icon('back') + '</a>' +
        '<h1 class="title">' + esc(trip.name) + '</h1>' + themeBtn() +
        '<button type="button" class="icon-btn" data-act="trip-menu" aria-label="Trip options" aria-haspopup="dialog">' + icon('more') + '</button>');
      html = viewTrip(trip);
    } else if (r.view === 'template') {
      const tpl = findTpl(r.id);
      if (!tpl) { location.replace('#/templates'); return; }
      detail = true;
      document.title = tpl.name + ' template · Trip Checklist';
      renderTopbar(r, '<a class="icon-btn" href="#/templates" aria-label="Back to templates">' + icon('back') + '</a>' +
        '<h1 class="title">' + esc((tpl.icon ? tpl.icon + ' ' : '') + tpl.name) + '</h1>' + themeBtn() +
        '<button type="button" class="icon-btn" data-act="tpl-menu" aria-label="Template options" aria-haspopup="dialog">' + icon('more') + '</button>');
      html = viewTemplate(tpl);
    } else {
      document.title = 'Trip Checklist';
      renderTopbar(r);
      html = r.view === 'templates' ? viewTemplates() : r.view === 'archive' ? viewArchive() : r.view === 'settings' ? viewSettings() : viewTrips();
    }
    document.body.classList.toggle('detail', detail);
    renderTabbar(r);
    main.innerHTML = html;
    ui.flash = null;
    if (changed) window.scrollTo(0, 0);
    if (activeId) {
      const el = document.getElementById(activeId);
      if (el && el !== document.activeElement) el.focus({ preventScroll: true });
    }
    if (ui.addingIn) {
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
      case 'new-trip': newTripSheet(el.dataset.tpl ? [el.dataset.tpl] : []); break;
      case 'new-template': {
        const tpl = { id: TC.uid('tpl'), name: 'New template', icon: '🧳', sections: [{ id: TC.uid('ts'), name: 'Clothes', items: [] }], updatedAt: new Date().toISOString() };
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
        commit(() => { loc.sec.items.splice(loc.ii, 1); touch(c.obj); }, 'Deleted “' + loc.item.name + '”');
      } break;
      case 'del-sec': if (c && secEl) {
        const i = c.obj.sections.findIndex(s => s.id === secEl.dataset.sid); const s = c.obj.sections[i];
        commit(() => { c.obj.sections.splice(i, 1); touch(c.obj); }, 'Deleted section “' + s.name + '”' + (s.items.length ? ' (' + plural(s.items.length, 'item') + ')' : ''));
      } break;
      case 'add-sec': if (c) {
        const sec = c.kind === 'trip' ? { id: TC.uid('s'), name: 'New section', srcs: [], items: [] } : { id: TC.uid('ts'), name: 'New section', items: [] };
        commit(() => { c.obj.sections.push(sec); touch(c.obj); });
        const inp = $('[data-sid="' + sec.id + '"] .in-sec'); if (inp) { inp.focus(); inp.select(); }
      } break;
      case 'edit-trip': if (c) tripDetailsSheet(c.obj); break;
      case 'item-menu': if (c && itemEl) itemSheet(c, itemEl.dataset.id); break;
      case 'trip-menu': if (c) tripMenu(c.obj); break;
      case 'tpl-menu': if (c) tplMenu(c.obj); break;
      case 'share': if (c) shareSheet(c); break;
      case 'save-back': if (c) saveBackSheet(c.obj); break;
      case 'archive': if (c) archiveTrip(c.obj); break;
      case 'unarchive': if (c) commit(() => { c.obj.archived = false; delete c.obj.archivedAt; touch(c.obj); }, 'Restored to current trips'); break;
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
      if (el.checked && p.total && p.done === p.total) toast(c.obj.phase === 'back' ? 'Everything packed to come home' : 'All packed!');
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
        el.title = r.qty != null ? '= ' + r.qty : (r.needsNights ? 'Needs nights' : '');
      } else {
        el.classList.add('bad'); el.title = TC.evalQty(raw, 1).error || 'Not a valid rule';
        toast('“' + raw + '” isn’t a valid quantity. Try 2, n + 1 or n / 2.');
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
    sec.items.push(item); touch(c.obj); ui.flash = item.id; ui.addingIn = sec.id;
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
        if (sheet.open) return;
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

  /* ---------- sheets ---------- */
  function tplPickList(selected, type) {
    return '<ul class="pick">' + state.templates.map(t =>
      '<li><label><input type="' + (type || 'checkbox') + '" class="' + (type === 'radio' ? '' : 'tick') + '" name="tpl" value="' + esc(t.id) + '"' + (selected.includes(t.id) ? ' checked' : '') + '>' +
      '<span class="emo" aria-hidden="true">' + esc(t.icon || '🧳') + '</span><span class="t"><b>' + esc(t.name) + '</b><span>' + plural(tplItemCount(t), 'item') + '</span></span></label></li>').join('') + '</ul>';
  }

  function datesFields(trip) {
    const n = trip && Number.isFinite(trip.nights) ? trip.nights : '';
    return '<div class="grid3" style="margin-top:12px">' +
      '<label class="field"><span>From</span><input class="input" type="date" name="start" value="' + esc(trip ? trip.start : '') + '"></label>' +
      '<label class="field"><span>To</span><input class="input" type="date" name="end" value="' + esc(trip ? trip.end : '') + '"></label>' +
      '<label class="field"><span>Nights</span><input class="input" type="number" name="nights" min="0" max="365" inputmode="numeric" value="' + esc(n) + '" placeholder="auto"></label></div>' +
      '<p class="hint" data-nights-hint></p>';
  }
  function wireDates(root, initialManual) {
    const start = $('[name=start]', root); const end = $('[name=end]', root); const nights = $('[name=nights]', root); const hint = $('[data-nights-hint]', root);
    let manual = !!initialManual;
    const upd = () => {
      const auto = TC.nightsBetween(start.value, end.value);
      if (start.value && end.value && auto == null) { hint.innerHTML = '<span class="err">The end date is before the start date.</span>'; return; }
      if (!manual) nights.value = auto == null ? '' : auto;
      hint.textContent = manual && nights.value !== '' ? 'Quantities use ' + plural(+nights.value, 'night') + '.' : (auto != null ? 'Quantities scale to ' + plural(auto, 'night') + '.' : 'Add dates or nights to scale quantities like “n + 1”.');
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
      title: 'New trip',
      body: '<form id="nt" novalidate><label class="field"><span>Trip name</span><input class="input" name="name" autocomplete="off" placeholder="e.g. Algarve with friends"></label>' +
        datesFields(null) +
        '<h3 class="h" style="margin:18px 2px 8px;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)">Pack from templates</h3>' +
        (state.templates.length ? tplPickList(preselect) : '<p class="muted">No templates yet. The trip will start empty.</p>') +
        '<p class="hint" id="nt-sum"></p></form>',
      foot: '<button type="button" class="btn" data-close>Cancel</button><button type="submit" form="nt" class="btn primary">' + icon('suitcase') + 'Start packing</button>',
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
            ? plural(count, 'item') + ' in ' + plural(secs.length, 'section') + (raw > count ? ' (' + (raw - count) + ' duplicates merged)' : '')
            : 'Pick one or more templates, or start with an empty list.';
          name.placeholder = tpls.length ? tpls.map(t => t.name).join(' + ') : 'e.g. Algarve with friends';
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
      title: 'Trip details',
      body: '<form id="td" novalidate><label class="field"><span>Trip name</span><input class="input" name="name" value="' + esc(trip.name) + '" autocomplete="off" maxlength="120"></label>' + datesFields(trip) + '</form>',
      foot: '<button type="button" class="btn" data-close>Cancel</button><button type="submit" form="td" class="btn primary">Save</button>',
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
      menuItem('details', 'calendar', 'Name, dates and nights'),
      trip.archived ? '' : menuItem('add-tpl', 'layers', 'Add items from a template', 'Merged in without duplicates'),
      trip.archived ? '' : menuItem('reset', 'reset', 'Reset ticks', ticks ? 'Untick ' + plural(ticks, 'item') + (trip.phase === 'back' ? ' for coming home' : ' for going') : 'Nothing ticked yet'),
      menuItem('save-back', 'save', 'Save changes to template', 'So the next trip starts with this list'),
      menuItem('share', 'share', 'Share as text'),
      '<hr>',
      trip.archived ? menuItem('unarchive', 'restore', 'Restore to current trips') : menuItem('archive', 'archive', 'Archive trip', 'Keep it under Archive'),
      menuItem('duplicate', 'copy', 'Duplicate trip', 'Same list, nothing ticked'),
      menuItem('delete', 'trash', 'Delete trip', '', true),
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
          else if (m === 'reset') { if (ticks) commit(() => { for (const s of trip.sections) for (const it of s.items) it[k] = false; touch(trip); }, 'Unticked ' + plural(ticks, 'item')); }
          else if (m === 'save-back') saveBackSheet(trip);
          else if (m === 'share') shareSheet({ kind: 'trip', obj: trip });
          else if (m === 'archive') archiveTrip(trip);
          else if (m === 'unarchive') commit(() => { trip.archived = false; delete trip.archivedAt; touch(trip); }, 'Restored to current trips');
          else if (m === 'duplicate') duplicate(trip);
          else if (m === 'delete') {
            const back = '#/trip/' + trip.id;
            commit(s => { s.trips = s.trips.filter(t => t.id !== trip.id); }, 'Deleted “' + trip.name + '”', { undoRoute: back });
            go(trip.archived ? '#/archive' : '#/');
          }
        });
      },
    });
  }

  function archiveTrip(trip) {
    commit(() => { trip.archived = true; trip.archivedAt = new Date().toISOString(); touch(trip); }, 'Archived “' + trip.name + '”', { undoRoute: '#/trip/' + trip.id });
    go('#/');
  }

  function duplicate(trip) {
    const copy = TC.duplicateTrip(trip);
    state.trips.push(copy); save();
    go('#/trip/' + copy.id);
    toast('Duplicated. Set the new dates.');
    tripDetailsSheet(copy);
  }

  function addTemplateSheet(trip) {
    openSheet({
      title: 'Add from a template',
      body: '<p class="muted small" style="margin-top:0">Items already on this trip are skipped.</p>' + tplPickList([], 'radio'),
      foot: '<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn primary" id="at-go" disabled>Add items</button>',
      onMount(root) {
        const goBtn = $('#at-go', root);
        root.addEventListener('change', () => { goBtn.disabled = !$('[name=tpl]:checked', root); });
        goBtn.addEventListener('click', () => {
          const tpl = findTpl($('[name=tpl]:checked', root).value);
          let added = 0;
          commit(() => { added = TC.addTemplateToTrip(trip, tpl); }, null);
          closeSheet();
          toast(added ? 'Added ' + plural(added, 'item') + ' from ' + tpl.name : 'Everything from ' + tpl.name + ' was already on the list');
        });
      },
    });
  }

  function tplMenu(tpl) {
    openSheet({
      title: tpl.name,
      body: '<ul class="menu">' + [
        menuItem('trip', 'suitcase', 'Start a trip with this template'),
        menuItem('dup', 'copy', 'Duplicate template'),
        menuItem('share', 'share', 'Share as text'),
        '<hr>', menuItem('delete', 'trash', 'Delete template', 'Trips made from it are not affected', true),
      ].join('') + '</ul>',
      onMount(root) {
        root.addEventListener('click', e => {
          const b = e.target.closest('[data-m]'); if (!b) return;
          const m = b.dataset.m; closeSheet();
          if (m === 'trip') newTripSheet([tpl.id]);
          else if (m === 'share') shareSheet({ kind: 'template', obj: tpl });
          else if (m === 'dup') {
            const c = TC.clone(tpl); c.id = TC.uid('tpl'); c.name = tpl.name + ' (copy)'; delete c.starter;
            for (const s of c.sections) { s.id = TC.uid('ts'); for (const it of s.items) it.id = TC.uid('ti'); }
            commit(s => s.templates.push(c)); go('#/template/' + c.id); toast('Duplicated template');
          } else if (m === 'delete') {
            commit(s => { s.templates = s.templates.filter(t => t.id !== tpl.id); }, 'Deleted template “' + tpl.name + '”', { undoRoute: '#/template/' + tpl.id });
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
      body: '<form id="is" novalidate><label class="field"><span>Name</span><input class="input" name="name" value="' + esc(it.name) + '" maxlength="120" autocomplete="off"></label>' +
        '<label class="field" style="margin-top:12px"><span>Quantity</span><input class="input" name="qty" value="' + esc(it.qty) + '" placeholder="e.g. 2 or n + 1" maxlength="120" autocapitalize="off" autocomplete="off" spellcheck="false"></label><p class="hint" id="is-q"></p>' +
        '<label class="field" style="margin-top:12px"><span>Section</span><select class="input" name="sec">' + c.obj.sections.map(s => '<option value="' + esc(s.id) + '"' + (s.id === loc.sec.id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></label>' +
        '<div class="grid2" style="margin-top:14px"><button type="button" class="btn" data-mv="-1">' + icon('up') + 'Move up</button><button type="button" class="btn" data-mv="1">' + icon('down') + 'Move down</button></div>' +
        '<button type="button" class="btn danger block" style="margin-top:10px" data-del>' + icon('trash') + 'Delete item</button></form>',
      foot: '<button type="button" class="btn" data-close>Cancel</button><button type="submit" form="is" class="btn primary">Save</button>',
      onMount(root) {
        const form = $('#is', root); const q = $('[name=qty]', form); const qh = $('#is-q', root);
        const upd = () => {
          const v = q.value.trim(); const r = TC.evalQty(v, nights);
          q.classList.toggle('bad', !!r.error);
          qh.innerHTML = r.error ? '<span class="err">' + esc(r.error) + '. Try 2, n + 1, n / 2 or max(2, n / 3).</span>'
            : !v ? 'Leave empty for just one. Rules use n for nights.'
              : r.needsNights ? (c.kind === 'trip' ? 'Add nights to the trip to work this out.' : 'With 3 nights: ' + TC.evalQty(v, 3).qty + ', with 7 nights: ' + TC.evalQty(v, 7).qty + '.')
                : r.usesNights ? 'With ' + plural(nights, 'night') + ': ' + r.qty + '.' : '';
        };
        q.addEventListener('input', upd); upd();
        $$('[data-mv]', root).forEach(b => b.addEventListener('click', () => {
          if (moveItem(c.obj, it.id, +b.dataset.mv)) { touch(c.obj); save(); render(); const l = locate(c.obj, it.id); $('[name=sec]', form).value = l.sec.id; }
        }));
        $('[data-del]', root).addEventListener('click', () => {
          closeSheet();
          const l = locate(c.obj, it.id);
          commit(() => { l.sec.items.splice(l.ii, 1); touch(c.obj); }, 'Deleted “' + it.name + '”');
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
      title: 'Share list',
      body: '<ul class="menu">' + menuItem('all', 'list', 'Whole list', 'With ticks, ' + p.done + ' of ' + p.total + ' packed') +
        menuItem('left', 'suitcase', 'Only what’s left to pack', plural(p.total - p.done, 'item')) + '</ul><p class="hint">Sends plain text, for example to a travel partner. Uses your phone’s share menu where available, otherwise copies it.</p>',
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
    try { await navigator.clipboard.writeText(text); toast('List copied. Paste it anywhere.'); return; } catch (e) { /* fall through */ }
    openSheet({
      title: 'Copy the list',
      body: '<textarea class="input" style="min-height:300px;font-family:inherit" readonly>' + esc(text) + '</textarea><p class="hint">Select all and copy.</p>',
      onMount(root) { const ta = $('textarea', root); ta.focus(); ta.select(); },
    });
  }

  function saveBackSheet(trip) {
    const srcIds = trip.templateIds.filter(id => findTpl(id));
    const oneOffs = trip.sections.reduce((n, s) => n + s.items.filter(it => !(it.srcs || []).length).length, 0);
    const opts = srcIds.map(id => findTpl(id));
    const body = '<p class="muted small" style="margin-top:0">Update a template with this trip’s list (names, quantities, order, deletions), so the next trip starts better. Ticks are not saved.</p>' +
      '<ul class="pick">' + opts.map((t, i) => '<li><label><input type="radio" name="dest" value="' + esc(t.id) + '"' + (i === 0 ? ' checked' : '') + '><span class="emo" aria-hidden="true">' + esc(t.icon || '🧳') + '</span><span class="t"><b>' + esc(t.name) + '</b><span>Update this template</span></span></label></li>').join('') +
      '<li><label><input type="radio" name="dest" value="__new"' + (opts.length ? '' : ' checked') + '><span class="emo" aria-hidden="true">✨</span><span class="t"><b>New template</b><span>Save the whole list as a new template</span></span></label></li></ul>' +
      '<div id="sb-new" hidden style="margin-top:12px"><label class="field"><span>Template name</span><input class="input" name="tname" value="' + esc(trip.name) + '" maxlength="120"></label></div>' +
      (oneOffs ? '<label class="checkline" id="sb-oneoff" style="margin-top:8px"><input type="checkbox" class="tick" name="oneoffs" checked><span>Include ' + plural(oneOffs, 'item') + ' added just for this trip</span></label>' : '') +
      '<div id="sb-diff"></div>';
    openSheet({
      title: 'Save changes to template', body,
      foot: '<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn primary" id="sb-go">' + icon('save') + 'Save</button>',
      onMount(root) {
        let plan = null;
        const upd = () => {
          const dest = $('[name=dest]:checked', root).value;
          $('#sb-new', root).hidden = dest !== '__new';
          const oo = $('#sb-oneoff', root); if (oo) oo.hidden = dest === '__new';
          const diff = $('#sb-diff', root); const btn = $('#sb-go', root);
          if (dest === '__new') { plan = null; diff.innerHTML = '<p class="hint">' + plural(trip.sections.reduce((n, s) => n + s.items.length, 0), 'item') + ' in ' + plural(trip.sections.length, 'section') + '.</p>'; btn.disabled = false; return; }
          plan = TC.planSaveBack(trip, findTpl(dest), { includeOneOffs: !!($('[name=oneoffs]', root) || {}).checked });
          btn.disabled = !plan.count;
          if (!plan.count) { diff.innerHTML = '<p class="note">' + icon('check') + '<span>No changes: the template already matches this trip.</span></p>'; return; }
          const li = (cls, k, txt) => '<li class="' + cls + '"><span class="k">' + k + '</span><span>' + txt + '</span></li>';
          const lines = [];
          plan.added.forEach(a => lines.push(li('add', '+', esc(a.name) + ' <span class="faint">in ' + esc(a.section) + '</span>')));
          plan.newSections.forEach(n => lines.push(li('add', '+', 'Section ' + esc(n))));
          plan.removed.forEach(r => lines.push(li('rem', '−', esc(r.name) + ' <span class="faint">from ' + esc(r.section) + '</span>')));
          plan.changed.forEach(ch => lines.push(li('chg', '~', (ch.from.name !== ch.to.name ? esc(ch.from.name) + ' → ' + esc(ch.to.name) : esc(ch.to.name)) +
            (TC.tidyRule(ch.from.qty) !== TC.tidyRule(ch.to.qty) ? ' <span class="faint">qty ' + esc(ch.from.qty || '1') + ' → ' + esc(ch.to.qty || '1') + '</span>' : ''))));
          plan.renamedSections.forEach(r => lines.push(li('chg', '~', 'Section ' + esc(r.from) + ' → ' + esc(r.to))));
          if (plan.reordered) lines.push(li('chg', '↕', 'New order'));
          diff.innerHTML = '<h3 class="h" style="margin:16px 2px 4px">Changes</h3><ul class="diff">' + lines.join('') + '</ul>';
        };
        root.addEventListener('change', upd); upd();
        $('#sb-go', root).addEventListener('click', () => {
          const dest = $('[name=dest]:checked', root).value;
          if (dest === '__new') {
            const tpl = TC.templateFromTrip(trip, $('[name=tname]', root).value);
            commit(s => s.templates.push(tpl), 'Saved as template “' + tpl.name + '”');
          } else if (plan) {
            const name = findTpl(dest).name;
            commit(s => TC.applySaveBack(s, trip.id, plan), 'Updated template “' + name + '”');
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
    toast('Backup downloaded');
  }

  $('#import-file').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast('That file is too big to be a Trip Checklist backup.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try { parsed = JSON.parse(String(reader.result)); } catch (err) { importPreview(file.name, { ok: false, errors: ['This is not a valid JSON file.'] }); return; }
      importPreview(file.name, TC.validateBackup(parsed));
    };
    reader.onerror = () => toast('Couldn’t read that file.');
    reader.readAsText(file);
  });

  function importPreview(name, v) {
    if (!v.ok) {
      openSheet({ title: 'Can’t import this file', body: '<p class="muted" style="margin-top:0">' + esc(name) + '</p><ul class="warnings">' + v.errors.slice(0, 8).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>', foot: '<button type="button" class="btn" data-close>OK</button>' });
      return;
    }
    const s = v.summary;
    const when = s.exportedAt ? new Date(s.exportedAt) : null;
    openSheet({
      title: 'Import backup',
      body: '<p class="muted small" style="margin-top:0">' + esc(name) + (when && !isNaN(when) ? ' · exported ' + esc(when.toLocaleString()) : '') + '</p>' +
        '<div class="stat"><div><b>' + s.templates + '</b><span>templates</span></div><div><b>' + s.trips + '</b><span>current trips</span></div><div><b>' + s.archived + '</b><span>archived</span></div></div>' +
        (v.errors.length ? '<p class="small" style="margin:0">Fixed while reading:</p><ul class="warnings">' + v.errors.slice(0, 6).map(x => '<li>' + esc(x) + '</li>').join('') + (v.errors.length > 6 ? '<li>and ' + (v.errors.length - 6) + ' more</li>' : '') + '</ul>' : '') +
        '<ul class="pick" style="margin-top:14px">' +
        '<li><label><input type="radio" name="mode" value="merge" checked><span class="t"><b>Add to my data</b><span>Keep what’s here and add what’s new</span></span></label></li>' +
        '<li><label><input type="radio" name="mode" value="replace"><span class="t"><b>Replace everything</b><span>Your current ' + plural(state.templates.length, 'template') + ' and ' + plural(state.trips.length, 'trip') + ' are swapped for the backup</span></span></label></li></ul>',
      foot: '<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn primary" id="im-go">' + icon('upload') + 'Import</button>',
      onMount(root) {
        $('#im-go', root).addEventListener('click', () => {
          const mode = $('[name=mode]:checked', root).value;
          closeSheet();
          if (mode === 'replace') {
            commit(() => { state = v.state; }, 'Backup imported (replaced)');
          } else {
            const snap = JSON.stringify(state);
            const res = TC.mergeStates(state, v.state);
            state = res.state; save(); render();
            toast('Imported ' + plural(res.added, 'list') + (res.skipped ? ' (' + res.skipped + ' already here)' : ''), {
              action: 'Undo', onAction() { state = JSON.parse(snap); save(); render(); toast('Undone'); },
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
    if (!missing.length) { toast('All six starter templates are already here'); return; }
    commit(s => { s.templates.push(...missing); }, 'Restored ' + missing.map(t => t.name).join(', '));
  }

  function wipeSheet() {
    openSheet({
      title: 'Delete everything?',
      body: '<p style="margin-top:0">This removes all ' + plural(state.trips.length, 'trip') + ' and ' + plural(state.templates.length, 'template') + ' from this device and puts back the starter templates. You can undo for a few seconds, or export a backup first.</p>',
      foot: '<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn primary" id="w-go" style="background:var(--danger);border-color:var(--danger);color:#fff">' + icon('trash') + 'Delete all</button>',
      onMount(root) {
        $('#w-go', root).addEventListener('click', () => {
          closeSheet();
          commit(() => { state = TC.emptyState(); }, 'Everything deleted');
        });
      },
    });
  }

  /* ---------- boot ---------- */
  window.addEventListener('hashchange', render);
  window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); render(); } });
  window.addEventListener('scroll', () => { $('#topbar').classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });
  render();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support unavailable */ }); });
  }
})();
