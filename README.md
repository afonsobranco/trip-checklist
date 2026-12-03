# Trip Checklist

**Live:** https://afonsobranco.github.io/trip-checklist/

Reusable packing lists you tick off, pack to come home, and keep improving. Built for a phone, installable, works fully offline. Everything stays on your device.

- **Templates**: lists with sections (Clothes, Toiletries, Tech, Documents…). Six starters are included: Beach, Ski / Snow, Work trip, Weekend city break, Gym / CrossFit bag and Camping. They're all editable, and you can make your own.
- **Trips**: start a trip from one or more templates. Sections merge by name and duplicate items appear once. Add dates (or a number of nights) and quantities scale.
- **Quantity rules**: an item's quantity can be a number or a rule using `n` (nights) and `d` (days = nights + 1), rounded up: `n + 1`, `n / 2`, `max(2, n / 3)`, `min(n, 7)`. When typing a new item you can write `Socks x3` or `Underwear x n+1`.
- **Packing**: big tick targets, progress per section and overall, hide packed items, and one-off items just for this trip.
- **Voice input**: tap the mic next to "Add item" and say several items at once, for example "three pairs of socks, a charger and sunscreen" (or "três pares de meias, carregador e protetor solar"). Items already in the list are skipped and the add can be undone. It uses the browser's speech recognition, so it appears only where the browser supports it (Chrome on Android, Safari on iOS), and the browser may send the audio to its speech service.
- **Coming home**: a second pass with its own ticks over the same list. Once you've ticked anything on the way out, only what you took is listed, so nothing gets left behind.
- **Editing**: an Edit mode for inline renaming, quantities, deleting and reordering. Drag the handle (mouse or touch) or use the arrow keys on it. Tap a handle, long-press an item on a phone, or right-click it on desktop to open its options: move up or down, move to another section, delete.
- **Save back to template**: shows the changes first (added, removed, renamed, quantities, order), then updates the template, or saves the trip as a new one.
- **Archive**: archive finished trips, restore them, or duplicate one to reuse it.
- **Share**: the whole list, or only what's left to pack, as plain text. Uses the Web Share API where available, otherwise copies to the clipboard.
- **Backup**: JSON export and import, with validation and a preview, then replace or add to your data. Deletes, resets and imports can all be undone.
- Light and dark mode (follows the system, with a toggle).
- English and European Portuguese. It follows the browser language, and you can change it in Settings. The starter templates come in both languages, and any you haven't edited switch with the language. Quantity rules also accept `noites` and `dias`.

Data lives in `localStorage` under keys prefixed `trip-checklist-` (the origin is shared with other tools on afonsobranco.github.io).

## Files

| File | What it does |
|------|--------------|
| `index.html` | Markup and styles |
| `i18n.js` | English and Portuguese strings, plural nouns, language detection |
| `core.js` | Data model, quantity rules, template merging, progress, text export, save-back diff, backup validation (no DOM) |
| `app.js` | UI |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA (service worker scoped to `/trip-checklist/`) |
| `test/core.test.mjs` | Tests for `core.js`: `node test/core.test.mjs` |

There are no dependencies and no build step. To run it locally, serve the folder with any static server.
