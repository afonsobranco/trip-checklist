// Run: node test/core.test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const TC = require('../core.js');

let passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { console.error('✗ ' + name + '\n  ' + e.message); process.exitCode = 1; } };

test('quantity rules', () => {
  const q = (r, n) => TC.evalQty(r, n).qty;
  assert.equal(q('2', null), 2);
  assert.equal(q('n + 1', 4), 5);
  assert.equal(q('N+1', 0), 1);
  assert.equal(q('n/2', 5), 3);
  assert.equal(q('max(2, n / 3)', 3), 2);
  assert.equal(q('max(2, n / 3)', 10), 4);
  assert.equal(q('min(n, 7)', 12), 7);
  assert.equal(q('d', 4), 5);
  assert.equal(q('nights + 1', 2), 3);
  assert.equal(q('2x3', null), 6);
  assert.equal(q('n - 10', 3), 0);
  assert.equal(q('', 3), null);
  assert.equal(TC.evalQty('n+1', null).needsNights, true);
  assert.ok(TC.evalQty('foo', 3).error);
  assert.ok(TC.evalQty('(n+1', 3).error);
  assert.equal(TC.tidyRule('N+1'), 'n + 1');
  assert.equal(TC.tidyRule('max(2,n/3)'), 'max(2, n/3)');
  assert.equal(TC.tidyRule('nights x 2'), 'n*2');
});

test('item input parsing', () => {
  assert.deepEqual(TC.parseItemInput('Socks x3'), { name: 'Socks', qty: '3' });
  assert.deepEqual(TC.parseItemInput('Underwear ×n+1'), { name: 'Underwear', qty: 'n + 1' });
  assert.deepEqual(TC.parseItemInput('  Phone   charger '), { name: 'Phone charger', qty: '' });
  assert.deepEqual(TC.parseItemInput('Box x foo'), { name: 'Box x foo', qty: '' });
});

test('nights from dates', () => {
  assert.equal(TC.nightsBetween('2026-07-12', '2026-07-19'), 7);
  assert.equal(TC.nightsBetween('2026-07-19', '2026-07-12'), null);
  assert.equal(TC.tripNights({ start: '2026-03-28', end: '2026-04-01', nights: null }), 4);
  assert.equal(TC.tripNights({ start: '2026-03-28', end: '2026-04-01', nights: 2 }), 2);
  assert.equal(TC.formatDateRange('2026-07-12', '2026-07-19'), '12–19 Jul 2026');
});

const tpls = TC.starterTemplates();
const beach = tpls.find(t => t.id === 'tpl-beach');
const city = tpls.find(t => t.id === 'tpl-city');

test('merging two templates', () => {
  const trip = TC.createTrip({ name: '', start: '2026-07-12', end: '2026-07-19', templates: [beach, city] });
  assert.equal(trip.name, 'Beach + Weekend city break');
  const names = trip.sections.flatMap(s => s.items.map(i => i.name));
  assert.equal(names.length, new Set(names.map(TC.norm)).size, 'no duplicate items');
  assert.equal(trip.sections.filter(s => s.name === 'Clothes').length, 1);
  assert.ok(trip.sections.some(s => s.name === 'Day bag'));
  const tb = trip.sections.flatMap(s => s.items).find(i => i.name === 'Toothbrush');
  assert.equal(tb.srcs.length, 2);
  const socks = trip.sections.flatMap(s => s.items).find(i => i.name === 'Socks');
  assert.equal(socks.qty, 'max(n / 2, n + 1)');
  assert.equal(TC.evalQty(socks.qty, 7).qty, 8);
  const under = trip.sections.flatMap(s => s.items).find(i => i.name === 'Underwear');
  assert.equal(TC.evalQty(under.qty, TC.tripNights(trip)).qty, 8);
});

test('progress and return pass', () => {
  const trip = TC.createTrip({ name: 'T', templates: [city] });
  const all = trip.sections.flatMap(s => s.items);
  let p = TC.progress(trip);
  assert.equal(p.done, 0); assert.equal(p.total, all.length);
  all[0].packed = true; all[1].packed = true; all[2].packed = true;
  p = TC.progress(trip);
  assert.equal(p.done, 3);
  assert.equal(p.sections[0].done, 3);
  trip.phase = 'back';
  p = TC.progress(trip);
  assert.equal(p.total, 3, 'only what was taken counts on the way home');
  assert.equal(p.done, 0);
  all[0].back = true;
  assert.equal(TC.progress(trip).done, 1);
  assert.equal(TC.progress(trip, 'out').done, 3, 'outbound ticks kept');
});

test('text export', () => {
  const trip = TC.createTrip({ name: 'Porto', start: '2026-05-01', end: '2026-05-03', templates: [city] });
  trip.sections[0].items[0].packed = true;
  const txt = TC.tripToText(trip);
  assert.match(txt, /^🧳 Porto\n1–3 May 2026 · 2 nights/);
  assert.match(txt, /☑ Outfits ×2/);
  assert.match(txt, /☐ Underwear ×3/);
  const todo = TC.tripToText(trip, { onlyUnpacked: true });
  assert.doesNotMatch(todo, /Outfits/);
});

test('save back to template', () => {
  const tpl = TC.clone(city);
  const trip = TC.createTrip({ name: 'x', templates: [tpl, TC.clone(beach)] });
  const clothes = trip.sections.find(s => s.name === 'Clothes');
  // rename one, delete one, add one-off, reorder
  clothes.items.find(i => i.name === 'Outfits').name = 'Outfits (smart)';
  trip.sections.find(s => s.name === 'Toiletries').items = trip.sections.find(s => s.name === 'Toiletries').items.filter(i => i.name !== 'Medication');
  clothes.items.push({ id: 'i-new', name: 'Scarf', qty: '', srcs: [], packed: false, back: false });
  const plan = TC.planSaveBack(trip, tpl, { includeOneOffs: true });
  assert.equal(plan.changed.length, 1);
  assert.equal(plan.removed.length, 1);
  assert.equal(plan.removed[0].name, 'Medication');
  assert.equal(plan.added.length, 1);
  assert.equal(plan.added[0].name, 'Scarf');
  assert.ok(!plan.template.sections.some(s => s.name === 'Beach gear'), 'beach-only sections stay out');
  const tplItems = plan.template.sections.flatMap(s => s.items.map(i => i.name));
  assert.ok(!tplItems.includes('Swimsuit'));
  const state = { templates: [tpl], trips: [trip] };
  TC.applySaveBack(state, trip.id, plan);
  assert.ok(state.templates[0].sections.flatMap(s => s.items).some(i => i.name === 'Scarf'));
  // second save: nothing new
  const again = TC.planSaveBack(trip, state.templates[0], { includeOneOffs: true });
  assert.equal(again.count, 0);
  const noOne = TC.planSaveBack(TC.createTrip({ name: 'y', templates: [city] }), city, {});
  assert.equal(noOne.count, 0);
});

test('duplicate trip', () => {
  const trip = TC.createTrip({ name: 'Ski', start: '2026-01-02', end: '2026-01-09', templates: [tpls[1]] });
  trip.sections[0].items[0].packed = true; trip.archived = true;
  const d = TC.duplicateTrip(trip);
  assert.notEqual(d.id, trip.id);
  assert.equal(d.name, 'Ski (copy)');
  assert.equal(d.archived, false);
  assert.equal(TC.progress(d).done, 0);
  assert.equal(d.sections[0].items.length, trip.sections[0].items.length);
});

test('backup round trip and validation', () => {
  const state = TC.emptyState();
  state.trips.push(TC.createTrip({ name: 'A', templates: [beach] }));
  const json = JSON.parse(JSON.stringify(TC.makeBackup(state)));
  const v = TC.validateBackup(json);
  assert.ok(v.ok, v.errors.join());
  assert.equal(v.errors.length, 0);
  assert.deepEqual(v.state.templates, state.templates);
  assert.deepEqual(v.state.trips, state.trips);
  assert.equal(v.summary.templates, 6); assert.equal(v.summary.trips, 1);
  assert.equal(TC.validateBackup({ hello: 1 }).ok, false);
  assert.equal(TC.validateBackup('nope').ok, false);
  const messy = TC.validateBackup({ templates: [{ name: 'X', sections: [{ name: 'S', items: [{ name: '' }, { name: 'ok', qty: 'rm -rf' }] }] }, { foo: 1 }] });
  assert.ok(messy.ok);
  assert.equal(messy.state.templates[0].sections[0].items.length, 1);
  assert.equal(messy.state.templates[0].sections[0].items[0].qty, '');
  assert.equal(messy.errors.length, 3);
  const m = TC.mergeStates(state, v.state);
  assert.equal(m.added, 0); assert.equal(m.skipped, 7);
});

const I18N = require('../i18n.js');

test('spoken items', () => {
  const en = t => TC.parseSpokenItems(t, 'en').map(i => i.name + (i.qty ? '×' + i.qty : '')).join(' | ');
  assert.equal(en('three pairs of socks, a toothbrush and the charger'), 'Socks×3 | Toothbrush | Charger');
  assert.equal(en('2 t-shirts and also sunscreen'), 'T-shirts×2 | Sunscreen');
  assert.equal(en('add passport'), 'Passport');
  assert.equal(en('socks and socks'), 'Socks');
  assert.equal(en('one umbrella.'), 'Umbrella');
  assert.equal(en(''), '');
  const pt = t => TC.parseSpokenItems(t, 'pt').map(i => i.name + (i.qty ? '×' + i.qty : '')).join(' | ');
  assert.equal(pt('três pares de meias, a escova de dentes e o carregador'), 'Meias×3 | Escova de dentes | Carregador');
  assert.equal(pt('duas toalhas mais protetor solar'), 'Toalhas×2 | Protetor solar');
  assert.equal(pt('acrescenta passaporte'), 'Passaporte');
  assert.equal(pt('4 t-shirts'), 'T-shirts×4');
  assert.equal(pt('meias também toalhas depois mapa'), 'Meias | Toalhas | Mapa');
  assert.equal(pt('escova elétrica'), 'Escova elétrica');
});


test('portuguese', () => {
  I18N.setLang('pt');
  try {
    const en = TC.starterTemplates('en'); const pt = TC.starterTemplates('pt');
    assert.deepEqual(pt.map(t => t.id), en.map(t => t.id));
    pt.forEach((t, i) => {
      assert.deepEqual(t.sections.map(s => s.items.length), en[i].sections.map(s => s.items.length), t.name + ' has the same shape');
      t.sections.forEach((s, si) => s.items.forEach((it, ii) => assert.equal(it.qty, en[i].sections[si].items[ii].qty, it.name + ' keeps its rule')));
    });
    assert.equal(TC.starterTemplates()[0].name, 'Praia');
    assert.equal(TC.evalQty('noites + 1', 4).qty, 5);
    assert.equal(TC.evalQty('dias', 4).qty, 5);
    assert.equal(TC.tidyRule('noites+1'), 'n + 1');
    assert.match(TC.evalQty('foo', 1).error, /Palavra desconhecida/);
    assert.equal(TC.formatDateRange('2026-07-12', '2026-08-02'), '12 jul – 2 ago 2026');
    assert.deepEqual(TC.parseItemInput('Meias x3'), { name: 'Meias', qty: '3' });
    const praia = pt[0]; const cidade = pt[3];
    const trip = TC.createTrip({ name: '', start: '2026-07-12', end: '2026-07-19', templates: [praia, cidade] });
    assert.equal(trip.name, 'Praia + Fim de semana na cidade');
    const names = trip.sections.flatMap(s => s.items.map(i => i.name));
    assert.equal(names.length, new Set(names.map(TC.norm)).size);
    const txt = TC.tripToText(trip);
    assert.match(txt, /^🧳 Praia \+ Fim de semana na cidade\n12–19 jul 2026 · 7 noites/);
    assert.match(txt, /☐ Cuecas ×8/);
    assert.equal(TC.duplicateTrip(trip).name, 'Praia + Fim de semana na cidade (cópia)');
    assert.equal(TC.validateBackup({ hello: 1 }).errors[0], 'Não há modelos nem viagens neste ficheiro.');
    // unedited starters switch language, edited ones stay
    const state = { templates: TC.starterTemplates('en'), trips: [] };
    state.templates[1].name = 'My ski list';
    const n = TC.localizeStarters(state, 'pt');
    assert.equal(n, 5);
    assert.equal(state.templates[0].name, 'Praia');
    assert.equal(state.templates[1].name, 'My ski list');
    assert.equal(TC.localizeStarters(state, 'pt'), 0);
    assert.equal(TC.localizeStarters(state, 'en'), 5);
    assert.equal(state.templates[0].name, 'Beach');
    assert.equal(I18N.n(1, 'item') + ' / ' + I18N.n(2, 'section'), '1 item / 2 secções');
  } finally { I18N.setLang('en'); }
});

test('every key has both languages', () => {
  const en = Object.keys(I18N.STR.en).sort(); const pt = Object.keys(I18N.STR.pt).sort();
  assert.deepEqual(pt.filter(k => !en.includes(k)), []);
  assert.deepEqual(en.filter(k => !pt.includes(k)), []);
});

test('backupBody: no time-dependent fields; Drive copy round-trips through sanitizeState unchanged', () => {
  const s = TC.emptyState();
  const tpl = s.templates[0];
  s.trips.push(TC.createTrip({ name: 'Lisbon', start: '2026-12-20', end: '2026-12-23', nights: 3, templates: [tpl] }));
  s.trips[0].sections[0].items[0].packed = true;
  const o = TC.backupBody(s);
  assert.ok(!('exportedAt' in o));
  const back = TC.sanitizeState(JSON.parse(JSON.stringify(o)), []);
  assert.deepEqual(TC.backupBody(back), o, 'export → import → export is identical');
  assert.deepEqual(back, s);
  const file = TC.makeBackup(s); assert.ok(file.exportedAt); delete file.exportedAt;
  assert.deepEqual(file, o, 'manual backup file = Drive copy + export time');
  assert.equal(TC.validateBackup(JSON.parse(JSON.stringify(TC.makeBackup(s)))).ok, true);
});

console.log(process.exitCode ? 'Some tests failed' : 'All ' + passed + ' tests passed');
