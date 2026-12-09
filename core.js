/* Trip Checklist core: data model, quantity rules, merging, text export, backup validation.
   No DOM. Loaded as a classic script in the browser (window.TC) and with require() in tests. */
(function (root) {
  'use strict';

  const I = (typeof module !== 'undefined' && module.exports) ? require('./i18n.js') : root.I18N;
  const DATA_VERSION = 1;
  const MAX_NAME = 120;
  const MAX_RULE = 120;

  /* ---------- ids & small helpers ---------- */

  function uid(prefix) {
    const rnd = (typeof crypto !== 'undefined' && crypto.getRandomValues)
      ? Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 9)
      : Math.random().toString(36).slice(2, 11);
    return (prefix || 'x') + '-' + rnd;
  }

  const clone = v => JSON.parse(JSON.stringify(v));
  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const cleanName = (s, max) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || MAX_NAME);

  /* ---------- quantity rules ----------
     A rule is a number ("2") or a tiny expression of n = nights and d = days (nights + 1),
     e.g. "n + 1", "n/2", "max(2, n/3)", "min(n, 7)". Results round up and never go below 0. */

  function tokenize(src) {
    const tokens = [];
    const re = /\s*(?:(\d+(?:[.,]\d+)?)|(nights?|days?|[a-z]+)|([-+*/x×(),]))/giy;
    let m;
    let pos = 0;
    re.lastIndex = 0;
    while (pos < src.length) {
      re.lastIndex = pos;
      m = re.exec(src);
      if (!m) {
        if (/^\s*$/.test(src.slice(pos))) break;
        throw new Error(I.t('rule_unexpected', { c: src.slice(pos).trim()[0] }));
      }
      pos = re.lastIndex;
      if (m[1] != null) tokens.push({ t: 'num', v: parseFloat(m[1].replace(',', '.')) });
      else if (m[2] != null) {
        const w = m[2].toLowerCase();
        tokens.push(w === 'x' ? { t: 'op', v: '*' } : { t: 'id', v: w });
      }
      else {
        let op = m[3];
        if (op === 'x' || op === 'X' || op === '×') op = '*';
        tokens.push({ t: 'op', v: op });
      }
    }
    return tokens;
  }

  // Recursive-descent parser. Returns a function (vars) => number and whether it uses n/d.
  function compileRule(rule) {
    const src = String(rule == null ? '' : rule).trim();
    if (!src) return { empty: true, fn: () => null, usesNights: false };
    const tokens = tokenize(src);
    let i = 0;
    let usesNights = false;
    const peek = () => tokens[i];
    const eat = (v) => {
      const tk = tokens[i];
      if (!tk || tk.v !== v) throw new Error(I.t('rule_expected', { c: v }));
      i++;
    };
    const FUNCS = {
      min: (a) => Math.min(...a), max: (a) => Math.max(...a),
      ceil: (a) => Math.ceil(a[0]), floor: (a) => Math.floor(a[0]), round: (a) => Math.round(a[0]),
    };
    function expr() {
      let left = term();
      while (peek() && (peek().v === '+' || peek().v === '-')) {
        const op = tokens[i++].v; const right = term(); const l = left;
        left = op === '+' ? (s) => l(s) + right(s) : (s) => l(s) - right(s);
      }
      return left;
    }
    function term() {
      let left = unary();
      while (peek() && (peek().v === '*' || peek().v === '/')) {
        const op = tokens[i++].v; const right = unary(); const l = left;
        left = op === '*' ? (s) => l(s) * right(s) : (s) => { const r = right(s); return r === 0 ? 0 : l(s) / r; };
      }
      return left;
    }
    function unary() {
      if (peek() && peek().v === '-') { i++; const f = unary(); return (s) => -f(s); }
      if (peek() && peek().v === '+') { i++; return unary(); }
      return primary();
    }
    function primary() {
      const tk = tokens[i++];
      if (!tk) throw new Error(I.t('rule_incomplete'));
      if (tk.t === 'num') { const v = tk.v; return () => v; }
      if (tk.t === 'op' && tk.v === '(') { const f = expr(); eat(')'); return f; }
      if (tk.t === 'id') {
        if (tk.v === 'n' || tk.v === 'night' || tk.v === 'nights' || tk.v === 'noite' || tk.v === 'noites') { usesNights = true; return (s) => s.n; }
        if (tk.v === 'd' || tk.v === 'day' || tk.v === 'days' || tk.v === 'dia' || tk.v === 'dias') { usesNights = true; return (s) => s.n + 1; }
        if (FUNCS[tk.v]) {
          eat('(');
          const args = [expr()];
          while (peek() && peek().v === ',') { i++; args.push(expr()); }
          eat(')');
          const f = FUNCS[tk.v];
          return (s) => f(args.map(a => a(s)));
        }
        throw new Error(I.t('rule_unknown', { c: tk.v }));
      }
      throw new Error(I.t('rule_unexpected', { c: tk.v }));
    }
    const fn = expr();
    if (i < tokens.length) throw new Error(I.t('rule_unexpected', { c: tokens[i].v }));
    return { empty: false, fn, usesNights };
  }

  const ruleCache = new Map();
  function getRule(rule) {
    const src = String(rule == null ? '' : rule).trim();
    const key = I.getLang() + '|' + src;
    if (ruleCache.has(key)) return ruleCache.get(key);
    let out;
    try { out = compileRule(src); out.error = null; } catch (e) { out = { empty: false, fn: () => null, usesNights: false, error: e.message }; }
    if (ruleCache.size > 500) ruleCache.clear();
    ruleCache.set(key, out);
    return out;
  }

  /** Evaluate a quantity rule. nights may be null/undefined (unknown).
   *  Returns { qty: number|null, usesNights, needsNights, error }. */
  function evalQty(rule, nights) {
    const r = getRule(rule);
    if (r.error) return { qty: null, usesNights: false, needsNights: false, error: r.error };
    if (r.empty) return { qty: null, usesNights: false, needsNights: false, error: null };
    const hasN = Number.isFinite(nights) && nights >= 0;
    if (r.usesNights && !hasN) return { qty: null, usesNights: true, needsNights: true, error: null };
    let v = r.fn({ n: hasN ? nights : 0 });
    if (!Number.isFinite(v)) v = 0;
    v = Math.max(0, Math.ceil(v - 1e-9));
    return { qty: v, usesNights: r.usesNights, needsNights: false, error: null };
  }

  function isValidRule(rule) { return !getRule(rule).error; }

  /** Tidy a rule for display/storage: "N+1" -> "n + 1". */
  function tidyRule(rule) {
    const s = String(rule == null ? '' : rule).trim().slice(0, MAX_RULE);
    if (!s) return '';
    if (getRule(s).error) return s;
    return s.toLowerCase().replace(/\s+/g, '').replace(/nights?|noites?/g, 'n').replace(/days?|dias?/g, 'd')
      .replace(/×/g, '*').replace(/(^|[\d)nd])x(?=[\d(nd])/g, '$1*')
      .replace(/([+\-])/g, ' $1 ').replace(/,/g, ', ').replace(/^\s*-\s*/, '-').replace(/\(\s+-\s+/g, '(-').trim();
  }

  /** "Socks x3", "Underwear ×n+1", "Charger" -> { name, qty } */
  function parseItemInput(text) {
    const s = cleanName(text, 200);
    const m = s.match(/^(.*?)\s+[x×]\s*([0-9nd(][^]*)$/i);
    if (m && m[1].trim() && isValidRule(m[2])) return { name: cleanName(m[1]), qty: tidyRule(m[2]) };
    return { name: cleanName(s), qty: '' };
  }

  /* ---------- voice input ----------
     Turn a spoken phrase into items: "three pairs of socks, a toothbrush and the charger"
     -> Socks ×3, Toothbrush, Charger. Works for English and Portuguese. */
  const SPOKEN = {
    en: {
      split: /\s*(?:[,;.]|\band then\b|\band also\b|\band\b|\balso\b|\bplus\b|\bthen\b)\s*/i,
      numbers: { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, couple: 2 },
      articles: /^(?:the|some|my|our|a few|a|an)\s+/i,
      measure: /^(?:pairs?|sets?|packs?|bottles?|of)\s+(?:of\s+)?/i,
      filler: /^(?:add|and|also|please|put|pack)\s+/i,
    },
    pt: {
      split: /\s*(?:[,;.]|(?<!\p{L})(?:e também|e depois|e|também|mais|depois)(?!\p{L}))\s*/iu,
      numbers: { um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12 },
      articles: /^(?:o|a|os|as|uns|umas|meu|minha|meus|minhas|o meu|a minha|os meus|as minhas)\s+/i,
      measure: /^(?:pares?|conjuntos?|pacotes?|embalagens?|garrafas?|de)\s+(?:de\s+)?/i,
      filler: /^(?:acrescentar|acrescenta|adicionar|adiciona|pôr|põe|e|também|levar)\s+/i,
    },
  };

  function parseSpokenItems(text, lang) {
    const L = SPOKEN[lang] || SPOKEN.en;
    const parts = String(text || '').replace(/\s+/g, ' ').trim().split(L.split);
    const out = [];
    const seen = new Set();
    for (let part of parts) {
      part = part.trim();
      for (let k = 0; k < 3; k++) part = part.replace(L.filler, '');
      if (!part) continue;
      let qty = '';
      const m = part.match(/^(\d+)\s+(.*)$/) || (() => {
        const w = part.match(/^(\S+)\s+(.*)$/);
        return w && L.numbers[w[1].toLowerCase()] != null ? [w[0], String(L.numbers[w[1].toLowerCase()]), w[2]] : null;
      })();
      if (m) { qty = m[1]; part = m[2]; }
      part = part.replace(L.measure, '').replace(L.articles, '').trim();
      const typed = parseItemInput(part); // also handles "socks x3"
      if (typed.qty) qty = typed.qty;
      let name = cleanName(typed.name);
      if (!name) continue;
      name = name.charAt(0).toUpperCase() + name.slice(1);
      if (qty === '1') qty = '';
      const key = norm(name);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ name, qty });
    }
    return out;
  }

  /* ---------- dates ---------- */

  function parseISODate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return isNaN(d) ? null : d;
  }
  function nightsBetween(start, end) {
    const a = parseISODate(start); const b = parseISODate(end);
    if (!a || !b) return null;
    const n = Math.round((b - a) / 86400000);
    return n >= 0 ? n : null;
  }
  /** The nights value used for quantities: explicit nights win, then the dates. */
  function tripNights(trip) {
    if (Number.isFinite(trip.nights) && trip.nights >= 0) return trip.nights;
    return nightsBetween(trip.start, trip.end);
  }

  function formatDateRange(start, end) {
    const a = parseISODate(start); const b = parseISODate(end);
    const MONTHS = I.t('months').split(' ');
    const f = (d, withYear) => d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + (withYear ? ' ' + d.getUTCFullYear() : '');
    if (a && b) {
      if (a.getUTCFullYear() !== b.getUTCFullYear()) return f(a, true) + ' – ' + f(b, true);
      if (a.getUTCMonth() === b.getUTCMonth()) return a.getUTCDate() + '–' + f(b, true);
      return f(a) + ' – ' + f(b, true);
    }
    if (a) return I.t('from_date', { d: f(a, true) });
    if (b) return I.t('until_date', { d: f(b, true) });
    return '';
  }

  /* ---------- starter templates ---------- */

  function T(id, name, icon, sections) {
    return {
      id, name, icon, starter: true,
      sections: sections.map(([sname, items], si) => ({
        id: id + '-s' + si,
        name: sname,
        items: items.map((it, ii) => {
          const [iname, qty] = Array.isArray(it) ? it : [it, ''];
          return { id: id + '-s' + si + '-i' + ii, name: iname, qty: qty || '' };
        }),
      })),
    };
  }

  const STARTERS = {
    en: () => [
      T('tpl-beach', 'Beach', '🏖️', [
        ['Clothes', [['Swimsuit', '2'], ['Underwear', 'n + 1'], ['T-shirts', 'n'], ['Shorts', 'max(2, n / 3)'], 'Light dress or shirt for dinner', ['Socks', 'n / 2'], 'Sleepwear', 'Light jacket or hoodie', 'Flip-flops', 'Sandals']],
        ['Beach gear', ['Beach towel', 'Sunscreen', 'After-sun', 'Sunglasses', 'Hat or cap', 'Beach bag', 'Water bottle', 'Book']],
        ['Toiletries', ['Toothbrush', 'Toothpaste', 'Deodorant', 'Shampoo', 'Razor', 'Lip balm with SPF', 'Insect repellent']],
        ['Tech', ['Phone charger', 'Power bank', 'Earphones', 'Waterproof phone pouch']],
        ['Documents', ['ID card or passport', 'Wallet', 'Health card', 'Booking confirmations', 'House keys']],
      ]),
      T('tpl-ski', 'Ski / Snow', '⛷️', [
        ['Ski gear', ['Ski jacket', 'Ski pants', 'Gloves', 'Spare gloves', 'Goggles', 'Helmet', 'Neck warmer', ['Ski socks', 'd'], 'Ski pass']],
        ['Clothes', [['Thermal base layers', 'max(2, n / 2)'], ['Mid layers / fleece', '2'], ['Underwear', 'n + 1'], ['Warm socks', 'n / 2'], ['T-shirts', 'n / 2'], 'Jeans or warm trousers', 'Warm hat', 'Snow boots', 'Sleepwear']],
        ['Toiletries', ['Toothbrush', 'Toothpaste', 'Deodorant', 'Sunscreen SPF 50', 'Lip balm with SPF', 'Moisturiser', 'Painkillers', 'Blister plasters']],
        ['Tech', ['Phone charger', 'Power bank', 'Earphones', 'Hand warmers']],
        ['Documents', ['ID card or passport', 'Wallet', 'Travel insurance', 'European Health Insurance Card', 'Booking confirmations']],
      ]),
      T('tpl-work', 'Work trip', '💼', [
        ['Clothes', [['Shirts', 'd'], ['Trousers', 'max(1, n / 2)'], 'Blazer', ['Underwear', 'n + 1'], ['Socks', 'n + 1'], 'Smart shoes', 'Belt', 'Sleepwear', 'Casual outfit']],
        ['Work', ['Laptop', 'Laptop charger', 'Notebook and pen', 'Business cards', 'Badge / access card', 'Presentation on USB stick']],
        ['Tech', ['Phone charger', 'Power bank', 'Earphones', 'Travel adapter', 'USB-C hub']],
        ['Toiletries', ['Toothbrush', 'Toothpaste', 'Deodorant', 'Razor', 'Hair product', 'Medication']],
        ['Documents', ['ID card or passport', 'Wallet', 'Corporate card', 'Boarding pass', 'Hotel confirmation', 'Expense receipts envelope']],
      ]),
      T('tpl-city', 'Weekend city break', '🏙️', [
        ['Clothes', [['Outfits', 'n'], ['Underwear', 'n + 1'], ['Socks', 'n + 1'], 'Comfortable walking shoes', 'Light jacket', 'Sleepwear', 'Something nice for dinner']],
        ['Day bag', ['Small backpack or tote', 'Water bottle', 'Umbrella', 'Sunglasses', 'Snacks']],
        ['Toiletries', ['Toothbrush', 'Toothpaste', 'Deodorant', 'Travel-size shampoo', 'Medication']],
        ['Tech', ['Phone charger', 'Power bank', 'Earphones', 'Offline maps downloaded']],
        ['Documents', ['ID card or passport', 'Wallet', 'Tickets', 'Hotel confirmation', 'House keys']],
      ]),
      T('tpl-gym', 'Gym / CrossFit bag', '🏋️', [
        ['Clothes', ['Training shirt', 'Shorts or leggings', 'Sports bra', 'Socks', 'Training shoes', 'Change of clothes', 'Underwear']],
        ['Gear', ['Lifting belt', 'Knee sleeves', 'Wrist wraps', 'Grips', 'Jump rope', 'Chalk', 'Lifting shoes']],
        ['Recovery', ['Water bottle', 'Protein shaker', 'Snack', 'Towel', 'Tape', 'Hand cream']],
        ['Shower', ['Shower gel', 'Flip-flops', 'Deodorant', 'Hairbrush', 'Bag for wet clothes']],
        ['Essentials', ['Phone', 'Earphones', 'Gym card', 'Padlock', 'Keys']],
      ]),
      T('tpl-camping', 'Camping', '⛺', [
        ['Shelter', ['Tent', 'Tent pegs and mallet', 'Sleeping bag', 'Sleeping mat', 'Pillow', 'Tarp']],
        ['Kitchen', ['Stove and gas', 'Lighter', 'Pot and pan', 'Plates, cups and cutlery', 'Knife', 'Cool box', 'Water container', 'Washing-up kit', 'Bin bags']],
        ['Clothes', [['T-shirts', 'n'], ['Underwear', 'n + 1'], ['Warm socks', 'n + 1'], 'Fleece', 'Rain jacket', 'Hiking trousers', 'Hiking boots', 'Camp shoes', 'Warm hat']],
        ['Tools & light', ['Head torch', 'Spare batteries', 'Lantern', 'Multi-tool', 'Rope', 'Duct tape']],
        ['Health & hygiene', ['First-aid kit', 'Insect repellent', 'Sunscreen', 'Toilet paper', 'Hand sanitiser', 'Biodegradable soap', 'Quick-dry towel', 'Toothbrush and toothpaste']],
        ['Documents', ['ID card', 'Wallet', 'Campsite booking', 'Map', 'Phone charger', 'Power bank']],
      ]),
    ],
    pt: () => [
      T('tpl-beach', 'Praia', '🏖️', [
        ['Roupa', [['Fato de banho', '2'], ['Cuecas', 'n + 1'], ['T-shirts', 'n'], ['Calções', 'max(2, n / 3)'], 'Vestido ou camisa para jantar', ['Meias', 'n / 2'], 'Pijama', 'Casaco leve ou sweat', 'Chinelos', 'Sandálias']],
        ['Praia', ['Toalha de praia', 'Protetor solar', 'Creme pós-solar', 'Óculos de sol', 'Chapéu ou boné', 'Saco de praia', 'Garrafa de água', 'Livro']],
        ['Higiene', ['Escova de dentes', 'Pasta de dentes', 'Desodorizante', 'Champô', 'Lâmina de barbear', 'Protetor labial com FPS', 'Repelente de insetos']],
        ['Tecnologia', ['Carregador do telemóvel', 'Bateria externa', 'Auriculares', 'Bolsa impermeável para o telemóvel']],
        ['Documentos', ['Cartão de Cidadão ou passaporte', 'Carteira', 'Cartão do seguro de saúde', 'Confirmações de reserva', 'Chaves de casa']],
      ]),
      T('tpl-ski', 'Ski / Neve', '⛷️', [
        ['Equipamento de ski', ['Casaco de ski', 'Calças de ski', 'Luvas', 'Luvas de reserva', 'Máscara de ski', 'Capacete', 'Tapa-pescoço', ['Meias de ski', 'd'], 'Forfait']],
        ['Roupa', [['Camadas térmicas', 'max(2, n / 2)'], ['Camadas intermédias / polar', '2'], ['Cuecas', 'n + 1'], ['Meias quentes', 'n / 2'], ['T-shirts', 'n / 2'], 'Calças de ganga ou calças quentes', 'Gorro', 'Botas de neve', 'Pijama']],
        ['Higiene', ['Escova de dentes', 'Pasta de dentes', 'Desodorizante', 'Protetor solar FPS 50', 'Protetor labial com FPS', 'Creme hidratante', 'Analgésicos', 'Pensos para bolhas']],
        ['Tecnologia', ['Carregador do telemóvel', 'Bateria externa', 'Auriculares', 'Aquecedores de mãos']],
        ['Documentos', ['Cartão de Cidadão ou passaporte', 'Carteira', 'Seguro de viagem', 'Cartão Europeu de Seguro de Doença', 'Confirmações de reserva']],
      ]),
      T('tpl-work', 'Viagem de trabalho', '💼', [
        ['Roupa', [['Camisas', 'd'], ['Calças', 'max(1, n / 2)'], 'Blazer', ['Cuecas', 'n + 1'], ['Meias', 'n + 1'], 'Sapatos formais', 'Cinto', 'Pijama', 'Roupa informal']],
        ['Trabalho', ['Portátil', 'Carregador do portátil', 'Caderno e caneta', 'Cartões de visita', 'Crachá / cartão de acesso', 'Apresentação numa pen USB']],
        ['Tecnologia', ['Carregador do telemóvel', 'Bateria externa', 'Auriculares', 'Adaptador de viagem', 'Hub USB-C']],
        ['Higiene', ['Escova de dentes', 'Pasta de dentes', 'Desodorizante', 'Lâmina de barbear', 'Produto para o cabelo', 'Medicação']],
        ['Documentos', ['Cartão de Cidadão ou passaporte', 'Carteira', 'Cartão da empresa', 'Cartão de embarque', 'Confirmação do hotel', 'Envelope para recibos de despesas']],
      ]),
      T('tpl-city', 'Fim de semana na cidade', '🏙️', [
        ['Roupa', [['Mudas de roupa', 'n'], ['Cuecas', 'n + 1'], ['Meias', 'n + 1'], 'Sapatos confortáveis para caminhar', 'Casaco leve', 'Pijama', 'Algo elegante para jantar']],
        ['Saco para o dia', ['Mochila pequena ou saco', 'Garrafa de água', 'Guarda-chuva', 'Óculos de sol', 'Snacks']],
        ['Higiene', ['Escova de dentes', 'Pasta de dentes', 'Desodorizante', 'Champô de viagem', 'Medicação']],
        ['Tecnologia', ['Carregador do telemóvel', 'Bateria externa', 'Auriculares', 'Mapas offline descarregados']],
        ['Documentos', ['Cartão de Cidadão ou passaporte', 'Carteira', 'Bilhetes', 'Confirmação do hotel', 'Chaves de casa']],
      ]),
      T('tpl-gym', 'Saco do ginásio / CrossFit', '🏋️', [
        ['Roupa', ['T-shirt de treino', 'Calções ou leggings', 'Top desportivo', 'Meias', 'Sapatilhas de treino', 'Muda de roupa', 'Roupa interior']],
        ['Equipamento', ['Cinto de levantamento', 'Joelheiras', 'Munhequeiras', 'Grips', 'Corda de saltar', 'Magnésio', 'Sapatos de halterofilismo']],
        ['Recuperação', ['Garrafa de água', 'Shaker de proteína', 'Snack', 'Toalha', 'Tape', 'Creme de mãos']],
        ['Duche', ['Gel de banho', 'Chinelos', 'Desodorizante', 'Escova de cabelo', 'Saco para roupa molhada']],
        ['Essenciais', ['Telemóvel', 'Auriculares', 'Cartão do ginásio', 'Cadeado', 'Chaves']],
      ]),
      T('tpl-camping', 'Campismo', '⛺', [
        ['Abrigo', ['Tenda', 'Estacas e martelo', 'Saco-cama', 'Colchão de campismo', 'Almofada', 'Lona']],
        ['Cozinha', ['Fogareiro e gás', 'Isqueiro', 'Panela e frigideira', 'Pratos, copos e talheres', 'Faca', 'Geleira', 'Garrafão de água', 'Kit para lavar a loiça', 'Sacos do lixo']],
        ['Roupa', [['T-shirts', 'n'], ['Cuecas', 'n + 1'], ['Meias quentes', 'n + 1'], 'Polar', 'Casaco impermeável', 'Calças de caminhada', 'Botas de caminhada', 'Calçado para o acampamento', 'Gorro']],
        ['Ferramentas e luz', ['Lanterna frontal', 'Pilhas de reserva', 'Lanterna de campismo', 'Canivete multiusos', 'Corda', 'Fita adesiva']],
        ['Saúde e higiene', ['Kit de primeiros socorros', 'Repelente de insetos', 'Protetor solar', 'Papel higiénico', 'Desinfetante de mãos', 'Sabão biodegradável', 'Toalha de secagem rápida', 'Escova e pasta de dentes']],
        ['Documentos', ['Cartão de Cidadão', 'Carteira', 'Reserva do parque de campismo', 'Mapa', 'Carregador do telemóvel', 'Bateria externa']],
      ]),
    ],
  };

  /** The six built-in templates, in the given language (default: the current one). Same ids in every language. */
  function starterTemplates(lang) {
    return (STARTERS[lang || I.getLang()] || STARTERS.en)();
  }

  /** Switch built-in templates the user never edited to another language (ids stay the same,
   *  so trips made from them keep working). Returns how many were switched. */
  function localizeStarters(state, lang) {
    const target = new Map(starterTemplates(lang).map(t => [t.id, t]));
    const versions = Object.keys(STARTERS).map(l => new Map(starterTemplates(l).map(t => [t.id, t])));
    const shape = t => stableStr({ name: t.name, icon: t.icon, sections: t.sections });
    let n = 0;
    state.templates = state.templates.map(t => {
      const to = target.get(t.id);
      if (!t.starter || !to) return t;
      const unedited = versions.some(v => v.has(t.id) && shape(v.get(t.id)) === shape(t));
      if (!unedited || shape(to) === shape(t)) return t;
      n++;
      const out = clone(to);
      if (t.updatedAt) out.updatedAt = t.updatedAt;
      return out;
    });
    return n;
  }

  /* ---------- creating trips ---------- */

  /** Merge templates into trip sections. Sections merge by name, items by name within the whole trip
   *  (a "Toothbrush" in two templates appears once). If the rules differ, the larger one wins via max(). */
  function mergeTemplates(templates) {
    const sections = [];
    const secByName = new Map();
    const itemByName = new Map();
    for (const tpl of templates) {
      for (const s of tpl.sections || []) {
        const key = norm(s.name);
        let sec = secByName.get(key);
        if (!sec) {
          sec = { id: uid('s'), name: s.name, srcs: [], items: [] };
          secByName.set(key, sec);
          sections.push(sec);
        }
        sec.srcs.push({ t: tpl.id, s: s.id });
        for (const it of s.items || []) {
          const ik = norm(it.name);
          if (!ik) continue;
          const existing = itemByName.get(ik);
          if (existing) {
            existing.srcs.push({ t: tpl.id, i: it.id });
            existing.qty = combineRules(existing.qty, it.qty);
            existing.baseQty = existing.qty;
            continue;
          }
          const item = { id: uid('i'), name: it.name, qty: it.qty || '', srcs: [{ t: tpl.id, i: it.id }], packed: false, back: false };
          itemByName.set(ik, item);
          sec.items.push(item);
        }
      }
    }
    return sections;
  }

  function combineRules(a, b) {
    a = String(a || '').trim(); b = String(b || '').trim();
    if (!a) return b; if (!b) return a;
    if (tidyRule(a) === tidyRule(b)) return a;
    const na = Number(a); const nb = Number(b);
    if (Number.isFinite(na) && Number.isFinite(nb)) return String(Math.max(na, nb));
    return 'max(' + a + ', ' + b + ')';
  }

  function createTrip({ name, start, end, nights, templates }) {
    const tpls = templates || [];
    return {
      id: uid('trip'),
      name: cleanName(name) || defaultTripName(tpls),
      start: start || '', end: end || '',
      nights: Number.isFinite(nights) && nights >= 0 ? nights : null,
      templateIds: tpls.map(t => t.id),
      sections: mergeTemplates(tpls),
      phase: 'out',
      archived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /** Add a template's items to an existing trip, skipping items it already has. Returns how many were added. */
  function addTemplateToTrip(trip, tpl) {
    const secByName = new Map(trip.sections.map(s => [norm(s.name), s]));
    const itemByName = new Map();
    for (const s of trip.sections) for (const it of s.items) itemByName.set(norm(it.name), it);
    let added = 0;
    for (const s of tpl.sections || []) {
      let sec = secByName.get(norm(s.name));
      for (const it of s.items || []) {
        const have = itemByName.get(norm(it.name));
        if (have) { if (!(have.srcs || []).some(x => x.t === tpl.id)) (have.srcs = have.srcs || []).push({ t: tpl.id, i: it.id }); continue; }
        if (!sec) { sec = { id: uid('s'), name: s.name, srcs: [], items: [] }; secByName.set(norm(s.name), sec); trip.sections.push(sec); }
        const item = { id: uid('i'), name: it.name, qty: it.qty || '', srcs: [{ t: tpl.id, i: it.id }], packed: false, back: false };
        sec.items.push(item); itemByName.set(norm(it.name), item); added++;
      }
      if (sec && !(sec.srcs || []).some(x => x.t === tpl.id)) (sec.srcs = sec.srcs || []).push({ t: tpl.id, s: s.id });
    }
    if (!trip.templateIds.includes(tpl.id)) trip.templateIds.push(tpl.id);
    trip.updatedAt = new Date().toISOString();
    return added;
  }

  function defaultTripName(tpls) {
    if (!tpls.length) return I.t('new_trip_name');
    return tpls.map(t => t.name).join(' + ');
  }

  /** A copy of a trip with all ticks cleared, not archived, ready to reuse. */
  function duplicateTrip(trip) {
    const t = clone(trip);
    t.id = uid('trip');
    t.name = cleanName(trip.name.replace(/\s*\((copy|cópia)( \d+)?\)$/, '') + ' ' + I.t('copy_suffix'));
    t.archived = false; delete t.archivedAt;
    t.phase = 'out';
    t.start = ''; t.end = '';
    t.createdAt = t.updatedAt = new Date().toISOString();
    for (const s of t.sections) {
      s.id = uid('s'); delete s.collapsed;
      for (const it of s.items) { it.id = uid('i'); it.packed = false; it.back = false; delete it.added; }
    }
    return t;
  }

  /* ---------- progress ---------- */

  const tickKey = phase => (phase === 'back' ? 'back' : 'packed');

  /** On the way home, only what you took counts (once you have ticked anything on the way out). */
  function backScopeActive(trip) {
    return trip.sections.some(s => s.items.some(it => it.packed));
  }
  function inScope(trip, item, phase) {
    if ((phase || trip.phase) !== 'back') return true;
    if (!backScopeActive(trip)) return true;
    return item.packed || item.added === 'back';
  }

  function progress(trip, phase) {
    phase = phase || trip.phase;
    const k = tickKey(phase);
    let done = 0; let total = 0; let hidden = 0;
    const sections = trip.sections.map(s => {
      let d = 0; let t = 0;
      for (const it of s.items) {
        if (!inScope(trip, it, phase)) { hidden++; continue; }
        t++; if (it[k]) d++;
      }
      done += d; total += t;
      return { id: s.id, done: d, total: t };
    });
    return { done, total, hidden, sections, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  /* ---------- sharing as text ---------- */

  function qtyLabel(rule, nights) {
    const r = evalQty(rule, nights);
    if (r.qty != null) return r.qty === 1 && !r.usesNights ? '' : '×' + r.qty;
    if (r.needsNights) return '×(' + tidyRule(rule) + ')';
    return '';
  }

  function tripToText(trip, opts) {
    opts = opts || {};
    const phase = opts.phase || trip.phase;
    const k = tickKey(phase);
    const n = tripNights(trip);
    const lines = [];
    const range = formatDateRange(trip.start, trip.end);
    const meta = [range, n != null ? I.n(n, 'night') : ''].filter(Boolean).join(' · ');
    lines.push('🧳 ' + trip.name + (phase === 'back' ? I.t('text_coming_home') : ''));
    if (meta) lines.push(meta);
    for (const s of trip.sections) {
      const items = s.items.filter(it => inScope(trip, it, phase) && (!opts.onlyUnpacked || !it[k]));
      if (!items.length) continue;
      lines.push('');
      lines.push(s.name.toUpperCase());
      for (const it of items) {
        const q = qtyLabel(it.qty, n);
        lines.push((opts.onlyUnpacked ? '• ' : (it[k] ? '☑ ' : '☐ ')) + it.name + (q ? ' ' + q : ''));
      }
    }
    if (lines.length <= 2) lines.push('', opts.onlyUnpacked ? I.t('text_all_packed') : I.t('text_empty'));
    return lines.join('\n');
  }

  function templateToText(tpl) {
    const lines = [(tpl.icon ? tpl.icon + ' ' : '') + tpl.name + ' — ' + I.t('text_packing_list')];
    for (const s of tpl.sections) {
      if (!s.items.length) continue;
      lines.push('', s.name.toUpperCase());
      for (const it of s.items) lines.push('☐ ' + it.name + (it.qty && it.qty !== '1' ? ' ×' + (Number.isFinite(+it.qty) ? it.qty : '(' + tidyRule(it.qty) + ')') : ''));
    }
    return lines.join('\n');
  }

  /* ---------- saving a trip back to a template ---------- */

  /** Build the template as it would look after saving the trip back to it, and describe the changes.
   *  Items belong to the template if one of their sources is that template.
   *  includeOneOffs adds items that came from no template (added on this trip). */
  function planSaveBack(trip, tpl, opts) {
    opts = opts || {};
    const oldItems = new Map();
    const oldSecIds = new Set();
    for (const s of tpl.sections) { oldSecIds.add(s.id); for (const it of s.items) oldItems.set(it.id, { ...it, section: s.name }); }
    const sections = [];
    const added = []; const changed = []; const linkOneOffs = [];
    const seen = new Set();
    for (const s of trip.sections) {
      const secSrc = (s.srcs || []).find(x => x.t === tpl.id);
      const items = [];
      for (const it of s.items) {
        const src = (it.srcs || []).find(x => x.t === tpl.id && oldItems.has(x.i) && !seen.has(x.i));
        if (src) {
          seen.add(src.i);
          const old = oldItems.get(src.i);
          // A merged item keeps the template's own name/rule unless the user changed it on the trip.
          const merged = (it.srcs || []).length > 1;
          const next = {
            id: src.i,
            name: merged && norm(it.name) === norm(old.name) ? old.name : it.name,
            qty: merged && it.baseQty != null && it.qty === it.baseQty ? old.qty : (it.qty || ''),
          };
          if (old.name !== next.name || tidyRule(old.qty) !== tidyRule(next.qty)) changed.push({ from: old, to: next });
          items.push(next);
        } else if (opts.includeOneOffs && !(it.srcs || []).length) {
          const next = { id: uid('ti'), name: it.name, qty: it.qty || '' };
          added.push({ ...next, section: s.name });
          linkOneOffs.push({ tripItemId: it.id, tplItemId: next.id });
          items.push(next);
        }
      }
      if (items.length || (secSrc && oldSecIds.has(secSrc.s))) {
        sections.push({ id: secSrc && oldSecIds.has(secSrc.s) ? secSrc.s : uid('ts'), name: s.name, items });
      }
    }
    const removed = [];
    for (const [id, it] of oldItems) if (!seen.has(id)) removed.push(it);
    const oldSecNames = new Map(tpl.sections.map(s => [s.id, s.name]));
    const renamedSections = sections.filter(s => oldSecNames.has(s.id) && oldSecNames.get(s.id) !== s.name)
      .map(s => ({ from: oldSecNames.get(s.id), to: s.name }));
    const newSections = sections.filter(s => !oldSecIds.has(s.id)).map(s => s.name);
    // Order of the things both versions share: sections, then items.
    const keptSecs = new Set(sections.map(s => s.id));
    const oldSeq = tpl.sections.filter(s => keptSecs.has(s.id)).map(s => s.id + ':' + s.items.filter(i => seen.has(i.id)).map(i => i.id).join(','));
    const newSeq = sections.filter(s => oldSecIds.has(s.id)).map(s => s.id + ':' + s.items.filter(i => oldItems.has(i.id)).map(i => i.id).join(','));
    const oldFlat = tpl.sections.flatMap(s => s.items.map(i => i.id)).filter(id => seen.has(id)).join(',');
    const newFlat = sections.flatMap(s => s.items.map(i => i.id)).filter(id => oldItems.has(id)).join(',');
    const reordered = oldSeq.map(x => x.split(':')[0]).join(',') !== newSeq.map(x => x.split(':')[0]).join(',') || oldFlat !== newFlat;
    const result = { ...clone(tpl), sections, updatedAt: new Date().toISOString() };
    const count = added.length + removed.length + changed.length + renamedSections.length + newSections.length + (reordered ? 1 : 0);
    return { template: result, added, removed, changed, renamedSections, newSections, reordered, linkOneOffs, count };
  }

  /** Apply a save-back plan: replace the template and link the trip's one-off items to it. */
  function applySaveBack(state, tripId, plan) {
    const ti = state.templates.findIndex(t => t.id === plan.template.id);
    if (ti < 0) return false;
    state.templates[ti] = plan.template;
    const trip = state.trips.find(t => t.id === tripId);
    if (trip) {
      const links = new Map(plan.linkOneOffs.map(l => [l.tripItemId, l.tplItemId]));
      for (const s of trip.sections) {
        const tplSec = plan.template.sections.find(ts => ts.name === s.name);
        if (tplSec && !(s.srcs || []).some(x => x.t === plan.template.id)) (s.srcs = s.srcs || []).push({ t: plan.template.id, s: tplSec.id });
        for (const it of s.items) if (links.has(it.id)) it.srcs = [{ t: plan.template.id, i: links.get(it.id) }];
      }
      trip.updatedAt = new Date().toISOString();
    }
    return true;
  }

  /** A new template made from a trip (ticks dropped). */
  function templateFromTrip(trip, name) {
    return {
      id: uid('tpl'), name: cleanName(name) || trip.name, icon: '🧳',
      sections: trip.sections.map(s => ({ id: uid('ts'), name: s.name, items: s.items.map(it => ({ id: uid('ti'), name: it.name, qty: it.qty || '' })) })),
      updatedAt: new Date().toISOString(),
    };
  }

  /* ---------- state & backup validation ---------- */

  function emptyState() {
    return { version: DATA_VERSION, templates: starterTemplates(), trips: [], settings: { hidePacked: false } };
  }

  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

  /** Clean up untrusted data into a well-formed state. Collects problems in errors[].
   *  Throws only if the overall shape is unusable. */
  function sanitizeState(raw, errors) {
    errors = errors || [];
    if (!isObj(raw)) throw new Error(I.t('e_not_data'));
    const data = isObj(raw.data) && (raw.app === 'trip-checklist' || Array.isArray(raw.data.templates)) ? raw.data : raw;
    if (!Array.isArray(data.templates) && !Array.isArray(data.trips)) throw new Error(I.t('e_nothing'));
    const ids = new Set();
    const freshId = (id, prefix) => {
      let v = typeof id === 'string' && /^[\w-]{1,64}$/.test(id) ? id : '';
      if (!v || ids.has(v)) v = uid(prefix);
      ids.add(v);
      return v;
    };
    const cleanItems = (arr, where, withTicks) => {
      if (!Array.isArray(arr)) { errors.push(I.t('e_items_missing', { w: where })); return []; }
      const out = [];
      arr.forEach((it, k) => {
        if (!isObj(it) || !cleanName(it.name)) { errors.push(I.t('e_item_noname', { w: where, k: k + 1 })); return; }
        let qty = typeof it.qty === 'number' ? String(it.qty) : (typeof it.qty === 'string' ? it.qty.trim().slice(0, MAX_RULE) : '');
        if (qty && !isValidRule(qty)) { errors.push(I.t('e_bad_qty', { w: where, q: qty, name: cleanName(it.name) })); qty = ''; }
        const item = { id: freshId(it.id, withTicks ? 'i' : 'ti'), name: cleanName(it.name), qty };
        if (withTicks) {
          item.srcs = Array.isArray(it.srcs) ? it.srcs.filter(x => isObj(x) && typeof x.t === 'string' && typeof x.i === 'string').map(x => ({ t: x.t, i: x.i })) : [];
          item.packed = it.packed === true; item.back = it.back === true;
          if (it.added === 'out' || it.added === 'back') item.added = it.added;
          if (typeof it.baseQty === 'string' && isValidRule(it.baseQty)) item.baseQty = it.baseQty.slice(0, 120);
        }
        out.push(item);
      });
      return out;
    };
    const cleanSections = (arr, where, withTicks) => {
      if (!Array.isArray(arr)) { errors.push(I.t('e_sections_missing', { w: where })); return []; }
      const out = [];
      arr.forEach((s, k) => {
        if (!isObj(s)) { errors.push(I.t('e_section_bad', { w: where, k: k + 1 })); return; }
        const sec = { id: freshId(s.id, withTicks ? 's' : 'ts'), name: cleanName(s.name) || I.t('section_n', { k: k + 1 }), items: cleanItems(s.items, where + ' › ' + (cleanName(s.name) || I.t('w_section', { k: k + 1 })), withTicks) };
        if (withTicks) {
          sec.srcs = Array.isArray(s.srcs) ? s.srcs.filter(x => isObj(x) && typeof x.t === 'string' && typeof x.s === 'string').map(x => ({ t: x.t, s: x.s })) : [];
          if (s.collapsed === true) sec.collapsed = true;
        }
        out.push(sec);
      });
      return out;
    };
    const templates = [];
    (Array.isArray(data.templates) ? data.templates : []).forEach((t, k) => {
      if (!isObj(t) || !cleanName(t.name)) { errors.push(I.t('e_tpl_noname', { k: k + 1 })); return; }
      const tpl = { id: freshId(t.id, 'tpl'), name: cleanName(t.name), icon: typeof t.icon === 'string' ? t.icon.slice(0, 8) : '', sections: cleanSections(t.sections, I.t('w_template', { name: cleanName(t.name) }), false) };
      if (t.starter === true) tpl.starter = true;
      if (typeof t.updatedAt === 'string') tpl.updatedAt = t.updatedAt.slice(0, 40);
      templates.push(tpl);
    });
    const trips = [];
    (Array.isArray(data.trips) ? data.trips : []).forEach((t, k) => {
      if (!isObj(t) || !cleanName(t.name)) { errors.push(I.t('e_trip_noname', { k: k + 1 })); return; }
      const nights = Number.isInteger(t.nights) && t.nights >= 0 && t.nights < 1000 ? t.nights : null;
      const trip = {
        id: freshId(t.id, 'trip'), name: cleanName(t.name),
        start: ISO_DATE.test(t.start) ? t.start : '', end: ISO_DATE.test(t.end) ? t.end : '', nights,
        templateIds: Array.isArray(t.templateIds) ? t.templateIds.filter(x => typeof x === 'string') : [],
        sections: cleanSections(t.sections, I.t('w_trip', { name: cleanName(t.name) }), true),
        phase: t.phase === 'back' ? 'back' : 'out',
        archived: t.archived === true,
        createdAt: typeof t.createdAt === 'string' ? t.createdAt.slice(0, 40) : new Date().toISOString(),
        updatedAt: typeof t.updatedAt === 'string' ? t.updatedAt.slice(0, 40) : new Date().toISOString(),
      };
      if (trip.archived && typeof t.archivedAt === 'string') trip.archivedAt = t.archivedAt.slice(0, 40);
      trips.push(trip);
    });
    const settings = { hidePacked: isObj(data.settings) && data.settings.hidePacked === true };
    return { version: DATA_VERSION, templates, trips, settings };
  }

  /** Validate an imported backup (already JSON-parsed). */
  function validateBackup(raw) {
    const errors = [];
    try {
      const state = sanitizeState(raw, errors);
      const count = (arr) => arr.reduce((n, x) => n + x.sections.reduce((m, s) => m + s.items.length, 0), 0);
      const summary = {
        templates: state.templates.length,
        trips: state.trips.filter(t => !t.archived).length,
        archived: state.trips.filter(t => t.archived).length,
        items: count(state.templates) + count(state.trips),
        exportedAt: isObj(raw) && typeof raw.exportedAt === 'string' ? raw.exportedAt : null,
      };
      if (!summary.templates && !state.trips.length) return { ok: false, errors: [I.t('e_empty')].concat(errors), state: null, summary };
      return { ok: true, errors, state, summary };
    } catch (e) {
      return { ok: false, errors: [e.message], state: null, summary: null };
    }
  }

  /** The backup without its export time: what the Drive copy stores, so Drive and the manual file share one format. */
  function backupBody(state) {
    return { app: 'trip-checklist', version: DATA_VERSION, data: clone(state) };
  }

  function makeBackup(state) {
    const b = backupBody(state);
    return { app: b.app, version: b.version, exportedAt: new Date().toISOString(), data: b.data };
  }

  /** Merge an imported state into the current one: add what is new, skip exact duplicates,
   *  and give new ids to anything whose id is taken by something different. */
  function mergeStates(current, incoming) {
    const out = clone(current);
    let added = 0; let skipped = 0;
    const merge = (list, items, prefix) => {
      const byId = new Map(list.map(x => [x.id, x]));
      for (const x of items) {
        const have = byId.get(x.id);
        if (have) {
          if (stableStr(stripTimes(have)) === stableStr(stripTimes(x))) { skipped++; continue; }
          x.id = uid(prefix);
        }
        list.push(x); added++;
      }
    };
    merge(out.templates, clone(incoming.templates), 'tpl');
    merge(out.trips, clone(incoming.trips), 'trip');
    return { state: out, added, skipped };
  }
  function stableStr(v) {
    if (Array.isArray(v)) return '[' + v.map(stableStr).join(',') + ']';
    if (isObj(v)) return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stableStr(v[k])).join(',') + '}';
    return JSON.stringify(v);
  }
  function stripTimes(x) { const c = { ...x }; delete c.updatedAt; delete c.createdAt; return c; }

  const api = {
    DATA_VERSION, uid, clone, norm, cleanName,
    evalQty, isValidRule, tidyRule, parseItemInput, parseSpokenItems, qtyLabel,
    nightsBetween, tripNights, formatDateRange, parseISODate,
    starterTemplates, localizeStarters, mergeTemplates, addTemplateToTrip, combineRules, createTrip, duplicateTrip,
    progress, inScope, backScopeActive, tickKey,
    tripToText, templateToText,
    planSaveBack, applySaveBack, templateFromTrip,
    emptyState, sanitizeState, validateBackup, backupBody, makeBackup, mergeStates,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TC = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
