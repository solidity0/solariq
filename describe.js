// SolarIQ "Describe the customer's needs": turns a plain-language description into appliance rows,
// then builds the quote. Everything it fills in stays editable in the appliance table.
// parseBrief() is pure (no DOM) so it can be tested outside the browser.
(function (root) {
  'use strict';

  const NUMBER_WORDS = {
    a: 1, an: 1, one: 1, single: 1, two: 2, pair: 2, couple: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
    eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, dozen: 12,
  };

  // Appliances SolarIQ already has a row for (ids from DEFAULT_APPLIANCES), most specific first
  // kind 'row' = existing table row; kind 'custom' = added under Custom Devices with these defaults
  const DICTIONARY = [
    { re: /\binverter\s*(ac|a\/c|air\s*con\w*)\b/, kind: 'ac', inverter: true, label: 'Inverter AC' },
    { re: /\b(air\s*con\w*|aircon|a\/c|acs?|split\s*units?)\b/, kind: 'ac', label: 'AC' },
    { re: /\b(deep|chest)\s*freezers?\b|\bfreezers?\b/, kind: 'custom', name: 'Deep Freezer', watts: 250, hours: 12 },
    { re: /\b(fridges?|refrigerators?)\b/, kind: 'row', id: 'fridge', label: 'Fridge' },
    { re: /\b(decoders?|dstv|gotv|startimes|satellite)\b/, kind: 'row', id: 'decoder', label: 'Decoder' },
    { re: /\b(tvs?|televisions?|telly)\b/, kind: 'row', id: 'tv', label: 'TV' },
    { re: /\b(cctv|cameras?|security\s*cameras?)\b/, kind: 'row', id: 'cctv', label: 'CCTV' },
    { re: /\b(security|flood|outdoor|street)\s*lights?\b|\bfloodlights?\b/, kind: 'custom', name: 'Security Light', watts: 50, hours: 12 },
    { re: /\b(ceiling|standing|wall|rechargeable)?\s*fans?\b/, kind: 'row', id: 'fan', label: 'Fan' },
    { re: /\blaptops?\b/, kind: 'row', id: 'laptop', label: 'Laptop' },
    { re: /\b(desktops?|computers?|pcs?|monitors?)\b/, kind: 'custom', name: 'Desktop Computer', watts: 200, hours: 8 },
    { re: /\b(starlink)\b/, kind: 'custom', name: 'Starlink', watts: 75, hours: 24 },
    { re: /\b(routers?|wi-?fi|modems?|mifi|internet)\b/, kind: 'custom', name: 'Router / WiFi', watts: 15, hours: 24 },
    { re: /\b(water\s*heaters?|heaters?|geysers?)\b/, kind: 'custom', name: 'Water Heater', watts: 2000, hours: 1 },
    { re: /\b(bulbs?|lamps?|led|leds|lights?|lighting|light\s*points?)\b/, kind: 'row', id: 'light', label: 'LED Light' },
    { re: /\b(pumping\s*machines?|water\s*pumps?|pumps?|borehole)\b/, kind: 'row', id: 'pump', label: 'Water Pump' },
    { re: /\b(washing\s*machines?|washers?)\b/, kind: 'row', id: 'washing', label: 'Washing Machine' },
    { re: /\bblenders?\b/, kind: 'row', id: 'blender', label: 'Blender' },
    { re: /\b(pressing\s*)?irons?\b/, kind: 'row', id: 'iron', label: 'Iron' },
    { re: /\b(phones?|chargers?|phone\s*chargers?)\b/, kind: 'row', id: 'mobile', label: 'Mobile Charger' },
    { re: /\b(pos(\s*machines?|\s*terminals?)?)\b/, kind: 'custom', name: 'POS Terminal', watts: 10, hours: 12 },
    { re: /\bmicrowaves?\b/, kind: 'custom', name: 'Microwave', watts: 1000, hours: 0.5 },
    { re: /\bprinters?\b/, kind: 'custom', name: 'Printer', watts: 300, hours: 1 },
    { re: /\b(sound\s*systems?|home\s*theat(re|er)s?|speakers?)\b/, kind: 'custom', name: 'Sound System', watts: 150, hours: 4 },
    { re: /\b(electric\s*)?kettles?\b/, kind: 'custom', name: 'Electric Kettle', watts: 1500, hours: 0.25 },
    { re: /\b(cookers?|hot\s*plates?|electric\s*stoves?)\b/, kind: 'custom', name: 'Electric Cooker', watts: 2000, hours: 1 },
    { re: /\b(water\s*)?dispensers?\b/, kind: 'custom', name: 'Water Dispenser', watts: 500, hours: 2 },
    { re: /\b(hair\s*dryers?|dryers?)\b/, kind: 'custom', name: 'Hair Dryer', watts: 1200, hours: 0.25 },
  ];

  const AC_ROWS = [
    { id: 'ac1hp', hp: 1 }, { id: 'ac15hp', hp: 1.5 }, { id: 'ac2hp', hp: 2 },
  ];
  const INV_AC_ROWS = [{ id: 'invac1hp', hp: 1 }, { id: 'invac15hp', hp: 1.5 }];
  const HEAVY_W = 1500;

  function normalise(text) {
    return String(text || '').toLowerCase()
      .replace(/(\d),(\d{3})/g, '$1$2')               // 1,500 → 1500
      .replace(/(\d)\s*½/g, '$1.5').replace(/\bone and (a )?half\b/g, '1.5')
      .replace(/×/g, 'x');
  }
  const numWord = w => (w in NUMBER_WORDS ? NUMBER_WORDS[w] : parseFloat(w));

  // Hours per day said in a segment, or null
  function readHours(s) {
    if (/\b(24\s*\/\s*7|24\s*hours?|24\s*hrs?|all\s*day|day\s*and\s*night|round\s*the\s*clock|always\s*on)\b/.test(s)) return 24;
    const m = s.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b/);
    if (m) return Math.min(24, parseFloat(m[1]));
    if (/\b(overnight|all\s*night|at\s*night|night\s*time)\b/.test(s)) return 12;
    return null;
  }

  // Strip units and dates so the remaining number is the quantity
  function readQuantity(s) {
    const cleaned = s
      .replace(/(\d+(?:\.\d+)?)\s*(hp|horse\s*power|kva|kw|watts?|w|hours?|hrs?|h|ah|v|volts?|bed\s*rooms?|bedrooms?|br|days?)\b/g, ' ')
      .replace(/24\s*\/\s*7/g, ' ');
    const x = cleaned.match(/\bx\s*(\d+)\b|\b(\d+)\s*x\b/);
    if (x) return parseInt(x[1] || x[2]);
    const words = cleaned.match(/\b(\d+|a|an|one|single|two|pair|couple|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|dozen)\b/);
    if (!words) return 1;
    const n = numWord(words[1]);
    return n > 0 ? Math.round(n) : 1;
  }

  function readWatts(s) {
    const kw = s.match(/(\d+(?:\.\d+)?)\s*(kw|kva)\b/);
    if (kw) return Math.round(parseFloat(kw[1]) * 1000);
    const w = s.match(/(\d+(?:\.\d+)?)\s*(w|watts?)\b/);
    return w ? Math.round(parseFloat(w[1])) : null;
  }
  const readHp = s => { const m = s.match(/(\d+(?:\.\d+)?)\s*(hp|horse\s*power)\b/); return m ? parseFloat(m[1]) : null; };

  /**
   * parseBrief(text, opts) → { items, property, location, gridHours, clientName, clientPhone, unknown, warnings }
   * items: { kind: 'row'|'custom', id?, name, qty, hours, watts?, hp?, label }
   * opts.locations: list of location names to match (from the Location select)
   */
  function parseBrief(text, opts) {
    opts = opts || {};
    const raw = String(text || '');
    const src = normalise(raw);
    const out = { items: [], property: null, location: null, gridHours: null, clientName: null, clientPhone: null, unknown: [], warnings: [] };

    // Whole-text facts
    const br = src.match(/(\d+|one|two|three|four|five)\s*-?\s*(bed\s*rooms?|bedrooms?|br)\b/);
    if (br) { const n = Math.max(1, Math.min(5, numWord(br[1]))); out.property = n + 'BR'; }
    else if (/\bduplex\b/.test(src)) out.property = 'duplex';
    else if (/\b(shop|office|church|mosque|school|hotel|clinic|hospital|business|commercial|factory|warehouse)\b/.test(src)) out.property = 'commercial';
    if (/\bduplex\b/.test(src)) out.property = 'duplex';
    (opts.locations || []).some(loc => {
      const l = String(loc).toLowerCase().replace(/\s*fct$/, '');
      if (l && l !== 'other' && new RegExp('\\b' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(src)) { out.location = loc; return true; }
      return false;
    });
    const grid = src.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\s*(?:of\s*)?(?:grid|nepa|phcn|public\s*power|power\s*supply|light\s*supply)/)
      || src.match(/(?:grid|nepa|phcn|public\s*power)[^.,;\n]*?(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)/);
    if (grid) out.gridHours = Math.min(24, parseFloat(grid[1]));
    const phone = raw.match(/(\+?234[\s-]?|0)[789][01]\d[\s-]?\d{3}[\s-]?\d{4}/);
    if (phone) out.clientPhone = phone[0].replace(/[\s-]/g, '');
    const name = raw.match(/\b(?:for|client|customer|name)\s*[:\-]?\s*((?:mr|mrs|miss|ms|dr|chief|engr|pastor|alhaji)\.?\s+[A-Z][\w'-]+(?:\s+[A-Z][\w'-]+)?)/i)
      || raw.match(/\b(?:client|customer|name)\s*[:\-]\s*([A-Z][\w'-]+(?:\s+[A-Z][\w'-]+)?)/);
    if (name) out.clientName = name[1].trim();

    // Appliances, one segment at a time
    // Phone numbers and sentence breaks would otherwise read as quantities
    const body = src.replace(/(\+?234[\s-]?|\b0)[789][01]\d[\s-]?\d{3}[\s-]?\d{4}/g, ' ');
    const segments = body.split(/[,;\n]+|\.(?!\d)|\s(?:and|plus|also|then|&)\s|\swith\s(?=\S)/).map(s => s.trim()).filter(Boolean);
    const merged = new Map();
    const add = item => {
      const key = item.kind === 'ac' ? 'ac:' + (item.inverter ? 'inv' : 'std') + '@' + item.hp
        : item.kind === 'row' ? item.id
        : 'custom:' + item.name + '@' + (item.watts || '');
      const prev = merged.get(key);
      if (prev) { prev.qty += item.qty; if (item.hours != null) prev.hours = item.hours; }
      else merged.set(key, item);
    };
    segments.forEach(seg => {
      if (/^(i|we|they|he|she|customer|client)?\s*(want|need|has|have|wants|needs)?\s*(solar|a solar|an? inverter|inverter system|system|backup|power)?\s*(for|in|at)?\s*$/.test(seg)) return;
      const hit = DICTIONARY.find(d => d.re.test(seg));
      if (!hit) {
        if (/\d|\b(bed|room|duplex|flat|grid|nepa|hours?|days?|budget|naira|₦|mr|mrs|for|client)\b/.test(seg) || seg.length < 3) return;
        out.unknown.push(seg);
        return;
      }
      const qty = readQuantity(seg);
      const hours = readHours(seg);
      const watts = readWatts(seg);
      if (hit.kind === 'ac') {
        const hp = readHp(seg) || (watts ? +(watts / 746).toFixed(2) : (hit.inverter ? 1.5 : 1.5));
        add({ kind: 'ac', inverter: !!hit.inverter, hp, qty, hours, label: `${hit.label} (${hp}hp)` });
      } else if (hit.kind === 'row') {
        const hp = hit.id === 'pump' ? readHp(seg) : null;
        const w = hp ? Math.round(hp * 746) : watts;
        add({ kind: 'row', id: hit.id, qty, hours, watts: w || null, label: hit.label });
      } else {
        add({ kind: 'custom', name: hit.name, qty, hours: hours != null ? hours : hit.hours, watts: watts || hit.watts, label: hit.name });
      }
    });

    // Place ACs on matching table rows; extra sizes become custom rows
    const usedRows = new Set();
    merged.forEach(item => {
      if (item.kind !== 'ac') { out.items.push(item); return; }
      const rows = item.inverter ? INV_AC_ROWS : AC_ROWS;
      const exact = rows.find(r => r.hp === item.hp && !usedRows.has(r.id));
      const free = exact || rows.find(r => !usedRows.has(r.id));
      if (free) {
        usedRows.add(free.id);
        out.items.push({ kind: 'row', id: free.id, qty: item.qty, hours: item.hours, hp: item.hp, label: item.label });
      } else {
        out.items.push({ kind: 'custom', name: item.label, qty: item.qty, hours: item.hours != null ? item.hours : 6,
          watts: Math.round(item.hp * 746 * (item.inverter ? 0.4 : 1)), label: item.label });
      }
    });

    out.items.forEach(it => {
      const w = it.watts || (it.hp ? it.hp * 746 : 0);
      if (w >= HEAVY_W) out.warnings.push(`${it.label} draws about ${Math.round(w).toLocaleString('en-NG')} W — confirm the customer wants it on solar, as it makes the system much bigger.`);
    });
    return out;
  }

  const api = { parseBrief };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SIQBrief = api;
})(typeof window !== 'undefined' ? window : this);

// ── Page glue (browser only) ─────────────────────────────────
if (typeof window !== 'undefined') (function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function locationNames() {
    return [...(document.getElementById('client-location')?.options || [])].map(o => o.text);
  }

  // Fill the design from a parsed brief, replacing what is in the table now
  function applyBrief(p) {
    DEFAULT_APPLIANCES.forEach(a => { state.appliances[a.id] = { qty: 0, hours: a.defaultHours }; });
    state.customAppliances = [];
    p.items.forEach((it, i) => {
      if (it.kind === 'row') {
        const a = DEFAULT_APPLIANCES.find(x => x.id === it.id);
        if (!a) return;
        const row = state.appliances[it.id];
        row.qty = it.qty;
        if (it.hours != null) row.hours = it.hours;
        if (a.hp && it.hp) row.hp = it.hp;
        else if (!a.hp && it.watts) row.watts = it.watts;
      } else {
        state.customAppliances.push({ id: 'custom_' + Date.now() + '_' + i, name: it.name, watts: it.watts, qty: it.qty, hours: it.hours != null ? it.hours : 4 });
      }
    });
    const set = (id, v) => { const el = document.getElementById(id); if (el && v != null) el.value = v; };
    set('property-type', p.property);
    if (p.location) {
      const sel = document.getElementById('client-location');
      const opt = [...sel.options].find(o => o.text === p.location);
      if (opt) { sel.value = opt.value; if (typeof onLocationChange === 'function') onLocationChange(); }
    }
    set('grid-hours', p.gridHours);
    if (p.clientName && !document.getElementById('client-name').value.trim()) set('client-name', p.clientName);
    if (p.clientPhone && !document.getElementById('client-phone').value.trim()) set('client-phone', p.clientPhone);
    renderApplianceGrid();
    renderCustomList();
    DEFAULT_APPLIANCES.forEach(a => updateRowCalc(a.id));
    saveToStorage();
    recalculate();
  }

  function renderResult(p) {
    const el = document.getElementById('brief-result');
    if (!el) return;
    const rows = p.items.map(it => {
      const size = it.hp ? `${it.hp}hp` : it.watts ? `${it.watts}W` : 'default W';
      const hrs = it.hours != null ? `${it.hours}h/day` : 'default hours';
      return `<li><strong>${it.qty} × ${esc(it.label)}</strong> <span>${size} · ${hrs}${it.kind === 'custom' ? ' · custom device' : ''}</span></li>`;
    }).join('');
    const facts = [
      p.property && `Property: ${esc(document.querySelector(`#property-type option[value="${p.property}"]`)?.text || p.property)}`,
      p.location && `Location: ${esc(p.location)}`,
      p.gridHours != null && `Grid: ${p.gridHours} h/day`,
      p.clientName && `Client: ${esc(p.clientName)}`,
    ].filter(Boolean);
    el.innerHTML = `
      <div class="brief-found">✓ Found ${p.items.length} appliance type${p.items.length === 1 ? '' : 's'}${facts.length ? ' · ' + facts.join(' · ') : ''}</div>
      <ul class="brief-list">${rows}</ul>
      ${p.warnings.map(w => `<div class="brief-warn">⚠ ${esc(w)}</div>`).join('')}
      ${p.unknown.length ? `<div class="brief-warn">Not recognised: ${p.unknown.map(u => `“${esc(u)}”`).join(', ')}. Add them with <em>+ Add Custom Device</em> below the table.</div>` : ''}
      <div class="brief-note">Check the appliance table below and change anything: quantities, hp, watts and hours are all editable. The quote updates as you edit.</div>`;
  }

  window.buildFromBrief = async function (makeQuote) {
    const text = document.getElementById('design-brief')?.value || '';
    if (!text.trim()) { showToast('Describe what the customer wants first', 'warn'); return; }
    const p = SIQBrief.parseBrief(text, { locations: locationNames() });
    if (!p.items.length) {
      renderResult(p);
      showToast('No appliances recognised. Try naming them, e.g. "2 ACs 1.5hp, 6 fans, fridge".', 'warn');
      return;
    }
    const inUse = Object.values(state.appliances || {}).some(a => a && a.qty > 0) || (state.customAppliances || []).length > 0;
    if (inUse && !confirm('This replaces the appliances already in this design. Continue?')) return;
    applyBrief(p);
    renderResult(p);
    if (makeQuote) {
      if (typeof generateQuote === 'function') await generateQuote();
    } else {
      document.getElementById('appliance-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Reopen a saved design or quote in New Design so it can be changed and re-quoted
  window.editDesignFromAudit = function (audit) {
    if (!audit) return;
    const inUse = Object.values(state.appliances || {}).some(a => a && a.qty > 0) || (state.customAppliances || []).length > 0;
    if (inUse && !confirm('This replaces the design you are working on now. Continue?')) return;
    state.appliances = JSON.parse(JSON.stringify(audit.appliances || {}));
    initAppliances();
    state.customAppliances = JSON.parse(JSON.stringify(audit.customAppliances || []));
    state.design = Object.assign({}, audit.design || {});
    const set = (id, v) => { const el = document.getElementById(id); if (el && v != null) el.value = v; };
    set('client-name', audit.clientName === 'Unnamed Client' || audit.clientName === 'Client' ? '' : audit.clientName);
    set('client-phone', audit.clientPhone);
    set('property-type', audit.propertyType);
    set('client-location', audit.location);
    set('grid-hours', audit.gridHours);
    set('design-brief', audit.brief || '');
    document.getElementById('brief-result') && (document.getElementById('brief-result').innerHTML = '');
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    renderApplianceGrid();
    renderCustomList();
    DEFAULT_APPLIANCES.forEach(a => updateRowCalc(a.id));
    showPage('new-audit');
    recalculate();
    showToast('Design loaded. Edit it, then save or generate a new quote.', 'info');
  };
  window.editDesignFromQuote = function () {
    const q = window._currentQuote;
    if (!q) return;
    editDesignFromAudit(q._auditSnapshot || state.audits.find(a => a.id === q.auditId));
  };
})();
