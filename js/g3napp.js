/* G3n Home. One web component, <g3n-panel>, with no dependencies and no build step.
 * Home Assistant gives it a `hass` object and a new one at every change; the demo on the website gives it a simulated one.
 * Layout of this file: 1 helpers and icons, 2 the model (rooms, problems, energy), 3 views, 4 actions, 5 the element, 6 styles. */
(() => {
if (typeof customElements === 'undefined' || customElements.get('g3n-panel')) return;

// ---------- 1. helpers ----------
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dom = id => id.slice(0, id.indexOf('.'));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const DEAD = ['unavailable', 'unknown'], MOVING = ['locking', 'unlocking', 'opening', 'closing', 'arming', 'pending', 'returning'];
const IC = {
  home: 'M4 11 12 4l8 7v9H4z', away: 'M14 4h5v16h-5M4 12h10M10 8l4 4-4 4', night: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z',
  light: 'M9 17a7 7 0 1 1 6 0v2H9zM10 22h4', switch: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3', cover: 'M4 4h16v16H4zM4 9h16M4 14h16',
  climate: 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z', fan: 'M12 12c0-5-1-8 2-8s3 5-2 8c5 0 8-1 8 2s-5 3-8-2c0 5 1 8-2 8s-3-5 2-8c-5 0-8 1-8-2s5-3 8 2',
  lock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3', unlock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 7.6-1.7', media: 'M7 4h10v16H7zM12 8h.1M12 16a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  camera: 'M3 7h12v10H3zM15 11l6-3v8l-6-3', vacuum: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M8 9h8M12 14h.1', alarm: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  scene: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18', script: 'M6 4l13 8-13 8z', button: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 9v6M9 12h6',
  door: 'M6 21V4h11v17M3 21h18M14 12h.1', water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', fire: 'M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10z',
  motion: 'M13 5h.1M12 8l-1 6 4 3 1 5M11 14l-3 7M12 9l4 3M12 8l-4 2-1 3', bolt: 'M13 2 5 13h6l-1 9 9-12h-6z', battery: 'M3 8h15v8H3zM21 11v2M7 11v2', sensor: 'M4 19V9M10 19V5M16 19v-7M21 19H3',
  bell: 'M12 4a5 5 0 0 0-5 5v5l-2 3h14l-2-3V9a5 5 0 0 0-5-5M10 20h4', history: 'M12 7v5l3 2M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16', rules: 'M6 6h12M6 6l-3 0M9 12h12M3 12h2M6 18h8M18 18h3', more: 'M4 6h16M4 12h16M4 18h16',
  back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6 6 18', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', stop: 'M7 7h10v10H7z', prev: 'M18 6l-8 6 8 6zM6 6v12', next: 'M6 6l8 6-8 6zM18 6v12', pause: 'M8 6v12M16 6v12', play: 'M7 5l12 7-12 7z',
  star: 'M12 4l2.5 5.2 5.5.7-4 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4-3.9 5.5-.7z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', offline: 'M4 4l16 16M7 13a8 8 0 0 1 3-2M3 9a13 13 0 0 1 4-3M13 6a13 13 0 0 1 8 3M12 18h.1', ok: 'M5 12l5 5L19 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',
};
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k] || IC.sensor}"/></svg>`;
const DOMAINS = ['light', 'switch', 'input_boolean', 'cover', 'valve', 'climate', 'water_heater', 'humidifier', 'fan', 'lock', 'media_player', 'camera', 'vacuum', 'alarm_control_panel', 'scene', 'script', 'button', 'input_button', 'select', 'input_select', 'number', 'input_number', 'sensor', 'binary_sensor'];
const DANGER = ['moisture', 'smoke', 'gas', 'carbon_monoxide'], OPENING = ['door', 'window', 'garage_door', 'opening'];

// Turn the children of `a` into the children of `b`, touching only what changed. Keeps focus, scroll and a slider being dragged.
function morph(a, b, busy) {
  const want = [...b.childNodes];
  want.forEach((n, i) => {
    let o = a.childNodes[i];
    if (!o) return a.append(n);
    const k = n.dataset?.k;
    if (k !== o.dataset?.k) {
      const f = k == null ? null : [...a.childNodes].find((x, j) => j > i && x.dataset?.k === k);
      a.insertBefore(f || n, o);
      if (!f) return;
      o = f;
    }
    if (o.nodeName !== n.nodeName) return o.replaceWith(n);
    if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
    if (o === busy) return;
    for (const t of [...o.attributes]) if (!n.hasAttribute(t.name) && !(o.dataset.cam && t.name === 'src')) o.removeAttribute(t.name);
    for (const t of n.attributes) if (o.getAttribute(t.name) !== t.value) { o.setAttribute(t.name, t.value); if (t.name === 'value') o.value = t.value; }
    if (o.nodeName === 'INPUT' && o.type === 'range' && o.value !== n.getAttribute('value')) o.value = n.getAttribute('value');
    if (o.nodeName === 'INPUT' && o.type === 'checkbox') o.checked = n.hasAttribute('checked');
    if (o.nodeName === 'SELECT') { if (o.innerHTML !== n.innerHTML) o.innerHTML = n.innerHTML; return; }
    morph(o, n, busy);
  });
  while (a.childNodes.length > want.length) a.lastChild.remove();
}

class G3nPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.o = {};                       // options from the host page: {demo, layout:'wall'|'phone', idle, theme}
    this.ui = { tab: 'home', room: null, edit: false, dlg: null, sub: null, all: {}, form: {} };
    this.p = {};                       // saved per person in Home Assistant: favourites, hidden, meter, contract, checks
    this.d = {};                       // saved on this device: wall tablet, idle time, theme
    this.opt = new Map();              // what we asked for and have not seen confirmed yet
    this.log = []; this.notes = {}; this.seen = new Set(); this.pend = {};
    this.last = Date.now();
  }
  set options(o) { this.o = o || {}; this.toggleAttribute('demo', !!this.o.demo); this._dirty(); }
  set panel(p) { this._panel = p; const f = p?.config?.font; if (f && !document.fonts?.check('16px "Hanken Grotesk"') && !G3nPanel.font) { G3nPanel.font = 1; const x = new FontFace('Hanken Grotesk', `url(${f})`, { weight: '100 900' }); x.load().then(() => document.fonts.add(x)).catch(() => {}); } }
  set narrow(v) { if (v !== this._narrow) { this._narrow = v; this._dirty(); } }
  set route(v) { this._route = v; }
  get hass() { return this._h; }
  set hass(v) {
    const old = this._h; this._h = v;
    if (!v) return;
    if (!old) { this._start(); return this._dirty(true); }
    let hit = old.language !== v.language || old.connected !== v.connected || old.themes?.darkMode !== v.themes?.darkMode;
    if (old.entities !== v.entities || old.devices !== v.devices || old.areas !== v.areas || old.floors !== v.floors) { this.M = null; hit = true; }
    if (old.states !== v.states) {
      for (const id in v.states) {
        const a = old.states[id], b = v.states[id];
        if (a === b) continue;
        if (!a) { this.M = null; hit = true; }
        const w = this.opt.get(id);
        if (w && (Date.now() > w.until || w.done(b))) this.opt.delete(id);
        if (this.M?.known.has(id)) hit = true;
        if (a && a.state !== b.state) this._happened(id, a, b);
      }
      for (const id in old.states) if (!v.states[id]) { this.M = null; hit = true; break; }
    }
    if (hit) this._dirty();
  }

  // ---------- language and numbers ----------
  t(it, en) { return (this._h?.language || 'it').startsWith('it') ? it : en; }
  get loc() { return this.t('it-IT', 'en-GB'); }
  n(x, d = 1) { return new Intl.NumberFormat(this.loc, { maximumFractionDigits: d }).format(x); }
  deg(x) { return x == null || isNaN(x) ? '' : this.n(+x, 1) + '°'; }
  now() { return this.o.clock ? this.o.clock() : new Date(); }
  time(x) { return new Intl.DateTimeFormat(this.loc, { hour: '2-digit', minute: '2-digit' }).format(x); }
  kw(w) { return Math.abs(w) < 1000 ? this.n(w, 0) + ' W' : new Intl.NumberFormat(this.loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(w / 1000) + ' kW'; }
  pl(n, one, many) { return n === 1 ? one : this.n(n, 0) + ' ' + many; }

  // ---------- 2. the model ----------
  s(id) { const s = this._h.states[id], w = this.opt.get(id); if (!w || !s) return s; if (Date.now() > w.until) { this.opt.delete(id); return s; } return { ...s, state: w.state ?? s.state, attributes: { ...s.attributes, ...w.attributes } }; }
  on(id) { return this.s(id)?.state === 'on'; }
  live(id) { const s = this.s(id); return s && s.state !== 'unavailable'; }
  // The name people read inside a room: without the room's own name in front.
  name(id, room) {
    const s = this._h.states[id]; let n = s?.attributes.friendly_name || id;
    const r = room && this._h.areas?.[room]?.name;
    if (r && n.toLowerCase().startsWith(r.toLowerCase() + ' ') && n.length > r.length + 2) { n = n.slice(r.length + 1); n = n[0].toUpperCase() + n.slice(1); }
    return n;
  }
  areaOf(id) { const e = this._h.entities?.[id]; return e?.area_id || (e?.device_id && this._h.devices?.[e.device_id]?.area_id) || null; }
  model() {
    if (this.M) return this.M;
    const H = this._h, hide = new Set(this.p.hide || []), rooms = new Map(), known = new Set(), all = [], extra = { person: [], automation: [], event: [], mode: null };
    for (const a of Object.values(H.areas || {})) rooms.set(a.area_id, { id: a.area_id, name: a.name, floor: H.floors?.[a.floor_id]?.name || '', lvl: H.floors?.[a.floor_id]?.level ?? 0, by: {} });
    rooms.set('', { id: '', name: this.t('Senza stanza', 'No room yet'), floor: '', lvl: 99, by: {} });
    for (const id in H.states) {
      const d = dom(id), e = H.entities?.[id];
      if (e?.hidden || e?.hidden_by) continue;
      if (e?.platform === 'g3n_home' && d === 'select' || id === 'select.g3n_home_mode') { extra.mode = id; known.add(id); continue; }
      if (extra[d]) { extra[d].push(id); known.add(id); continue; }
      if (!DOMAINS.includes(d)) continue;
      known.add(id); all.push(id);
      if (e?.entity_category || hide.has(id)) continue;
      const r = rooms.get(this.areaOf(id) || '') || rooms.get('');
      (r.by[d] ||= []).push(id);
    }
    for (const r of rooms.values()) for (const k in r.by) r.by[k].sort((a, b) => this.name(a).localeCompare(this.name(b)));
    const list = [...rooms.values()].filter(r => Object.keys(r.by).length).sort((a, b) => a.lvl - b.lvl);
    const of = (...ds) => list.flatMap(r => ds.flatMap(d => r.by[d] || []));
    return this.M = { rooms: list, get: id => rooms.get(id), known, all, of, ...extra };
  }
  get mode() { const m = this.model().mode; return m ? this.s(m)?.state : null; }
  cls(id) { return this._h.states[id]?.attributes.device_class; }
  temp(r) {
    const A = this._h.areas?.[r.id], pick = A?.temperature_entity_id;
    const id = pick && this._h.states[pick] ? pick : (r.by.sensor || []).find(i => this.cls(i) === 'temperature' && !isNaN(parseFloat(this._h.states[i].state)));
    if (id) return parseFloat(this._h.states[id].state);
    const c = (r.by.climate || []).map(i => this.s(i).attributes.current_temperature).find(x => x != null);
    return c == null ? null : +c;
  }
  watts(id) { const s = this._h.states[id], v = parseFloat(s?.state); return isNaN(v) ? null : /^k/i.test(s.attributes.unit_of_measurement || '') ? v * 1000 : v; }
  meter() {
    const P = this.model().all.filter(i => dom(i) === 'sensor' && this.cls(i) === 'power' && !this._h.entities?.[i]?.entity_category);
    const id = [this.p.meter, this.gridSensor].find(i => i && this._h.states[i]) || P.find(i => /grid|contatore|total|main|generale|em-?50|house_power|casa_/i.test(i + this.name(i)));
    return { id, others: P.filter(i => i !== id).map(i => [i, this.watts(i)]).filter(x => x[1] > 2).sort((a, b) => b[1] - a[1]) };
  }
  // The contract is an Italian matter: 3 kW is the usual one, and the meter allows 10% more.
  get contract() { return this.p.kw ?? (this._h.config?.country === 'IT' ? 3 : 0); }
  what(id) {   // the state of an entity in plain words
    const s = this.s(id), t = this.t.bind(this); if (!s) return '';
    const d = dom(id), v = s.state, A = s.attributes;
    if (v === 'unavailable') return t('Non risponde', 'Not responding');
    if (d === 'light') return v === 'on' ? A.brightness ? t('Accesa', 'On') + ', ' + Math.round(A.brightness / 2.55) + '%' : t('Accesa', 'On') : t('Spenta', 'Off');
    if (d === 'cover' || d === 'valve') { const p = A.current_position; return v === 'opening' ? t('Si apre', 'Opening') : v === 'closing' ? t('Si chiude', 'Closing') : v === 'closed' ? t('Chiusa', 'Closed') : p != null && p < 100 ? t(`Aperta al ${p}%`, `${p}% open`) : t('Aperta', 'Open'); }
    if (d === 'lock') return { locked: t('Chiusa a chiave', 'Locked'), unlocked: t('Non chiusa a chiave', 'Unlocked'), open: t('Aperta', 'Open'), locking: t('Si chiude…', 'Locking…'), unlocking: t('Si apre…', 'Unlocking…'), opening: t('Si apre…', 'Opening…'), jammed: t('Bloccata', 'Jammed') }[v] || v;
    if (d === 'alarm_control_panel') return { disarmed: t('Spento', 'Off'), armed_home: t('Inserito, siete in casa', 'Armed, at home'), armed_away: t('Inserito', 'Armed'), armed_night: t('Inserito per la notte', 'Armed for the night'), armed_vacation: t('Inserito, vacanza', 'Armed, holiday'), arming: t('Si inserisce…', 'Arming…'), pending: t('Metti il codice', 'Enter the code'), triggered: t('Allarme in corso', 'Alarm sounding') }[v] || v;
    if (d === 'person') return v === 'home' ? t('a casa', 'home') : v === 'not_home' ? t('fuori', 'out') : DEAD.includes(v) ? t('posizione sconosciuta', 'location unknown') : v;
    if (d === 'climate' || d === 'water_heater') { const a = A.hvac_action, M = { off: t('Spento', 'Off'), heat: t('Riscalda', 'Heating'), cool: t('Raffredda', 'Cooling'), auto: t('Automatico', 'Automatic'), heat_cool: t('Caldo e freddo', 'Heat and cool'), dry: t('Deumidifica', 'Drying'), fan_only: t('Solo ventola', 'Fan only') }; return a === 'idle' && v !== 'off' ? t('In pausa, temperatura raggiunta', 'Resting, temperature reached') : M[v] || this._h.formatEntityState?.(s) || v; }
    if (d === 'binary_sensor') { const on = v === 'on', c = this.cls(id); if (v === 'unknown') return t('In attesa', 'Waiting');
      const W = { door: ['Aperta', 'Chiusa', 'Open', 'Closed'], moisture: ['Acqua!', 'Asciutto', 'Water!', 'Dry'], smoke: ['Fumo!', 'Niente fumo', 'Smoke!', 'Clear'], gas: ['Gas!', 'Niente gas', 'Gas!', 'Clear'], motion: ['Movimento', 'Nessun movimento', 'Motion', 'No motion'], occupancy: ['C’è qualcuno', 'Vuota', 'Someone there', 'Empty'], battery: ['Scarica', 'Carica', 'Low', 'Fine'], problem: ['Problema', 'Tutto bene', 'Problem', 'Fine'], connectivity: ['Collegato', 'Scollegato', 'Connected', 'Disconnected'], plug: ['Inserita', 'Staccata', 'Plugged in', 'Unplugged'] };
      W.window = W.garage_door = W.opening = W.door; W.carbon_monoxide = W.gas; W.presence = W.occupancy; W.moving = W.motion; const w = W[c]; return w ? t(on ? w[0] : w[1], on ? w[2] : w[3]) : on ? t('Attivo', 'On') : t('Non attivo', 'Off'); }
    if (d === 'media_player') return v === 'playing' ? [A.media_title, A.media_artist].filter(Boolean).join(', ') || t('Sta suonando', 'Playing') : { paused: t('In pausa', 'Paused'), off: t('Spento', 'Off'), idle: t('Fermo', 'Idle'), standby: t('Spento', 'Off'), on: t('Acceso', 'On') }[v] || v;
    if (d === 'vacuum') return { cleaning: t('Sta pulendo', 'Cleaning'), docked: t('Alla base', 'Docked'), returning: t('Torna alla base', 'Going back'), paused: t('In pausa', 'Paused'), idle: t('Fermo', 'Idle'), error: t('È bloccato', 'Stuck') }[v] || v;
    if (['scene', 'script', 'button', 'input_button', 'event'].includes(d)) return v === 'on' ? t('In corso', 'Running') : '';
    if (d === 'camera') return t('In diretta', 'Live');
    if (v === 'on' || v === 'off') return v === 'on' ? t('Acceso', 'On') : t('Spento', 'Off');
    if (v === 'unknown') return t('In attesa', 'Waiting');
    if (id === this.model().mode) return { home: t('Casa', 'Home'), away: t('Fuori', 'Away'), night: t('Notte', 'Night') }[v] || v;
    if (this._h.formatEntityState) return this._h.formatEntityState(s);
    return (isNaN(v) || v === '' ? v : this.n(+v, 1)) + (A.unit_of_measurement ? ' ' + A.unit_of_measurement : '');
  }
  icon(id) {
    const d = dom(id), c = this.cls(id);
    if (d === 'lock') return this.s(id)?.state === 'locked' ? 'lock' : 'unlock';
    if (d === 'binary_sensor' || d === 'sensor') return c === 'moisture' || c === 'humidity' ? 'water' : ['smoke', 'gas', 'carbon_monoxide'].includes(c) ? 'fire' : OPENING.includes(c) ? 'door' : ['motion', 'occupancy', 'presence'].includes(c) ? 'motion' : c === 'temperature' ? 'climate' : ['power', 'energy'].includes(c) ? 'bolt' : c === 'battery' ? 'battery' : 'sensor';
    return { input_boolean: 'switch', valve: 'water', water_heater: 'climate', humidifier: 'water', media_player: 'media', alarm_control_panel: 'alarm', input_button: 'button', select: 'rules', input_select: 'rules', number: 'sensor', input_number: 'sensor', event: 'bell', automation: 'rules' }[d] || d;
  }
  place(id) { const a = this.areaOf(id); return a ? this._h.areas[a]?.name || '' : ''; }
  // Everything that asks for attention, worst first, written the way a person would say it.
  problems() {
    const M = this.model(), t = this.t.bind(this), out = [], mode = this.mode, add = (lvl, k, title, sub, act) => out.push({ lvl, k, title, sub, act });
    const at = id => { const r = this.place(id); return r ? r + '. ' : ''; };
    const hidden = new Set(this.p.hide || []);
    const open = [];
    for (const id of M.all) {
      if (hidden.has(id)) continue;
      const d = dom(id), s = this.s(id), c = this.cls(id);
      if (d === 'binary_sensor' && s.state === 'on') {
        if (DANGER.includes(c)) add(3, id, { moisture: t('Acqua a terra', 'Water on the floor'), smoke: t('Fumo in casa', 'Smoke in the home'), gas: t('Fuga di gas', 'Gas leak'), carbon_monoxide: t('Monossido di carbonio', 'Carbon monoxide') }[c], at(id) + this.name(id));
        else if (OPENING.includes(c)) open.push(id);
        else if (['problem', 'safety', 'tamper'].includes(c)) add(2, id, this.name(id), at(id) + (c === 'tamper' ? t('Qualcuno lo ha toccato o aperto.', 'Someone has touched or opened it.') : t('Segnala un problema.', 'Reports a problem.')));
        else if (c === 'battery') add(1, id, t('Batteria quasi scarica', 'Battery nearly empty'), at(id) + this.name(id));
      }
      if (d === 'sensor' && c === 'battery' && parseFloat(s.state) < 15) add(1, id, t(`Batteria al ${Math.round(s.state)}%`, `Battery at ${Math.round(s.state)}%`), at(id) + this.name(id));
      if (d === 'alarm_control_panel' && s.state === 'triggered') add(3, id, t('L’allarme sta suonando', 'The alarm is sounding'), this.name(id), [t('Spegni', 'Turn off'), 'alarm|' + id]);
      if (d === 'lock' && s.state === 'jammed') add(2, id, t('Serratura bloccata', 'Lock jammed'), at(id) + this.name(id), [t('Riprova', 'Try again'), 'lock|' + id]);
      if (d === 'lock' && s.state === 'unlocked' && (mode === 'away' || mode === 'night')) add(2, id, mode === 'away' ? t('Porta non chiusa mentre siete fuori', 'Door unlocked while you are out') : t('Porta non chiusa per la notte', 'Door unlocked for the night'), this.name(id), [t('Chiudi', 'Lock'), 'lock|' + id]);
    }
    if (mode === 'away' && open.length) add(2, 'open', t(open.length > 1 ? `${open.length} aperture rimaste aperte` : 'È rimasta aperta', open.length > 1 ? `${open.length} doors or windows left open` : 'Left open'), open.map(i => this.name(i)).join(', '));
    if (mode === 'night') { const o = open.filter(i => this.cls(i) !== 'window'); if (o.length) add(2, 'open', t('Aperta per la notte', 'Open for the night'), o.map(i => this.name(i)).join(', ')); }
    for (const r of M.rooms) { if (!r.id) continue; const w = open.find(i => this.areaOf(i) === r.id && this.cls(i) === 'window'), c = (r.by.climate || []).find(i => ['heat', 'cool'].includes(this.s(i).state) && this.s(i).attributes.hvac_action !== 'idle'); if (w && c) add(1, 'win' + r.id, t('Finestra aperta con il clima acceso', 'Window open with the heating or cooling on'), r.name, [t('Spegni il clima', 'Turn it off'), 'off|' + c]); }
    const m = this.meter().id, w = m && this.watts(m);
    if (this.contract && w > this.contract * 1100) add(2, 'power', t('Troppa corrente insieme', 'Too much power at once'), t(`Stai usando ${this.kw(w)} con un contratto da ${this.n(this.contract)} kW. Spegni qualcosa o salta il contatore.`, `You are using ${this.kw(w)} on a ${this.n(this.contract)} kW contract. Turn something off or the meter trips.`), [t('Vedi cosa consuma', 'See what is using it'), 'sub|energy']);
    // A device is silent when none of its entities answer. Single dead entities are the installer's business.
    const dev = {}; for (const id of M.all) { const e = this._h.entities?.[id]; if (hidden.has(id)) continue; const k = e?.device_id || id; if (this._h.states[id].attributes.restored && !e?.device_id) continue; (dev[k] ||= []).push(id); }
    const dead = Object.entries(dev).filter(([, l]) => l.every(i => this._h.states[i].state === 'unavailable'));
    const dn = ([k, l]) => this._h.devices?.[k]?.name_by_user || this._h.devices?.[k]?.name || this.name(l[0]);
    if (dead.length > 3) add(1, 'dead' + dead.length, t(`${dead.length} dispositivi non rispondono`, `${dead.length} devices are not responding`), dead.slice(0, 3).map(dn).join(', ') + '…', this._h.user?.is_admin ? [t('Vedi quali', 'See which'), 'sub|installer'] : null);
    else dead.forEach(x => add(1, 'dead' + x[0], t('Non risponde', 'Not responding'), [dn(x), this.place(x[1][0])].filter(Boolean).join(', ')));
    for (const [k, x] of Object.entries(this.notes)) add(1, 'note' + k, x.title || t('Avviso', 'Notice'), x.message, [t('Ho visto', 'Seen'), 'note|' + k]);
    return out.filter(x => !(x.lvl === 1 && this.seen.has(x.k))).sort((a, b) => b.lvl - a.lvl);
  }
  sentence(P) {
    const t = this.t.bind(this), top = P[0];
    if (top?.lvl === 3) return top.title;
    if (P.length) return P.length === 1 ? t('Una cosa da guardare', 'One thing to look at') : t(`${P.length} cose da guardare`, `${P.length} things to look at`);
    return { away: t('Casa chiusa, tutto a posto', 'Home closed, all is well'), night: t('Buonanotte, tutto a posto', 'Good night, all is well') }[this.mode] || t('Tutto a posto', 'All is well');
  }
  active() { const M = this.model(); return [...M.of('light', 'switch', 'input_boolean', 'fan', 'humidifier').filter(i => this.on(i)), ...M.of('media_player').filter(i => this.s(i).state === 'playing'), ...M.of('vacuum').filter(i => this.s(i).state === 'cleaning')]; }
  favs() {
    const M = this.model();
    if (this.p.fav) return this.p.fav.filter(i => this._h.states[i]);
    return [...M.of('lock').slice(0, 2), ...M.of('alarm_control_panel').slice(0, 1), ...M.of('scene', 'script').slice(0, 4), ...M.of('cover').slice(0, 2)].slice(0, 6);
  }
  // Remember what just happened, and notice the doorbell.
  _happened(id, a, b) {
    const d = dom(id), c = b.attributes.device_class;
    const bell = d === 'event' && c === 'doorbell' || d === 'binary_sensor' && b.state === 'on' && /doorbell|campanello|citofono/i.test(id + ' ' + (b.attributes.friendly_name || ''));
    if (bell && a.state !== 'unavailable' && b.state !== 'unavailable') { this.ui.ring = { id, at: Date.now() }; this._wake(); clearTimeout(this._rt); this._rt = setTimeout(() => { this.ui.ring = null; this._dirty(); }, 60000); this._dirty(); }
    if (this.told(id) && ![...DEAD, ...MOVING].includes(b.state) && !DEAD.includes(a.state)) { this.log.unshift({ when: this.now().getTime() / 1000, entity_id: id, state: b.state, context_user_id: b.context?.user_id }); this.log.length = Math.min(this.log.length, 200); }
  }
  told(id) { const d = dom(id), c = this.cls(id); return ['light', 'lock', 'cover', 'person', 'climate', 'alarm_control_panel', 'automation', 'scene', 'event', 'vacuum', 'valve'].includes(d) && !this._h.entities?.[id]?.hidden || d === 'binary_sensor' && [...DANGER, ...OPENING].includes(c) || id === this.model().mode; }
  say(e) {
    const t = this.t.bind(this), id = e.entity_id, d = dom(id), st = this._h.states[id], n = this.name(id) || e.name;
    const who = e.context_user_id && this.model().person.find(p => this._h.states[p].attributes.user_id === e.context_user_id);
    let w; if (d === 'automation') w = e.state === 'on' || e.state === 'off' ? e.message ? t('regola partita', 'rule ran') : e.state === 'on' ? t('regola attivata', 'rule turned on') : t('regola fermata', 'rule turned off') : t('regola partita', 'rule ran');
    else if (d === 'scene') w = t('scena avviata', 'scene started'); else if (d === 'event') w = t('ha suonato', 'rang');
    else { const keep = this._h, o = this.opt; this.opt = new Map(); this._h = { ...keep, states: { ...keep.states, [id]: { ...(st || { attributes: {} }), state: e.state, attributes: { ...st?.attributes, brightness: undefined, current_position: undefined, hvac_action: undefined } } } }; w = this.what(id).toLowerCase(); this._h = keep; this.opt = o; }
    return [n, w, who ? t('da ', 'by ') + this.name(who) : ''];
  }

  // ---------- 3. views ----------
  btn(a, html, c = '', x = '') { return `<button data-a="${h(a)}" class="${c}" ${x}>${html}</button>`; }
  sw(a, on, label, dis) { return `<button data-a="${h(a)}" class="sw" role="switch" aria-checked="${!!on}" aria-label="${h(label)}" ${dis ? 'disabled' : ''}><i></i></button>`; }
  range(kind, id, v, min, max, step, label, c = '') { const pc = clamp((v - min) / (max - min || 1) * 100, 0, 100); return `<input type="range" class="rg ${c}" data-r="${kind}|${h(id)}" min="${min}" max="${max}" step="${step}" value="${v}" style="--v:${pc.toFixed(1)}%" aria-label="${h(label)}">`; }

  vMode() {
    const m = this.mode; if (!m) return '';
    return `<div class="mode" role="group" aria-label="${this.t('Modalità', 'Mode')}">${[['home', this.t('Casa', 'Home')], ['away', this.t('Fuori', 'Away')], ['night', this.t('Notte', 'Night')]].map(([k, l]) => this.btn('mode|' + k, `<i>${ic(k)}</i><span>${l}</span>`, '', `aria-pressed="${m === k}"`)).join('')}</div>`;
  }
  vHero(P) {
    const M = this.model(), t = this.t.bind(this), on = M.of('light').filter(i => this.on(i)).length, ts = M.rooms.map(r => this.temp(r)).filter(x => x != null && x > -30 && x < 60), av = ts.length ? ts.reduce((a, b) => a + b, 0) / ts.length : null;
    const sub = [on ? t(this.pl(on, 'Una luce accesa', 'luci accese'), this.pl(on, 'One light on', 'lights on')) : t('Luci spente', 'Lights off'), av != null ? t(`${this.deg(av)} in casa`, `${this.deg(av)} indoors`) : ''].filter(Boolean).join(', ');
    return `<div class="hero"><p class="say" aria-live="polite">${h(this.sentence(P))}</p><p class="sub">${h(sub)}</p></div>`;
  }
  vProblems(P, max = 99) {
    if (!P.length) return '';
    return `<ul class="pb">${P.slice(0, max).map(x => `<li data-k="${h(x.k)}" class="l${x.lvl}"><div><b>${h(x.title)}</b><span>${h(x.sub)}</span></div>${x.act ? this.btn(x.act[1], h(x.act[0]), 'bt') : x.lvl === 1 ? this.btn('seen|' + x.k, this.t('Ho visto', 'Seen'), 'bt') : ''}</li>`).join('')}${P.length > max ? `<li data-k="more" class="l1"><span>${this.t(`e altre ${P.length - max}`, `and ${P.length - max} more`)}</span></li>` : ''}</ul>`;
  }
  roomWords(r) {
    const t = this.t.bind(this), L = (r.by.light || []).filter(i => this.on(i)).length, w = [];
    const open = (r.by.binary_sensor || []).filter(i => OPENING.includes(this.cls(i)) && this.on(i));
    const wet = (r.by.binary_sensor || []).find(i => DANGER.includes(this.cls(i)) && this.on(i));
    if (wet) w.push(this.what(wet));
    if (open.length) w.push(this.cls(open[0]) === 'window' ? t('Finestra aperta', 'Window open') : t('Porta aperta', 'Door open'));
    if (L) w.push(t(this.pl(L, 'Una luce', 'luci'), this.pl(L, 'One light', 'lights')));
    const cv = (r.by.cover || []).filter(i => !['garage', 'gate', 'door'].includes(this.cls(i))); if (cv.length && cv.every(i => this.s(i).state === 'closed')) w.push(t('Tapparelle giù', 'Shutters down'));
    if ((r.by.media_player || []).some(i => this.s(i).state === 'playing')) w.push(t('Musica', 'Music'));
    if ((r.by.climate || []).some(i => ['cool', 'dry'].includes(this.s(i).state))) w.push(t('Clima acceso', 'Cooling on'));
    const lk = (r.by.lock || []).find(i => this.s(i).state === 'unlocked'); if (lk) w.push(t('Porta non chiusa', 'Door unlocked'));
    return w.slice(0, 3).join(', ') || t('Tutto spento', 'Everything off');
  }
  vRooms() {
    const M = this.model(), t = this.t.bind(this), floors = [...new Set(M.rooms.map(r => r.floor))].filter(Boolean);
    // On the tablet the last room stretches, so the façade has no hole in it.
    const grid = l => { const mx = clamp(Math.floor(this.clientWidth * .73 / 200), 2, 6), n = l.length, c = n <= mx ? n : [mx, mx - 1].sort((a, b) => (Math.ceil(n / a) * a - n) - (Math.ceil(n / b) * b - n))[0]; return `<div class="rooms" style="--cols:${c};--end:${c - (n - 1) % c}">${l.map(T).join('')}</div>`; };
    const T = r => {
      const L = (r.by.light || []).filter(i => this.live(i)), on = L.filter(i => this.on(i)), lit = on.length ? .35 + .65 * on.reduce((a, i) => a + (this.s(i).attributes.brightness ?? 255) / 255, 0) / L.length : 0, tp = this.temp(r);
      return `<div class="rm${on.length ? ' lit' : ''}" data-k="${h(r.id || '-')}" style="--lit:${Math.round(lit * 100)}%"><button class="go" data-a="room|${h(r.id)}"><b>${h(r.name)}</b><span class="tp">${this.deg(tp)}</span><span class="w">${h(this.roomWords(r))}</span></button>${L.length ? this.btn('lights|' + r.id, ic('light'), 'lb', `aria-pressed="${!!on.length}" aria-label="${h(t('Luci, ', 'Lights, ') + r.name)}"`) : ''}</div>`;
    };
    if (floors.length > 1) return floors.map(f => `<h3>${h(f)}</h3>${grid(M.rooms.filter(r => r.floor === f))}`).join('') + (M.rooms.some(r => !r.floor) ? `<h3>${t('Altro', 'Other')}</h3>${grid(M.rooms.filter(r => !r.floor))}` : '');
    return grid(M.rooms);
  }
  vFavs() {
    const f = this.favs(), t = this.t.bind(this), E = this.ui.edit === 'fav';
    if (!f.length && !E) return '';
    return `<section><header><h2>${t('Comandi rapidi', 'Quick controls')}</h2>${this.btn('edit|fav', E ? t('Fatto', 'Done') : t('Ordina', 'Reorder'), 'tx')}</header>${E ? `<ul class="rows">${f.map((id, i) => `<li data-k="${h(id)}" class="row"><div class="nm"><b>${h(this.name(id))}</b><span>${h(this.place(id))}</span></div>${this.btn(`fmove|${id}|-1`, ic('up'), 'sq', `aria-label="${t('Sposta su', 'Move up')}" ${i ? '' : 'disabled'}`)}${this.btn(`fmove|${id}|1`, ic('down'), 'sq', `aria-label="${t('Sposta giù', 'Move down')}" ${i < f.length - 1 ? '' : 'disabled'}`)}${this.btn('fav|' + id, ic('close'), 'sq', `aria-label="${t('Togli', 'Remove')}"`)}</li>`).join('')}</ul><p class="note">${t('Per aggiungere un comando apri una stanza, tocca Modifica e poi la stella.', 'To add a control open a room, tap Edit and then the star.')}</p>` : `<div class="keys">${f.map(id => this.vKey(id)).join('')}</div>`}</section>`;
  }
  vKey(id) { const d = dom(id), s = this.s(id), on = s.state === 'on' || d === 'lock' && s.state !== 'locked' && !DEAD.includes(s.state) || /^armed|triggered/.test(s.state) || s.state === 'playing' || d === 'climate' && s.state !== 'off'; return `<button class="key" data-k="${h(id)}" data-a="tap|${h(id)}" aria-pressed="${on}" ${s.state === 'unavailable' ? 'disabled' : ''}>${ic(this.icon(id))}<span><b>${h(this.name(id))}</b><small>${h(d === 'climate' ? this.deg(s.attributes.temperature) : this.what(id) || (d === 'scene' ? this.t('Scena', 'Scene') : this.t('Avvia', 'Run')))}</small></span></button>`; }
  vActive() {
    const l = this.active(), t = this.t.bind(this); if (!l.length) return '';
    const all = this.ui.all.on ? l : l.slice(0, 5);
    return `<section><header><h2>${t('Acceso adesso', 'On right now')}</h2>${this.btn('alloff', t('Spegni tutto', 'Turn all off'), 'tx')}</header><ul class="rows">${all.map(id => `<li class="row" data-k="${h(id)}"><div class="nm"><b>${h(this.name(id))}</b><span>${h([this.place(id), dom(id) === 'light' ? '' : this.what(id)].filter(Boolean).join(', '))}</span></div>${this.btn('off|' + id, t('Spegni', 'Turn off'), 'bt')}</li>`).join('')}</ul>${l.length > all.length ? this.btn('all|on', t(`Mostra tutti (${l.length})`, `Show all (${l.length})`), 'tx') : ''}</section>`;
  }
  vEnergy(full) {
    const t = this.t.bind(this), { id, others } = this.meter(), w = id && this.watts(id); if (w == null && !full && (this.wide || !others.length)) return ''; if (w == null && !others.length) return full ? `<p class="note">${t('Non c’è ancora un misuratore di corrente. L’elettricista può montarlo nel quadro.', 'There is no power meter yet. An electrician can fit one in the consumer unit.')}</p>` : '';
    const max = this.contract ? this.contract * 1100 : 0, pc = max ? clamp(w / max * 100, 1, 100) : 0;
    const big = w != null ? `<p class="kw"><b>${this.kw(w)}</b> <span>${max ? t(`su ${this.n(max / 1000)} disponibili`, `of ${this.n(max / 1000)} available`) : t('adesso', 'now')}</span></p>${max ? `<div class="bar${w > max ? ' over' : ''}" role="img" aria-label="${Math.round(w / max * 100)}%"><i style="width:${pc.toFixed(0)}%"></i></div>` : ''}` : '';
    const top = others.slice(0, full ? 30 : 3), mx = top[0]?.[1] || 1;
    const list = top.length && (full || !this.wide) ? `<ul class="use">${top.map(([i, v]) => `<li data-k="${h(i)}"><span>${h(this.name(i))}</span><i style="width:${(v / mx * 100).toFixed(0)}%"></i><b>${this.kw(v)}</b></li>`).join('')}</ul>` : '';
    return `<section class="en"><header><h2>${t('Corrente adesso', 'Power now')}</h2>${full ? '' : this.btn('sub|energy', t('Dettagli', 'Details'), 'tx')}</header>${big}${list}</section>`;
  }
  vPeople() { const l = this.model().person; if (!l.length) return ''; return `<ul class="ppl" aria-label="${this.t('Chi c’è', 'Who is home')}">${l.map(id => { const s = this._h.states[id], home = s.state === 'home', pic = s.attributes.entity_picture; return `<li data-k="${h(id)}" class="${home ? 'in' : ''}">${pic ? `<img src="${h(pic)}" alt="">` : `<i>${h(this.name(id)[0])}</i>`}<span><b>${h(this.name(id))}</b> ${h(this.what(id))}</span></li>`; }).join('')}</ul>`; }
  vLog(max) {
    const t = this.t.bind(this), l = this.log.filter(e => this._h.states[e.entity_id]).slice(0, max || 150); if (!l.length) return max ? '' : `<p class="note">${t('Nelle ultime 24 ore non è successo niente.', 'Nothing has happened in the last 24 hours.')}</p>`;
    let day = ''; const today = this.now().toDateString();
    const rows = l.map((e, i) => { const d = new Date(e.when * 1000), k = d.toDateString(), hd = !max && k !== day ? `<li class="day" data-k="d${k}">${k === today ? t('Oggi', 'Today') : new Intl.DateTimeFormat(this.loc, { weekday: 'long', day: 'numeric', month: 'long' }).format(d)}</li>` : ''; day = k; const [n, w, who] = this.say(e); return hd + `<li data-k="${e.when}${h(e.entity_id)}"><time>${this.time(d)}</time><span><b>${h(n)}</b> ${h(w)} ${h(who)}</span></li>`; }).join('');
    return `<ul class="log">${rows}</ul>`;
  }

  // ---- one room ----
  editTools(id) { const t = this.t.bind(this), f = this.favs().includes(id); return this.ui.edit === 'room' ? `<div class="tools">${this.btn('fav|' + id, ic('star') + (f ? t('Nei comandi rapidi', 'In quick controls') : t('Nei comandi rapidi?', 'Add to quick controls')), 'tl', `aria-pressed="${f}"`)}${this.btn('hide|' + id, ic('eye') + t('Nascondi', 'Hide'), 'tl')}${this.o.demo ? '' : this.btn('info|' + id, ic('more') + t('Dettagli', 'Details'), 'tl')}</div>` : ''; }
  row(id, r, right, more = '', sub) { return `<li class="row${this.live(id) ? '' : ' dead'}" data-k="${h(id)}"><div class="nm"><b>${h(this.name(id, r.id))}</b><span>${h(sub ?? this.what(id))}</span></div>${right}${more}${this.editTools(id)}</li>`; }
  vLight(id, r) {
    const s = this.s(id), A = s.attributes, t = this.t.bind(this), on = s.state === 'on', m = A.supported_color_modes || [], dim = m.some(x => !['onoff', 'unknown'].includes(x)), ct = m.includes('color_temp'), col = m.some(x => ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(x)), live = this.live(id), b = on ? Math.max(1, Math.round((A.brightness ?? 255) / 2.55)) : 0;
    let x = dim && live ? this.range('bri', id, b, 0, 100, 1, t('Luminosità, ', 'Brightness, ') + this.name(id), 'lum') : '';
    if (on && live && (ct || col)) { const open = this.ui.all['c' + id]; x += `<div class="line2">${this.btn('all|c' + id, t('Tinta', 'Shade') + ic(open ? 'up' : 'down'), 'tx', `aria-expanded="${!!open}"`)}</div>`;
      if (open) { if (ct) { const lo = A.min_color_temp_kelvin || 2200, hi = A.max_color_temp_kelvin || 6500, k = A.color_temp_kelvin || lo; x += `<label class="lb2"><span>${t('Calda', 'Warm')}</span>${this.range('ct', id, k, lo, hi, 50, t('Temperatura della luce', 'Light temperature'), 'ct')}<span>${t('Fredda', 'Cool')}</span></label>`; }
        if (col) x += `<label class="lb2"><span>${t('Colore', 'Colour')}</span>${this.range('hue', id, Math.round(A.hs_color?.[0] ?? 0), 0, 360, 1, t('Colore', 'Colour'), 'hue')}<span></span></label>`; } }
    return this.row(id, r, this.sw('tog|' + id, on, this.name(id), !live), x);
  }
  vCover(id, r) {
    const s = this.s(id), A = s.attributes, t = this.t.bind(this), f = A.supported_features ?? 15, v = dom(id) === 'valve', B = (a, i, l, ok) => ok ? this.btn(`cov|${id}|${a}`, ic(i), 'sq', `aria-label="${h(l + ', ' + this.name(id))}" ${this.live(id) ? '' : 'disabled'}`) : '';
    return this.row(id, r, `<div class="trio">${B('open', 'up', t('Apri', 'Open'), f & 1)}${B('stop', 'stop', t('Ferma', 'Stop'), f & 8)}${B('close', 'down', t('Chiudi', 'Close'), f & 2)}</div>`, (f & 4) && A.current_position != null ? this.range(v ? 'vpos' : 'pos', id, A.current_position, 0, 100, 1, t('Apertura, ', 'Opening, ') + this.name(id), 'cv') : '');
  }
  vClimate(id, r) {
    const s = this.s(id), A = s.attributes, t = this.t.bind(this), live = this.live(id), M = { off: t('Spento', 'Off'), heat: t('Caldo', 'Heat'), cool: t('Freddo', 'Cool'), auto: t('Auto', 'Auto'), heat_cool: t('Caldo e freddo', 'Heat/cool'), dry: t('Asciuga', 'Dry'), fan_only: t('Ventola', 'Fan') };
    const st = (k, v, l) => v == null ? '' : `<div class="dial"><button class="sq" data-a="temp|${h(id)}|${k}|-1" aria-label="${t('Più freddo', 'Cooler')}" ${live ? '' : 'disabled'}>${ic('minus')}</button><p><b>${this.deg(v)}</b><span>${l}</span></p><button class="sq" data-a="temp|${h(id)}|${k}|1" aria-label="${t('Più caldo', 'Warmer')}" ${live ? '' : 'disabled'}>${ic('plus')}</button></div>`;
    const modes = A.hvac_modes || [];
    return this.row(id, r, '', `${s.state === 'off' ? '' : st('temperature', A.temperature, t('impostata', 'target')) + (A.temperature == null ? st('target_temp_low', A.target_temp_low, t('non sotto', 'no lower than')) + st('target_temp_high', A.target_temp_high, t('non sopra', 'no higher than')) : '')}${modes.length > 1 ? `<div class="seg">${modes.map(m => this.btn(`hvac|${id}|${m}`, h(M[m] || m), '', `aria-pressed="${s.state === m}" ${live ? '' : 'disabled'}`)).join('')}</div>` : ''}`, [A.current_temperature != null ? t(`Ora ${this.deg(A.current_temperature)}`, `Now ${this.deg(A.current_temperature)}`) : '', this.what(id)].filter(Boolean).join(', '));
  }
  vMedia(id, r) { const s = this.s(id), A = s.attributes, t = this.t.bind(this), live = this.live(id), play = s.state === 'playing', off = ['off', 'standby', 'unavailable'].includes(s.state), f = A.supported_features || 0, B = (a, i, l) => this.btn(`med|${id}|${a}`, ic(i), 'sq', `aria-label="${l}"`);
    return this.row(id, r, off ? (f & 128 ? this.sw(`med|${id}|turn_on`, false, this.name(id), !live) : '') : `<div class="trio">${f & 16 ? B('media_previous_track', 'prev', t('Precedente', 'Previous')) : ''}${B('media_play_pause', play ? 'pause' : 'play', play ? t('Pausa', 'Pause') : t('Riproduci', 'Play'))}${f & 32 ? B('media_next_track', 'next', t('Successivo', 'Next')) : ''}</div>`, !off && (f & 4) && A.volume_level != null ? this.range('vol', id, Math.round(A.volume_level * 100), 0, 100, 1, t('Volume, ', 'Volume, ') + this.name(id), 'cv') : ''); }
  vFan(id, r) { const s = this.s(id), A = s.attributes; return this.row(id, r, this.sw('tog|' + id, s.state === 'on', this.name(id), !this.live(id)), dom(id) === 'fan' && (A.supported_features & 1) ? this.range('pct', id, s.state === 'on' ? A.percentage ?? 0 : 0, 0, 100, A.percentage_step || 1, this.t('Velocità, ', 'Speed, ') + this.name(id), 'cv') : ''); }
  vLock(id, r) { const s = this.s(id), t = this.t.bind(this), lk = s.state === 'locked'; return this.row(id, r, this.btn((lk ? 'ask|' : 'lock|') + id, lk ? t('Apri', 'Unlock') : t('Chiudi a chiave', 'Lock'), 'bt' + (lk ? '' : ' hot'), this.live(id) ? '' : 'disabled')); }
  vVacuum(id, r) { const s = this.s(id), t = this.t.bind(this), run = s.state === 'cleaning'; return this.row(id, r, `<div class="trio">${this.btn(`vac|${id}|${run ? 'pause' : 'start'}`, run ? t('Pausa', 'Pause') : t('Pulisci', 'Clean'), 'bt', this.live(id) ? '' : 'disabled')}${s.state === 'docked' ? '' : this.btn(`vac|${id}|return_to_base`, t('Alla base', 'Dock'), 'bt', this.live(id) ? '' : 'disabled')}</div>`); }
  vCam(id, r) { return `<li class="cam" data-k="${h(id)}"><button data-a="cam|${h(id)}" aria-label="${h(this.t('Ingrandisci ', 'Enlarge ') + this.name(id))}">${this.live(id) ? `<img data-cam="${h(id)}" alt="${h(this.name(id))}">` : ''}<b>${h(this.name(id, r.id))}${this.live(id) ? '' : ', ' + this.what(id).toLowerCase()}</b></button>${this.editTools(id)}</li>`; }
  vPick(id, r) { const s = this.s(id), A = s.attributes; if (/number/.test(dom(id))) return this.row(id, r, '', this.range('num', id, +s.state || 0, A.min ?? 0, A.max ?? 100, A.step ?? 1, this.name(id), 'cv')); return this.row(id, r, `<select data-s="sel|${h(id)}" aria-label="${h(this.name(id))}">${(A.options || []).map(o => `<option ${o === s.state ? 'selected' : ''} value="${h(o)}">${h(this._h.formatEntityState?.(s, o) || o)}</option>`).join('')}</select>`, '', ''); }
  vRoom(id) {
    const M = this.model(), r = M.get(id); if (!r || !Object.keys(r.by).length) { this.ui.room = null; return this.vHome([]); }
    const t = this.t.bind(this), G = [], b = r.by, g = (title, ids, f, c = '') => ids?.length && G.push(`<section class="${c}" data-k="${title}"><h2>${title}</h2><ul class="rows">${ids.map(i => f.call(this, i, r)).join('')}</ul></section>`);
    const sc = [...(b.scene || []), ...(b.script || []), ...(b.button || []), ...(b.input_button || [])];
    g(t('Luci', 'Lights'), b.light, this.vLight);
    g(t('Tapparelle e tende', 'Shutters and blinds'), [...(b.cover || []), ...(b.valve || [])], this.vCover);
    g(t('Temperatura', 'Temperature'), [...(b.climate || []), ...(b.water_heater || [])], this.vClimate);
    g(t('Porta', 'Door'), b.lock, this.vLock);
    g(t('Allarme', 'Alarm'), b.alarm_control_panel, (i, q) => this.row(i, q, this.btn('alarm|' + i, this.s(i).state === 'disarmed' ? t('Inserisci', 'Arm') : t('Spegni', 'Turn off'), 'bt', this.live(i) ? '' : 'disabled')));
    g(t('Prese e apparecchi', 'Plugs and appliances'), [...(b.switch || []), ...(b.input_boolean || []), ...(b.fan || []), ...(b.humidifier || [])], this.vFan);
    g(t('Musica e tv', 'Music and TV'), b.media_player, this.vMedia);
    g(t('Pulizia', 'Cleaning'), b.vacuum, this.vVacuum);
    if (sc.length) G.push(`<section data-k="sc"><h2>${t('Scene e comandi', 'Scenes and actions')}</h2><div class="keys">${sc.map(i => this.vKey(i)).join('')}</div>${this.ui.edit === 'room' ? `<ul class="rows">${sc.map(i => this.row(i, r, '')).join('')}</ul>` : ''}</section>`);
    g(t('Telecamere', 'Cameras'), b.camera, this.vCam);
    g(t('Regolazioni', 'Settings'), [...(b.select || []), ...(b.input_select || []), ...(b.number || []), ...(b.input_number || [])], this.vPick);
    const se = [...(b.binary_sensor || []), ...(b.sensor || [])], many = se.length > 10 && !this.ui.all.sens && this.ui.edit !== 'room';
    if (se.length) G.push(`<section data-k="se"><h2>${t('Sensori', 'Sensors')}</h2><ul class="sens">${(many ? se.slice(0, 8) : se).map(i => `<li data-k="${h(i)}" class="${this.live(i) ? '' : 'dead'}">${ic(this.icon(i))}<span>${h(this.name(i, r.id))}</span><b>${h(this.what(i))}</b>${this.editTools(i)}</li>`).join('')}</ul>${many ? this.btn('all|sens', t(`Mostra tutti (${se.length})`, `Show all (${se.length})`), 'tx') : ''}</section>`);
    const tp = this.temp(r), hum = (b.sensor || []).find(i => this.cls(i) === 'humidity');
    return `<div class="bar1">${this.btn('back', ic('back'), 'sq', `aria-label="${t('Torna alla casa', 'Back to the home')}"`)}<h1>${h(r.name)}</h1><span class="big">${this.deg(tp)}${hum && !isNaN(parseFloat(this.s(hum).state)) ? `<small>${this.n(+this.s(hum).state, 0)}% ${t('umidità', 'humidity')}</small>` : ''}</span></div><div class="cols">${G.join('')}</div><p class="foot">${this.btn('edit|room', this.ui.edit === 'room' ? t('Fatto', 'Done') : t('Modifica', 'Edit'), 'bt')}</p>`;
  }

  // ---- tabs ----
  vHome(P) {
    const t = this.t.bind(this);
    if (!this.model().rooms.length) return `<section><h2>${t('La casa è ancora vuota', 'The home is still empty')}</h2><p class="note">${t('Aggiungi i dispositivi in Home Assistant e assegna a ognuno una stanza: compaiono qui da soli.', 'Add devices in Home Assistant and give each one a room: they appear here by themselves.')}</p></section>`;
    const last = this.vLog(this.wide ? 3 : 4);
    if (this.wide) return this.vRooms() + `<div class="cols">${this.vFavs()}${this.vActive()}${last ? `<section><header><h2>${t('Appena successo', 'Just happened')}</h2>${this.btn('tab|log', t('Tutto', 'All'), 'tx')}</header>${last}</section>` : ''}</div>`;
    return this.vFavs() + `<section class="full"><h2>${t('Stanze', 'Rooms')}</h2>${this.vRooms()}</section>` + this.vActive() + this.vEnergy() + (last ? `<section><header><h2>${t('Appena successo', 'Just happened')}</h2>${this.btn('tab|log', t('Tutto', 'All'), 'tx')}</header>${last}</section>` : '');
  }
  // Ready rules. Each one is a sentence with gaps; `make` turns the answers into a normal Home Assistant automation.
  recipes() {
    const t = this.t.bind(this), M = this.model(), of = (ds, f) => ds.flatMap(d => M.all.filter(i => dom(i) === d && !this._h.entities?.[i]?.entity_category && !(this.p.hide || []).includes(i) && (!f || f(i))));
    const E = (n, ids) => ({ n, ids }), N = (n, v, min, max, u) => ({ n, v, min, max, u }), H = (n, v) => ({ n, time: v }), W = { n: 'to', to: 1 };
    const open = of(['binary_sensor'], i => OPENING.includes(this.cls(i))), mv = of(['binary_sensor'], i => ['motion', 'occupancy', 'presence'].includes(this.cls(i))), li = of(['light']), wet = of(['binary_sensor'], i => DANGER.includes(this.cls(i))), cv = of(['cover']), cl = of(['climate']), pw = this.meter().id, md = M.mode;
    const st = (id, to, min) => ({ trigger: 'state', entity_id: id, to, ...(min ? { for: { minutes: +min } } : {}) }), call = (action, id, data) => ({ action, target: { entity_id: id }, ...(data ? { data } : {}) });
    const L = [
      md && { id: 'leave', p: [t('Quando escono tutti da', 'When everyone has been out for'), N('m', 5, 1, 60, t('minuti', 'minutes')), t('la casa passa a Fuori', 'the home switches to Away')], make: f => ({ triggers: [{ trigger: 'numeric_state', entity_id: 'zone.home', below: 1, for: { minutes: +f.m } }], actions: [call('select.select_option', md, { option: 'away' })] }), need: M.person.length },
      md && { id: 'back', p: [t('Quando torna qualcuno, la casa passa a Casa', 'When someone comes back, the home switches to Home')], make: () => ({ triggers: [{ trigger: 'numeric_state', entity_id: 'zone.home', above: 0 }], conditions: [{ condition: 'state', entity_id: md, state: 'away' }], actions: [call('select.select_option', md, { option: 'home' })] }), need: M.person.length },
      md && { id: 'night', p: [t('Ogni sera alle', 'Every evening at'), H('h', '23:30'), t('la casa passa a Notte', 'the home switches to Night')], make: f => ({ triggers: [{ trigger: 'time', at: f.h + ':00' }], conditions: [{ condition: 'state', entity_id: md, state: 'home' }], actions: [call('select.select_option', md, { option: 'night' })] }), need: 1 },
      { id: 'sunset', p: [t('Quando tramonta il sole, accendi', 'At sunset, turn on'), E('l', li)], make: f => ({ triggers: [{ trigger: 'sun', event: 'sunset' }], actions: [call('light.turn_on', f.l)] }), need: li.length },
      { id: 'motion', p: [t('Quando si muove qualcuno vicino a', 'When someone moves near'), E('s', mv), t('accendi', 'turn on'), E('l', li), t('e spegni dopo', 'and turn off after'), N('m', 3, 1, 60, t('minuti senza movimento', 'minutes without motion'))], make: f => ({ mode: 'restart', triggers: [st(f.s, 'on')], actions: [call('light.turn_on', f.l), { wait_for_trigger: [st(f.s, 'off', f.m)] }, call('light.turn_off', f.l)] }), need: mv.length && li.length },
      { id: 'morning', p: [t('Ogni mattina alle', 'Every morning at'), H('h', '07:15'), t('apri', 'open'), E('c', cv)], make: f => ({ triggers: [{ trigger: 'time', at: f.h + ':00' }], actions: [call('cover.open_cover', f.c)] }), need: cv.length },
      { id: 'dusk', p: [t('Quando tramonta il sole, chiudi', 'At sunset, close'), E('c', cv)], make: f => ({ triggers: [{ trigger: 'sun', event: 'sunset' }], actions: [call('cover.close_cover', f.c)] }), need: cv.length },
      { id: 'leak', p: [t('Quando', 'When'), E('s', wet), t('dà l’allarme, avvisa', 'raises the alarm, notify'), W], make: f => ({ triggers: [st(f.s, 'on')], actions: this.tell(f.to, this.name(f.s) + ': ' + t('controlla subito.', 'check it now.'), 'g3n_leak') }), need: wet.length },
      { id: 'open', p: [t('Quando', 'When'), E('s', open), t('resta aperta per', 'stays open for'), N('m', 10, 1, 240, t('minuti', 'minutes')), t('avvisa', 'notify'), W], make: f => ({ triggers: [st(f.s, 'on', f.m)], actions: this.tell(f.to, this.name(f.s) + t(': è aperta da ', ': open for ') + f.m + t(' minuti.', ' minutes.'), 'g3n_open') }), need: open.length },
      { id: 'window', p: [t('Quando', 'When'), E('s', open), t('resta aperta per', 'stays open for'), N('m', 3, 1, 60, t('minuti', 'minutes')), t('spegni', 'turn off'), E('c', cl)], make: f => ({ triggers: [st(f.s, 'on', f.m)], actions: [call('climate.turn_off', f.c)] }), need: open.length && cl.length },
      pw && { id: 'power', p: [t('Quando la casa consuma più di', 'When the home uses more than'), N('w', Math.round((this.contract || 3) * 1000), 500, 15000, 'watt'), t('per un minuto, avvisa', 'for a minute, notify'), W], make: f => ({ triggers: [{ trigger: 'numeric_state', entity_id: pw, above: /^k/i.test(this._h.states[pw].attributes.unit_of_measurement || '') ? f.w / 1000 : +f.w, for: { minutes: 1 } }], actions: this.tell(f.to, t('Troppa corrente insieme: spegni qualcosa.', 'Too much power at once: turn something off.'), 'g3n_power') }), need: 1 },
    ];
    return L.filter(x => x && x.need);
  }
  phones() { return Object.keys(this._h.services?.notify || {}).filter(k => k.startsWith('mobile_app_')); }
  tell(to, message, id) {
    const T = 'G3n Home', a = [{ action: 'persistent_notification.create', data: { title: T, message, notification_id: id } }];
    const list = to === 'all' ? this.phones() : to === 'app' ? [] : [to];
    return a.concat(list.filter(x => this.phones().includes(x)).map(x => ({ action: 'notify.' + x, data: { title: T, message } })));
  }
  gap(rid, p) {
    const f = this.ui.form, k = rid + '.' + p.n, t = this.t.bind(this);
    if (p.time) return `<input type="time" data-f="${k}" value="${h(f[k] ??= p.time)}" aria-label="${t('Ora', 'Time')}">`;
    if (p.ids) { if (!p.ids.includes(f[k])) f[k] = p.ids[0]; return `<select data-f="${k}" aria-label="${t('Quale', 'Which')}">${p.ids.map(i => `<option value="${h(i)}" ${f[k] === i ? 'selected' : ''}>${h(this.name(i) + (this.place(i) && !this.name(i).includes(this.place(i)) ? ', ' + this.place(i) : ''))}</option>`).join('')}</select>`; }
    if (p.to) { const ph = this.phones(), nm = x => x.replace('mobile_app_', '').replace(/_/g, ' '), O = [...(ph.length ? [['all', t('tutti i telefoni', 'every phone')]] : []), ...ph.map(x => [x, nm(x)]), ['app', t('solo in questa app', 'only in this app')]]; if (!O.some(o => o[0] === f[k])) f[k] = O[0][0]; return `<select data-f="${k}" aria-label="${t('Chi avvisare', 'Who to notify')}">${O.map(o => `<option value="${h(o[0])}" ${f[k] === o[0] ? 'selected' : ''}>${h(o[1])}</option>`).join('')}</select>`; }
    return `<input type="number" inputmode="numeric" data-f="${k}" min="${p.min}" max="${p.max}" value="${h(f[k] ??= p.v)}" aria-label="${h(p.u)}"> ${h(p.u)}`;
  }
  sentenceOf(R) { const f = this.ui.form; return R.p.map(p => typeof p === 'string' ? p : p.ids ? this.name(f[R.id + '.' + p.n]) : p.to ? '' : p.time ? f[R.id + '.' + p.n] : f[R.id + '.' + p.n] + ' ' + p.u).join(' ').replace(/,? (avvisa|notify) *$/, (m, w) => this.t(', avviso', ', alert')).replace(/ +/g, ' ').trim(); }
  vRules() {
    const t = this.t.bind(this), A = this.model().automation, adm = this._h.user?.is_admin;
    const list = A.length ? `<ul class="rows">${A.map(id => { const s = this.s(id), l = s.attributes.last_triggered, mine = String(s.attributes.id || '').startsWith('g3n_'); return `<li class="row" data-k="${h(id)}"><div class="nm"><b>${h(this.name(id))}</b><span>${s.state === 'unavailable' ? t('Non funziona: va corretta in Home Assistant', 'Broken: fix it in Home Assistant') : l ? t('Ultima volta ', 'Last ran ') + new Intl.DateTimeFormat(this.loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(l)) : t('Non è ancora partita', 'Has not run yet')}</span></div>${adm && mine ? this.btn('del|' + id, t('Elimina', 'Delete'), 'tx') : ''}${this.sw('tog|' + id, s.state === 'on', this.name(id), s.state === 'unavailable')}</li>`; }).join('')}</ul>` : `<p class="note">${t('Non c’è ancora nessuna regola.', 'There are no rules yet.')}</p>`;
    const mk = adm ? `<section><h2>${t('Aggiungi una regola', 'Add a rule')}</h2><ul class="rec">${this.recipes().map(R => `<li data-k="${R.id}"><p>${R.p.map(p => typeof p === 'string' ? h(p) : this.gap(R.id, p)).join(' ')}</p>${this.btn('make|' + R.id, t('Crea', 'Create'), 'bt')}</li>`).join('')}</ul></section>` : `<p class="note">${t('Le regole nuove le crea chi amministra la casa.', 'New rules are added by the person who manages the home.')}</p>`;
    return `<div class="bar1"><h1>${t('Regole', 'Rules')}</h1></div><div class="cols two"><section><h2>${t('Attive in casa', 'Working in the home')}</h2>${list}</section>${mk}</div>`;
  }
  field(label, ctl, note) { return `<li class="row"><div class="nm"><b>${label}</b>${note ? `<span>${note}</span>` : ''}</div>${ctl}</li>`; }
  seg(a, opts, v) { return `<div class="seg">${opts.map(([k, l]) => this.btn(a + '|' + k, h(l), '', `aria-pressed="${String(v) === String(k)}"`)).join('')}</div>`; }
  vMore() {
    const t = this.t.bind(this), adm = this._h.user?.is_admin, hid = (this.p.hide || []).filter(i => this._h.states[i]), X = this.modes;
    const tick = (m, k, l) => this.field(l, this.sw(`mopt|${m}|${k}`, X[m][k], l));
    const md = (m, title) => `<section><h2>${title}</h2><ul class="rows">${tick(m, 'lights', t('Spegne le luci', 'Turns the lights off'))}${tick(m, 'covers', t('Abbassa le tapparelle', 'Lowers the shutters'))}${tick(m, 'locks', t('Chiude la porta a chiave', 'Locks the door'))}${tick(m, 'cool_off', t('Spegne il condizionatore', 'Turns the air conditioning off'))}${this.field(t('Abbassa il riscaldamento', 'Turns the heating down'), this.seg('mheat|' + m, [[0, 'No'], [2, '2°'], [3, '3°'], [5, '5°']], X[m].heat), t('Tornando a Casa torna come prima.', 'Going back to Home restores it.'))}${tick(m, 'alarm', t('Inserisce l’allarme, se non chiede il codice', 'Arms the alarm, if it needs no code'))}</ul></section>`;
    return `<div class="bar1"><h1>${t('Altro', 'More')}</h1></div><div class="cols">
<section><h2>${t('Questo schermo', 'This screen')}</h2><ul class="rows">${this.field(t('Colori', 'Colours'), this.seg('theme', [['auto', 'Auto'], ['light', t('Chiari', 'Light')], ['dark', t('Scuri', 'Dark')]], this.d.theme || 'auto'))}${this.field(t('Tablet a muro', 'Wall tablet'), this.sw('wall', this.wall, t('Tablet a muro', 'Wall tablet')), t('Schermo intero, comandi grandi e orologio quando nessuno lo usa.', 'Full screen, large controls and a clock when nobody is using it.'))}${this.wall ? this.field(t('Orologio dopo', 'Clock after'), this.seg('idle', [[30, '30 s'], [60, '1 min'], [300, '5 min']], this.idleSec)) : ''}</ul></section>
${X && adm ? md('away', t('Quando scegli Fuori', 'When you choose Away')) + md('night', t('Quando scegli Notte', 'When you choose Night')) : ''}
<section><h2>${t('Corrente', 'Power')}</h2><ul class="rows">${this.field(t('Contratto', 'Contract'), `<select data-s="kw" aria-label="${t('Contratto', 'Contract')}">${[0, 3, 4.5, 6, 10].map(k => `<option value="${k}" ${this.contract === k ? 'selected' : ''}>${k ? this.n(k) + ' kW' : t('Nessun limite', 'No limit')}</option>`).join('')}</select>`, t('È scritto in bolletta: potenza impegnata.', 'It is on the electricity bill.'))}${this.field(t('Misuratore di casa', 'Main meter'), `<select data-s="meter" aria-label="${t('Misuratore di casa', 'Main meter')}"><option value="">${t('Automatico', 'Automatic')}</option>${this.model().all.filter(i => dom(i) === 'sensor' && this.cls(i) === 'power').map(i => `<option value="${h(i)}" ${this.p.meter === i ? 'selected' : ''}>${h(this.name(i))}</option>`).join('')}</select>`)}</ul></section>
${hid.length ? `<section><h2>${t('Nascosti', 'Hidden')}</h2><ul class="rows">${hid.map(i => `<li class="row" data-k="${h(i)}"><div class="nm"><b>${h(this.name(i))}</b><span>${h(this.place(i))}</span></div>${this.btn('hide|' + i, t('Mostra', 'Show'), 'bt')}</li>`).join('')}</ul></section>` : ''}
<section><h2>${t('Per chi installa', 'For the installer')}</h2><ul class="rows">${adm ? this.field(t('Dispositivi e consegna', 'Devices and handover'), this.btn('sub|installer', t('Apri', 'Open'), 'bt'), t('Ogni dispositivo con stanza, batteria e segnale, e la lista dei controlli.', 'Every device with room, battery and signal, and the checklist.')) : ''}${adm && !this.o.demo ? this.field(t('Parti da G3n Home', 'Start from G3n Home'), this.btn('default', t('Imposta per tutti', 'Set for everyone'), 'bt'), t('Chi apre l’app di casa trova subito questa pagina.', 'Everyone who opens the app lands on this page.')) : ''}</ul><p class="note">G3n Home ${h(this._panel?.config?.version || '')}. ${t('Funziona sopra Home Assistant, software libero con licenza Apache 2.0. G3n Home è un progetto indipendente.', 'Runs on top of Home Assistant, free software under the Apache 2.0 licence. G3n Home is an independent project.')}</p></section></div>`;
  }
  vEnergyPage() { const t = this.t.bind(this); return `<div class="bar1">${this.btn('back', ic('back'), 'sq', `aria-label="${t('Indietro', 'Back')}"`)}<h1>${t('Corrente', 'Power')}</h1></div><div class="cols">${this.vEnergy(true)}</div>${this.contract ? `<p class="note">${t(`Con un contratto da ${this.n(this.contract)} kW il contatore lascia usare fino a ${this.n(this.contract * 1.1)} kW senza limiti di tempo.`, `On a ${this.n(this.contract)} kW contract the meter lets you use up to ${this.n(this.contract * 1.1)} kW for as long as you like.`)}</p>` : ''}`; }

  // ---- installer ----
  devices() {
    const H = this._h, by = {}; for (const id in H.entities || {}) { const d = H.entities[id].device_id; if (d) (by[d] ||= []).push(id); }
    return Object.values(H.devices || {}).filter(d => by[d.id] && d.entry_type !== 'service' && by[d.id].some(i => H.states[i])).map(d => {
      const E = by[d.id].filter(i => H.states[i]), main = E.filter(i => !H.entities[i].entity_category), S = i => H.states[i], bat = E.find(i => dom(i) === 'sensor' && this.cls(i) === 'battery'), sig = E.find(i => this.cls(i) === 'signal_strength' || /linkquality|_lqi$|_rssi$/.test(i));
      const chk = main.length ? main : E, dead = chk.every(i => S(i).state === 'unavailable'), seen = Math.max(...E.map(i => +new Date(S(i).last_reported || S(i).last_updated || 0)));
      return { id: d.id, name: d.name_by_user || d.name || d.model || '?', model: [d.manufacturer, d.model].filter(Boolean).join(' '), room: d.area_id, by: H.entities[E[0]].platform || '', bat: bat ? parseFloat(S(bat).state) : null, sig: sig && !DEAD.includes(S(sig).state) ? S(sig).state + ' ' + (S(sig).attributes.unit_of_measurement || '') : '', dead, seen };
    }).sort((a, b) => b.dead - a.dead || !!a.room - !!b.room || a.name.localeCompare(b.name));
  }
  checks(D) {
    const t = this.t.bind(this), M = this.model(), b = this.backup, A = (ok, l, n) => ({ ok, l, n, auto: 1 }), C = (k, l) => ({ k, l, ok: !!this.p.checks?.[k] }), noRoom = D.filter(d => !d.room).length, dead = D.filter(d => d.dead).length, low = D.filter(d => d.bat != null && d.bat < 30).length;
    return [A(!noRoom, t('Ogni dispositivo ha una stanza', 'Every device has a room'), noRoom ? t(`${noRoom} senza stanza`, `${noRoom} without a room`) : ''), A(!dead, t('Tutti i dispositivi rispondono', 'Every device responds'), dead ? t(`${dead} non rispondono`, `${dead} not responding`) : ''), A(!low, t('Batterie sopra il 30%', 'Batteries above 30%'), low ? t(`${low} da cambiare`, `${low} to replace`) : ''), A(!!M.mode, t('Casa, Fuori e Notte pronte', 'Home, Away and Night ready')), A(!!this.meter().id, t('Misuratore di corrente scelto', 'Power meter chosen')), A(!!b, t('Copie di sicurezza automatiche attive', 'Automatic backups on'), b === undefined ? t('non riesco a leggerlo', 'cannot read it') : ''), A(M.person.length > 1, t('Ogni persona ha il suo accesso', 'Each person has their own login'), t(`${M.person.length} in casa`, `${M.person.length} in the home`)),
      C('wall', t('I comandi a muro funzionano anche a centralina spenta', 'Wall switches work with the hub switched off')), C('net', t('Provato con internet staccato', 'Tested with the internet unplugged')), C('phone', t('App e avvisi provati sul telefono di ognuno', 'App and alerts tested on everyone’s phone')), C('key', t('Chiave delle copie di sicurezza consegnata al cliente', 'Backup key handed to the client')), C('dico', t('Dichiarazione di conformità dell’elettricista consegnata', 'Electrician’s declaration of conformity handed over')), C('pw', t('Password scelte dal cliente, accessi di chi installa concordati', 'Passwords chosen by the client, installer access agreed'))];
  }
  ago(ms) { const m = Math.round((Date.now() - ms) / 60000), t = this.t.bind(this); return !ms ? '' : m < 1 ? t('adesso', 'now') : m < 60 ? t(`${m} min fa`, `${m} min ago`) : m < 1440 ? t(`${Math.round(m / 60)} h fa`, `${Math.round(m / 60)} h ago`) : t(`${Math.round(m / 1440)} g fa`, `${Math.round(m / 1440)} d ago`); }
  vInstaller() {
    const t = this.t.bind(this), D = this.devices(), C = this.checks(D), F = this.ui.filter || 'all', f = { all: () => 1, dead: d => d.dead, room: d => !d.room, bat: d => d.bat != null && d.bat < 30 }, areas = Object.values(this._h.areas || {}), L = D.filter(f[F]);
    return `<div class="bar1">${this.btn('back', ic('back'), 'sq', `aria-label="${t('Indietro', 'Back')}"`)}<h1>${t('Dispositivi e consegna', 'Devices and handover')}</h1>${this.btn('copy', t('Copia come testo', 'Copy as text'), 'bt')}</div>
<section><h2>${t('Prima di consegnare', 'Before handing over')}</h2><ul class="chk">${C.map(c => `<li data-k="${h(c.l)}" class="${c.ok ? 'ok' : ''}">${c.auto ? `<span class="bx">${c.ok ? ic('ok') : ''}</span><span>${h(c.l)}${c.n ? `, <em>${h(c.n)}</em>` : ''}</span>` : `<button data-a="check|${c.k}" role="checkbox" aria-checked="${c.ok}"><span class="bx">${c.ok ? ic('ok') : ''}</span><span>${h(c.l)}</span></button>`}</li>`).join('')}</ul></section>
<section><header><h2>${t(this.pl(D.length, 'Un dispositivo', 'dispositivi'), this.pl(D.length, 'One device', 'devices'))}</h2>${this.seg('filter', [['all', t('Tutti', 'All')], ['dead', t('Non rispondono', 'Silent')], ['room', t('Senza stanza', 'No room')], ['bat', t('Batteria bassa', 'Low battery')]], F)}</header>
<ul class="dev">${L.map(d => `<li data-k="${h(d.id)}" class="${d.dead ? 'bad' : ''}"><div class="nm"><b>${h(d.name)}</b><span>${h([d.model, d.by].filter(Boolean).join(', '))}</span></div><select data-s="area|${h(d.id)}" aria-label="${h(t('Stanza di ', 'Room of ') + d.name)}"><option value="">${t('Senza stanza', 'No room')}</option>${areas.map(a => `<option value="${h(a.area_id)}" ${a.area_id === d.room ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select><p>${[d.dead ? `<b>${t('Non risponde', 'Not responding')}</b>` : '', d.bat != null && !isNaN(d.bat) ? t('Batteria ', 'Battery ') + Math.round(d.bat) + '%' : '', d.sig ? t('Segnale ', 'Signal ') + h(d.sig) : '', d.seen ? t('Ultimo dato ', 'Last data ') + this.ago(d.seen) : ''].filter(Boolean).join(', ')}</p></li>`).join('') || `<li><p>${t('Nessuno.', 'None.')}</p></li>`}</ul>
<form class="add" data-form="area"><input name="n" type="text" placeholder="${t('Nome della nuova stanza', 'Name of the new room')}" aria-label="${t('Nuova stanza', 'New room')}" maxlength="60"><button class="bt">${t('Aggiungi stanza', 'Add room')}</button></form>
<p class="note">${t('Dopo un riavvio “ultimo dato” riparte da zero. Molti dispositivi a batteria parlano solo ogni qualche ora: è normale.', 'After a restart “last data” starts again. Many battery devices only report every few hours: that is normal.')}</p></section>`;
  }
  report() {
    const t = this.t.bind(this), D = this.devices(), C = this.checks(D), out = ['G3n Home', (this._h.config?.location_name || '') + ', ' + new Intl.DateTimeFormat(this.loc, { dateStyle: 'long', timeStyle: 'short' }).format(this.now()), 'Home Assistant ' + (this._h.config?.version || ''), '', t('CONTROLLI', 'CHECKS')];
    C.forEach(c => out.push(`[${c.ok ? 'x' : ' '}] ${c.l}${c.n ? ' (' + c.n + ')' : ''}`));
    for (const a of [...Object.values(this._h.areas || {}), { area_id: null, name: t('Senza stanza', 'No room') }]) { const l = D.filter(d => (d.room || null) === a.area_id); if (l.length) out.push('', a.name.toUpperCase(), ...l.map(d => `- ${d.name}${d.model ? ' (' + d.model + ')' : ''}, ${d.by}${d.bat != null && !isNaN(d.bat) ? ', ' + t('batteria ', 'battery ') + Math.round(d.bat) + '%' : ''}${d.sig ? ', ' + t('segnale ', 'signal ') + d.sig : ''}${d.dead ? ', ' + t('NON RISPONDE', 'NOT RESPONDING') : ''}`)); }
    return out.join('\n');
  }

  // ---- sheets and the clock ----
  vDialog() {
    const D = this.ui.dlg, t = this.t.bind(this), ring = this.ui.ring, X = this.btn('close', ic('close'), 'sq x', `aria-label="${t('Chiudi', 'Close')}"`);
    const box = (title, body, c = '') => `<div class="veil" data-a="close"></div><div class="sheet ${c}" role="dialog" aria-modal="true" aria-label="${h(title)}" data-k="sheet"><header><h2>${h(title)}</h2>${X}</header>${body}</div>`;
    if (D?.k === 'ask') { const s = this.s(D.id), code = s.attributes.code_format; return box(t('Apro la porta?', 'Unlock the door?'), `<p>${h(this.name(D.id))}</p>${code ? this.vPad() : ''}<div class="two">${this.btn('close', t('No', 'No'), 'bt lg')}${this.btn('unlock|' + D.id, t('Sì, apri', 'Yes, unlock'), 'bt lg red')}</div>`); }
    if (D?.k === 'alarm') { const s = this.s(D.id), A = s.attributes, off = s.state === 'disarmed', f = A.supported_features || 0, need = A.code_format && (!off || A.code_arm_required); return box(this.name(D.id), `<p>${h(this.what(D.id))}</p>${need ? this.vPad(A.code_format) : ''}<div class="two">${off ? [[2, 'alarm_arm_away', t('Usciamo', 'Going out')], [1, 'alarm_arm_home', t('Restiamo in casa', 'Staying in')], [4, 'alarm_arm_night', t('Notte', 'Night')]].filter(x => f & x[0]).map(x => this.btn(`arm|${D.id}|${x[1]}`, x[2], 'bt lg')).join('') : this.btn(`arm|${D.id}|alarm_disarm`, t('Spegni l’allarme', 'Turn the alarm off'), 'bt lg red')}</div>`); }
    if (D?.k === 'cam') return box(this.name(D.id), `<img class="bigcam" data-cam="${h(D.id)}" data-live="1" alt="${h(this.name(D.id))}" style="max-height:${Math.round(this.clientHeight * .62)}px">${this.o.demo ? '' : `<div class="two">${this.btn('info|' + D.id, t('Con audio e registrazioni', 'With sound and recordings'), 'bt')}</div>`}`, 'wideb');
    if (D?.k === 'del') return box(t('Elimino la regola?', 'Delete the rule?'), `<p>${h(this.name(D.id))}</p><div class="two">${this.btn('close', 'No', 'bt lg')}${this.btn('delok|' + D.id, t('Sì, elimina', 'Yes, delete'), 'bt lg red')}</div>`);
    if (D?.k === 'text') return box(t('Copia questo testo', 'Copy this text'), `<textarea readonly rows="12" aria-label="${t('Testo', 'Text')}">${h(D.text)}</textarea>`);
    if (ring) { const dev = this._h.entities?.[ring.id]?.device_id, same = this.model().all.filter(i => dev && this._h.entities?.[i]?.device_id === dev), cam = [...same, ...this.model().of('camera').filter(i => /doorbell|front door|entrance|campanello|citofono|videocitofono|ingresso|portone/i.test(i + ' ' + this.name(i)))].find(i => dom(i) === 'camera'), op = [...same.filter(i => dom(i) === 'button' && !this._h.entities[i].entity_category), ...this.model().of('lock')];
      return box(t('Suonano alla porta', 'Someone is at the door'), `${cam ? `<img class="bigcam" data-cam="${h(cam)}" data-live="1" alt="" style="max-height:${Math.round(this.clientHeight * .48)}px">` : `<p>${h(this.name(ring.id))}, ${this.time(this.now())}</p>`}<div class="two">${this.btn('noring', t('Ignora', 'Ignore'), 'bt lg')}${op.slice(0, 3).map(i => this.btn(dom(i) === 'lock' ? this.s(i).state === 'locked' ? 'ask|' + i : 'lock|' + i : 'press|' + i, h(dom(i) === 'lock' ? (this.s(i).state === 'locked' ? t('Apri: ', 'Unlock: ') : t('Chiudi: ', 'Lock: ')) + this.name(i) : this.name(i)), 'bt lg red')).join('')}</div>`, 'ring'); }
    return '';
  }
  vPad(fmt = 'number') { const v = this.ui.dlg.code || ''; if (fmt === 'text') return `<input type="password" class="code" data-f="code" autocomplete="off" aria-label="${this.t('Codice', 'Code')}">`; return `<p class="dots" aria-label="${v.length} ${this.t('cifre', 'digits')}">${'●'.repeat(v.length) || this.t('Codice', 'Code')}</p><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '<'].map(k => k === '' ? '<span></span>' : this.btn('pad|' + k, k === '<' ? ic('back') : k, '', k === '<' ? `aria-label="${this.t('Cancella', 'Delete')}"` : '')).join('')}</div>`; }
  vIdle(P) {
    const n = this.now(), t = this.t.bind(this), l = this.model().of('lock')[0], bad = P.filter(x => x.lvl > 1)[0], shift = n.getMinutes() % 5;
    return `<div class="idle${this.dim ? ' dim' : ''}${P[0]?.lvl === 3 ? ' urgent' : ''}" style="--s:${shift}"><button class="wake" data-a="wake" aria-label="${t('Riaccendi lo schermo', 'Wake the screen')}"></button><div><p class="clk">${this.time(n)}</p><p class="dt">${h(new Intl.DateTimeFormat(this.loc, { weekday: 'long', day: 'numeric', month: 'long' }).format(n))}</p></div><div class="ib"><p>${h(bad ? bad.title + (bad.sub ? '. ' + bad.sub : '') : this.sentence(P))}</p>${l ? this.btn(this.s(l).state === 'locked' ? 'ask|' + l : 'lock|' + l, ic(this.icon(l)) + `<span>${h(this.what(l))}</span>`, 'lk', this.live(l) ? '' : 'disabled') : ''}</div></div>`;
  }
  view() {
    const t = this.t.bind(this), P = this.problems(), U = this.ui, urgent = P[0]?.lvl === 3, off = this._h.connected === false;
    const tabs = [['home', t('Casa', 'Home'), 'home'], ['log', t('Diario', 'History'), 'history'], ['rules', t('Regole', 'Rules'), 'rules'], ['more', t('Altro', 'More'), 'more']];
    const nav = `<nav aria-label="${t('Sezioni', 'Sections')}">${tabs.map(([k, l, i]) => this.btn('tab|' + k, ic(i) + `<span>${l}</span>`, '', `aria-current="${U.tab === k ? 'page' : 'false'}"`)).join('')}</nav>`;
    const body = U.sub === 'installer' ? this.vInstaller() : U.sub === 'energy' ? this.vEnergyPage() : U.room != null ? this.vRoom(U.room) : U.tab === 'log' ? `<div class="bar1"><h1>${t('Diario', 'History')}</h1></div>${this.vLog()}` : U.tab === 'rules' ? this.vRules() : U.tab === 'more' ? this.vMore() : this.vHome(P);
    const lost = off ? `<p class="lost">${ic('offline')}${t('Non trovo la casa. Riprovo da solo.', 'Cannot reach the home. Trying again.')}</p>` : '', menu = this._narrow && !this.wall && !this.o.demo ? this.btn('menu', ic('more'), 'sq menu', `aria-label="${t('Menu di Home Assistant', 'Home Assistant menu')}"`) : '';
    const home = U.tab === 'home' && U.room == null && !U.sub;
    const n = this.now(), head = this.wide ? `<aside class="${urgent ? 'urgent' : ''}"><div class="ck"><p class="clk">${this.time(n)}</p><p class="dt">${h(new Intl.DateTimeFormat(this.loc, { weekday: 'long', day: 'numeric', month: 'long' }).format(n))}</p></div>${lost}${this.vHero(P)}${this.vMode()}<div class="mid">${this.vProblems(P, 4)}${this.vEnergy()}${this.vPeople()}</div>${nav}</aside>` : home ? `<div class="top${urgent ? ' urgent' : ''}">${lost}<div class="tl0">${menu}${this.vPeople()}</div>${this.vHero(P)}${this.vMode()}</div>${this.vProblems(P)}` : `${lost}${menu ? `<div class="tl0 alone">${menu}</div>` : ''}`;
    const idle = this.asleep && !U.ring;
    return `<div class="app ${this.wide ? 'wide' : 'phone'}${this.wide && this.clientHeight < 640 ? ' short' : ''} ${this.dark ? 'dark' : 'light'}${this.wall ? ' wall' : ''}">${this.wide ? head + `<main data-k="m">${body}</main>` : `<main data-k="m">${head}${body}</main>${nav}`}${idle ? this.vIdle(P) : ''}${this.vDialog()}<div class="toast" role="status">${U.toast ? h(U.toast) : ''}</div></div>`;
  }

  // ---------- 4. actions ----------
  async call(domain, service, id, data = {}, want, attrs) {
    if (want !== undefined || attrs) { const until = Date.now() + 4000; this.opt.set(id, { state: want, attributes: attrs, until, done: b => (want === undefined || b.state === want) && Object.entries(attrs || {}).every(([k, v]) => typeof v === 'number' ? Math.abs((b.attributes[k] ?? 1e9) - v) < 3 : true) }); setTimeout(() => this._dirty(), 4100); }
    this._dirty(true);
    try { await this._h.callService(domain, service, data, { entity_id: id }, false); } catch (e) { this.opt.delete(id); this.toast(this.name(id) + ': ' + (e?.message || this.t('non ha risposto', 'did not respond'))); }
  }
  toast(x) { this.ui.toast = x; clearTimeout(this._tt); this._tt = setTimeout(() => { this.ui.toast = ''; this._dirty(true); }, 5000); this._dirty(true); }
  save() { this.M = null; this._dirty(true); return Promise.resolve(this._h.callWS({ type: 'frontend/set_user_data', key: 'g3n_home', value: this.p })).catch(() => this.toast(this.t('Non riesco a salvare', 'Cannot save'))); }
  saveDev() { if (!this.o.demo) try { localStorage.setItem('g3n_home', JSON.stringify(this.d)); } catch (e) { /* private window */ } this._dirty(true); }
  toggle(id) { const d = dom(id), on = this.on(id); return this.call(d, on ? 'turn_off' : 'turn_on', id, {}, on ? 'off' : 'on'); }
  tapKey(id) {
    const d = dom(id), v = this.s(id).state;
    if (['light', 'switch', 'input_boolean', 'fan', 'humidifier'].includes(d)) return this.toggle(id);
    if (d === 'lock') return v === 'locked' ? this.dlg('ask', id) : this.call('lock', 'lock', id, {}, 'locking');
    if (d === 'cover' || d === 'valve') return this.call(d, (v === 'closed' ? 'open_' : 'close_') + d, id);
    if (d === 'alarm_control_panel') return this.dlg('alarm', id);
    if (d === 'camera') return this.dlg('cam', id);
    if (d === 'media_player') return this.call(d, 'media_play_pause', id);
    if (d === 'vacuum') return this.call(d, v === 'cleaning' ? 'return_to_base' : 'start', id);
    if (d === 'button' || d === 'input_button') { this.toast(this.name(id)); return this.call(d, 'press', id); }
    if (d === 'scene' || d === 'script') { this.toast(this.name(id)); return this.call(d, 'turn_on', id); }
    this.ui.room = this.areaOf(id) || ''; this.ui.tab = 'home'; this._dirty(true);
  }
  dlg(k, id) { this._back = this.shadowRoot.activeElement; this.ui.dlg = { k, id, code: '' }; this._dirty(true); setTimeout(() => this.shadowRoot.querySelector('.sheet .x')?.focus({ preventScroll: true })); }
  fire(type, detail = {}) { this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true })); }
  async act(a, el) {
    const [k, id, x, y] = a.split('|'), U = this.ui, t = this.t.bind(this), top = () => { const m = this.shadowRoot.querySelector('main'); if (m) m.scrollTop = 0; };
    switch (k) {
      case 'tab': U.tab = id; U.room = null; U.sub = null; U.edit = false; this._dirty(true); return top();
      case 'room': U.room = id; U.edit = false; this._dirty(true); top(); return this.shadowRoot.querySelector('.bar1 button')?.focus({ preventScroll: true });
      case 'back': U.room = null; U.sub = null; U.edit = false; this._dirty(true); return top();
      case 'sub': U.sub = id; U.room = null; if (id === 'installer') this._backup(); this._dirty(true); return top();
      case 'edit': U.edit = U.edit === id ? false : id; return this._dirty(true);
      case 'all': U.all[id] = !U.all[id]; return this._dirty(true);
      case 'mode': return this.call('select', 'select_option', this.model().mode, { option: id }, id);
      case 'lights': { const L = (this.model().get(id).by.light || []).filter(i => this.live(i)), on = L.some(i => this.on(i)); return L.forEach(i => this.on(i) === on && this.call('light', on ? 'turn_off' : 'turn_on', i, {}, on ? 'off' : 'on')); }
      case 'tog': return this.toggle(id);
      case 'tap': return this.tapKey(id);
      case 'off': { const d = dom(id); return d === 'media_player' ? this.call(d, 'media_pause', id) : d === 'vacuum' ? this.call(d, 'return_to_base', id) : this.call(d, 'turn_off', id, {}, 'off'); }
      case 'alloff': return this.active().forEach(i => this.act('off|' + i));
      case 'cov': { const d = dom(id); return this.call(d, { open: 'open_', close: 'close_', stop: 'stop_' }[x] + d, id); }
      case 'temp': { const s = this.s(id), A = s.attributes, st = A.target_temp_step || .5, v = clamp((this.pend[id + x] ?? A[x]) + st * y, A.min_temp ?? 5, A.max_temp ?? 35); this.pend[id + x] = v; this.opt.set(id, { attributes: { ...this.opt.get(id)?.attributes, [x]: v }, until: Date.now() + 6000, done: b => b.attributes[x] === v }); this._dirty(true); clearTimeout(this.pend['t' + id]); return this.pend['t' + id] = setTimeout(() => { const B = this.s(id).attributes; delete this.pend[id + x]; this.call(dom(id), 'set_temperature', id, x === 'temperature' ? { temperature: v } : { target_temp_low: B.target_temp_low, target_temp_high: B.target_temp_high }, undefined, { [x]: v }); }, this.o.demo ? 0 : 600); }
      case 'hvac': return this.call('climate', 'set_hvac_mode', id, { hvac_mode: x }, x);
      case 'med': return this.call('media_player', x, id);
      case 'vac': return this.call('vacuum', x, id);
      case 'press': U.ring = null; this.toast(this.name(id)); return this.call(dom(id), 'press', id);
      case 'ask': this._wake(); return this.dlg('ask', id);
      case 'lock': return this.call('lock', 'lock', id, {}, 'locking');
      case 'unlock': { const c = U.dlg?.code; U.dlg = null; U.ring = null; return this.call('lock', 'unlock', id, c ? { code: c } : {}, 'unlocking'); }
      case 'alarm': return this.dlg('alarm', id);
      case 'arm': { const c = U.dlg?.code; U.dlg = null; return this.call('alarm_control_panel', x, id, c ? { code: c } : {}); }
      case 'pad': U.dlg.code = id === '<' ? U.dlg.code.slice(0, -1) : (U.dlg.code + id).slice(0, 12); return this._dirty(true);
      case 'cam': return this.dlg('cam', id);
      case 'close': { if (U.dlg) U.dlg = null; else U.ring = null; this._dirty(true); return this._back?.isConnected && this._back.focus({ preventScroll: true }); }
      case 'noring': U.ring = null; return this._dirty(true);
      case 'seen': this.seen.add(id); return this._dirty(true);
      case 'note': delete this.notes[id]; this._dirty(true); return this._h.callService('persistent_notification', 'dismiss', { notification_id: id });
      case 'fav': { const f = this.favs(); this.p.fav = f.includes(id) ? f.filter(i => i !== id) : [...f, id]; return this.save(); }
      case 'fmove': { const f = this.favs(), i = f.indexOf(id), j = i + +x; if (f[j]) [f[i], f[j]] = [f[j], f[i]]; this.p.fav = f; return this.save(); }
      case 'hide': { const l = this.p.hide || []; this.p.hide = l.includes(id) ? l.filter(i => i !== id) : [...l, id]; if (!l.includes(id)) this.toast(t('Nascosto. Lo ritrovi in Altro.', 'Hidden. You can find it again under More.')); return this.save(); }
      case 'info': U.dlg = null; this._dirty(true); return this.fire('hass-more-info', { entityId: id });
      case 'menu': return this.fire('hass-toggle-menu');
      case 'theme': this.d.theme = id; return this.saveDev();
      case 'wall': this.d.wall = !this.wall; this._kiosk(); return this.saveDev();
      case 'idle': this.d.idle = +id; return this.saveDev();
      case 'wake': return this._wake();
      case 'mopt': return this._mode(id, { [x]: !this.modes[id][x] });
      case 'mheat': return this._mode(id, { heat: +x });
      case 'filter': U.filter = id; return this._dirty(true);
      case 'check': this.p.checks = { ...this.p.checks, [id]: !this.p.checks?.[id] }; return this.save();
      case 'copy': return this._copy(this.report());
      case 'default': try { const c = await this._h.callWS({ type: 'frontend/get_system_data', key: 'core' }); await this._h.callWS({ type: 'frontend/set_system_data', key: 'core', value: { ...c?.value, default_panel: 'g3n-home' } }); this.toast(t('Fatto: da adesso si parte da qui.', 'Done: everyone now starts here.')); } catch (e) { this.toast(e?.message || 'Error'); } return;
      case 'del': return this.dlg('del', id);
      case 'delok': U.dlg = null; try { await this._h.callApi('DELETE', 'config/automation/config/' + this._h.states[id].attributes.id); this.toast(t('Regola eliminata', 'Rule deleted')); } catch (e) { this.toast(e?.body?.message || t('Non riesco a eliminarla', 'Cannot delete it')); } return;
      case 'make': return this._make(id);
    }
  }
  async _make(id) {
    const R = this.recipes().find(r => r.id === id), t = this.t.bind(this), f = {}; if (!R) return;
    for (const p of R.p) if (p.n) { let v = this.ui.form[id + '.' + p.n]; if (p.min != null) { v = +v; if (!(v >= p.min && v <= p.max)) return this.toast(t(`Scegli un numero tra ${p.min} e ${p.max}`, `Choose a number between ${p.min} and ${p.max}`)); } if (p.time && !/^\d\d:\d\d/.test(v)) return this.toast(t('Scegli un’ora', 'Choose a time')); f[p.n] = p.time ? v.slice(0, 5) : v; }
    const alias = this.sentenceOf(R), key = 'g3n_' + Date.now().toString(36), cfg = { alias, description: t('Creata con G3n Home', 'Created with G3n Home'), conditions: [], mode: 'single', ...R.make(f) };
    try { await this._h.callApi('POST', 'config/automation/config/' + key, cfg); this.toast(t('Regola creata: ', 'Rule created: ') + alias); this.ui.made = key; } catch (e) { this.toast(e?.body?.message || t('Non riesco a creare la regola', 'Cannot create the rule')); }
  }
  async _mode(m, o) { this.modes = { ...this.modes, [m]: { ...this.modes[m], ...o } }; this._dirty(true); try { this.modes = await this._h.callWS({ type: 'g3n_home/modes/set', mode: m, options: o }); } catch (e) { this.toast(e?.message || 'Error'); } this._dirty(); }
  async _backup() { try { const c = (await this._h.callWS({ type: 'backup/config/info' })).config; this.backup = !!(c.automatic_backups_configured && c.schedule?.recurrence !== 'never'); } catch (e) { this.backup = undefined; } this._dirty(); }
  async _copy(text) { // The clipboard API needs https, which a home on its own network does not have.
    try { await navigator.clipboard.writeText(text); return this.toast(this.t('Copiato', 'Copied')); } catch (e) { /* fall through */ }
    this.ui.dlg = { k: 'text', text }; this._dirty(true); setTimeout(() => { const a = this.shadowRoot.querySelector('.sheet textarea'); if (!a) return; a.focus(); a.select(); let ok; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (ok) this.toast(this.t('Copiato', 'Copied')); });
  }
  slide(el, done) {
    const [k, id] = el.dataset.r.split('|'), v = +el.value; el.style.setProperty('--v', (v - el.min) / (el.max - el.min) * 100 + '%');
    if (!done && !this.o.demo) return;
    const C = { bri: () => v ? this.call('light', 'turn_on', id, { brightness_pct: v }, 'on', { brightness: Math.round(v * 2.55) }) : this.call('light', 'turn_off', id, {}, 'off'), ct: () => this.call('light', 'turn_on', id, { color_temp_kelvin: v }, 'on', { color_temp_kelvin: v }), hue: () => this.call('light', 'turn_on', id, { hs_color: [v, 90] }, 'on'), pos: () => this.call('cover', 'set_cover_position', id, { position: v }), vpos: () => this.call('valve', 'set_valve_position', id, { position: v }), vol: () => this.call('media_player', 'volume_set', id, { volume_level: v / 100 }, undefined, { volume_level: v / 100 }), pct: () => v ? this.call('fan', 'set_percentage', id, { percentage: v }, 'on', { percentage: v }) : this.call('fan', 'turn_off', id, {}, 'off'), num: () => this.call(dom(id), 'set_value', id, { value: v }) };
    C[k]?.();
  }
  async pick(el) {
    const [k, id] = el.dataset.s.split('|'), v = el.value;
    if (k === 'sel') return this.call(dom(id), 'select_option', id, { option: v }, v);
    if (k === 'kw') { this.p.kw = +v; return this.save(); }
    if (k === 'meter') { this.p.meter = v || null; return this.save(); }
    if (k === 'area') try { await this._h.callWS({ type: 'config/device_registry/update', device_id: id, area_id: v || null }); } catch (e) { this.toast(e?.message || 'Error'); }
  }

  // ---------- 5. the element ----------
  get wall() { return this.o.layout ? this.o.layout === 'wall' : !!this.d.wall; }
  get idleSec() { return this.o.idle ?? this.d.idle ?? 60; }
  get dark() { const m = this.o.theme || this.d.theme || 'auto'; return m === 'dark' || m !== 'light' && (this.mode === 'night' && this.wall || !!(this._h.themes?.darkMode)); }
  _kiosk() { if (!this.o.demo) { window.dispatchEvent(new CustomEvent('hass-kiosk-mode', { detail: { enable: this.wall } })); this.fire('hass-dock-sidebar', { dock: this.wall ? 'always_hidden' : 'docked' }); } }
  _start() {
    if (this._on) return; this._on = 1;
    if (!this.o.demo) try { this.d = JSON.parse(localStorage.getItem('g3n_home') || '{}'); } catch (e) { this.d = {}; }
    const H = this._h, ws = m => Promise.resolve(H.callWS(m)).catch(() => null);
    ws({ type: 'frontend/get_user_data', key: 'g3n_home' }).then(r => { this.p = r?.value || {}; this.M = null; this._dirty(true); });
    ws({ type: 'g3n_home/modes/get' }).then(r => { this.modes = r; this._dirty(); });
    ws({ type: 'energy/get_prefs' }).then(r => { const g = r?.energy_sources?.find(s => s.type === 'grid'); this.gridSensor = g?.stat_rate || g?.power?.[0]?.stat_rate || g?.power_config?.stat_rate; this._dirty(); });
    const ids = Object.keys(H.states).filter(i => this.told(i));
    if (ids.length) ws({ type: 'logbook/get_events', start_time: new Date(Date.now() - 864e5).toISOString(), entity_ids: ids }).then(r => { this.log = [...this.log, ...(r || []).filter(e => e.entity_id && e.state && ![...DEAD, ...MOVING].includes(e.state)).reverse()].slice(0, 200); this._dirty(); });
    try { Promise.resolve(H.connection.subscribeMessage(m => { const N = m.notifications || {}; for (const k in N) if (k.startsWith('g3n_')) { if (m.type === 'removed') delete this.notes[k]; else this.notes[k] = N[k]; } this._dirty(); }, { type: 'persistent_notification/subscribe' })).then(u => { this._un = u; }).catch(() => {}); } catch (e) { /* demo */ }
    if (this.d.wall) this._kiosk();
  }
  connectedCallback() {
    const R = this.shadowRoot;
    if (!this._root) {
      R.innerHTML = `<style>${CSS}</style><div id="r"></div>`; this._root = R.getElementById('r');
      R.addEventListener('click', e => { const b = e.composedPath().find(n => n.dataset?.a); if (b && !b.disabled) this.act(b.dataset.a, b); });
      R.addEventListener('input', e => { const d = e.target.dataset; if (d.r) { this._busy = e.target; this.slide(e.target, false); } else if (d.f) { if (d.f === 'code') this.ui.dlg.code = e.target.value; else this.ui.form[d.f] = e.target.value; } });
      R.addEventListener('change', e => { const d = e.target.dataset; if (d.r) { this._busy = null; this.slide(e.target, true); } else if (d.s) this.pick(e.target); });
      R.addEventListener('submit', async e => { e.preventDefault(); const i = e.target.elements.n, n = i.value.trim(); if (!n) return; i.value = ''; try { await this._h.callWS({ type: 'config/area_registry/create', name: n }); this.toast(this.t('Stanza aggiunta: ', 'Room added: ') + n); } catch (x) { this.toast(x?.message || 'Error'); } });
      R.addEventListener('keydown', e => { if (e.key === 'Escape' && (this.ui.dlg || this.ui.ring)) { e.stopPropagation(); this.act('close'); } if (e.key === 'Tab' && this.ui.dlg) { const f = [...R.querySelectorAll('.sheet button:not([disabled]),.sheet input,.sheet textarea')], i = f.indexOf(R.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); } } });
      for (const ev of ['pointerdown', 'keydown']) R.addEventListener(ev, () => { this.last = Date.now(); });
      R.addEventListener('pointerup', () => { this._busy = null; });
    }
    this._ro = new ResizeObserver(() => { const w = this.clientWidth, x = this.o.layout === 'phone' ? false : w >= 720 && w > this.clientHeight * .9; if (x !== this.wide) { this.wide = x; this._dirty(true); } }); this._ro.observe(this);
    this.wide = this.o.layout !== 'phone' && this.clientWidth >= 720;
    this._tick = setInterval(() => this._second(), 1000);
    this._vis = () => { if (!document.hidden) this._dirty(true); }; document.addEventListener('visibilitychange', this._vis);
    if (this._h) this._dirty(true);
  }
  disconnectedCallback() { this._ro?.disconnect(); clearInterval(this._tick); clearTimeout(this._t); this._t = 0; document.removeEventListener('visibilitychange', this._vis); try { this._un?.(); } catch (e) { /* gone */ } this._un = null; this._on = 0; if (this.d.wall && !this.o.demo) window.dispatchEvent(new CustomEvent('hass-kiosk-mode', { detail: { enable: false } })); }
  _second() {
    if (!this._h || document.hidden) return;
    const q = (Date.now() - this.last) / 1000, sl = this.wall && this.idleSec > 0 && q > this.idleSec && !this.ui.dlg, dim = sl && q > this.idleSec * 2;
    const m = this.now().getMinutes(); if (sl !== !!this.asleep || dim !== !!this.dim || m !== this._m) { if (sl && !this.asleep) { this.ui.tab = 'home'; this.ui.room = null; this.ui.sub = null; this.ui.edit = false; } this.asleep = sl; this.dim = dim; this._m = m; this._dirty(true); }
    if (!((this._c = (this._c || 0) + 1) % 5)) this._cams(true);
  }
  _wake() { this.last = Date.now(); if (this.asleep) { this.asleep = this.dim = false; this._dirty(true); } }
  _cams(again) { this.shadowRoot.querySelectorAll('img[data-cam]').forEach(i => { const p = this._h.states[i.dataset.cam]?.attributes.entity_picture; if (!p) return; const live = i.dataset.live && !this.o.demo && !p.startsWith('data:'); if (live) { const u = p.replace('/api/camera_proxy/', '/api/camera_proxy_stream/'); if (i.getAttribute('src') !== u) i.src = u; } else if (again || !i.getAttribute('src')) i.src = p.startsWith('data:') ? p : p + (p.includes('?') ? '&' : '?') + 't=' + Date.now(); }); }
  // Draw at once after a touch, at most four times a second for everything the house does by itself.
  _dirty(now) {
    if (!this._root || !this._h) return;
    if (now) { clearTimeout(this._t); this._t = 0; return this._draw(); }
    if (!this._t) this._t = setTimeout(() => { this._t = 0; if (!document.hidden) this._draw(); }, this.o.demo ? 30 : 250);
  }
  _draw() {
    const T = document.createElement('template'); T.innerHTML = this.view(); morph(this._root, T.content, this._busy); this._cams();
    this.shadowRoot.querySelectorAll('.app > :not(.veil):not(.sheet):not(.toast)').forEach(e => { e.inert = !!(this.ui.dlg || this.ui.ring) || this.asleep && !e.classList.contains('idle'); });
  }
}

// ---------- 6. styles ----------
const CSS = `
/* Home Assistant gives a panel no height of its own, so it takes the screen less the notch space that Home Assistant already leaves. */
:host{display:block;position:relative;height:100vh;height:calc(100dvh - var(--safe-area-inset-top,0px) - var(--safe-area-inset-bottom,0px));min-height:0;overflow:hidden;overflow:clip;--red:#d9222a;--yel:#ffc917}:host([demo]){height:100%}
*{box-sizing:border-box;min-width:0}#r{height:100%}
.app{height:100%;font:400 16px/1.4 "Hanken Grotesk",system-ui,Roboto,Arial,sans-serif;color:var(--ink);background:var(--bg);display:grid;-webkit-tap-highlight-color:transparent;position:relative;overflow:hidden;overflow:clip}
.light{color-scheme:light;--bg:#edebe6;--sur:#fff;--ink:#17191c;--soft:#54585d;--line:#d3d0c9;--trk:#d3d0c9;--fill:#17191c;--on:#ffd23d;--head:#17191c}
.dark{color-scheme:dark;--bg:#17191c;--sur:#22252a;--ink:#f3f1ec;--soft:#b4b8be;--line:#383c43;--trk:#3b4048;--fill:#d5d2cb;--on:#8f6c0a;--head:#0e1012}
h1,h2,h3,p,ul{margin:0;padding:0}ul{list-style:none}h1{font-size:30px;font-weight:800;letter-spacing:-.025em;line-height:1.05}h2{font-size:19px;font-weight:800;letter-spacing:-.01em;line-height:1.2}h3{font-size:16px;font-weight:600;color:var(--soft);padding:14px 0 8px}
button,select,input,textarea{font:inherit;color:inherit}button{border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation;text-align:left}button:disabled{opacity:.4;cursor:default}
:focus-visible{outline:3px solid var(--yel);outline-offset:-3px;box-shadow:inset 0 0 0 4px #17191c}
svg{width:24px;height:24px;display:block;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;flex:none}
main{overflow-y:auto;overscroll-behavior:contain;min-height:0;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
section{padding:22px 0 4px}section>header{display:flex;justify-content:space-between;align-items:center;gap:6px 12px;flex-wrap:wrap}
.note{font-size:14px;color:var(--soft);padding:10px 0;max-width:62ch}.foot{padding:20px 0 28px}
/* phone */
.phone{grid-template-rows:minmax(0,1fr) auto}.phone main{padding:0 16px 24px}
.top{background:var(--head);color:#fff;margin:0 -16px;padding:14px 16px 16px;transition:background .3s}.urgent{background:var(--red)!important}
.tl0{display:flex;align-items:center;gap:10px;min-height:8px}.tl0.alone{padding:6px 0 0}.menu{margin-left:-10px}
.hero{padding:14px 0 18px}.say{font-size:36px;font-weight:800;letter-spacing:-.03em;line-height:1.02;text-wrap:balance}.sub{padding-top:8px;opacity:.85}
.full>.rooms{margin:10px -16px 0}
/* the mode line: three stops, one of them is where the home is */
.mode{display:grid;grid-template-columns:repeat(3,1fr);position:relative}.mode::before{content:"";position:absolute;left:16.6%;right:16.6%;top:26px;height:5px;background:#fff}
.mode button{display:grid;justify-items:center;gap:6px;min-height:76px;position:relative;font-weight:600}.mode i{width:46px;height:46px;margin-top:5px;border-radius:50%;display:grid;place-items:center;background:var(--head);box-shadow:inset 0 0 0 4px #fff}.urgent .mode i{background:var(--red)}.mode [aria-pressed=true] i{background:var(--yel);color:#17191c}.mode [aria-pressed=true] span{font-weight:800}.mode button:focus-visible{outline-offset:0}
/* problems */
.pb li{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 16px;background:var(--sur);border-bottom:1px solid var(--line)}.pb li{flex-wrap:wrap;gap:8px 14px}.pb li>div{flex:1 1 185px}.wide .pb li>div{flex-basis:150px}.pb b,.pb span{display:block}.pb span{font-size:15px;color:var(--soft)}.phone .pb{margin:0 -16px}.pb .l3{background:var(--red);color:#fff;border-color:#fff4}.pb .l3 span{color:#fff}.pb .l2{background:var(--yel);color:#17191c;border-color:#17191c33}.pb .l2 span{color:#17191c}.pb .l2 .bt,.pb .l3 .bt{background:#17191c;color:#fff}
/* rooms: windows of one façade. A lit room is a lit window. */
.rooms{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--line);border-block:1px solid var(--line)}
.rm{position:relative;background:var(--sur);background:color-mix(in srgb,var(--on) var(--lit),var(--sur));transition:background-color .25s;min-height:116px}.rooms .rm:last-child:nth-child(odd){grid-column:1/-1}
.go{position:absolute;inset:0;width:100%;padding:14px 16px;display:grid;grid-template-columns:1fr auto;grid-template-rows:auto 1fr;gap:4px 8px}.go b{font-size:18px;font-weight:800;line-height:1.12;letter-spacing:-.01em}.tp{font-size:18px;font-variant-numeric:tabular-nums}.w{align-self:end;grid-column:1/-1;padding-right:44px;font-size:15px;line-height:1.25;color:var(--soft)}.lit .w{color:inherit}
.lb{position:absolute;right:6px;bottom:6px;width:48px;height:48px;display:grid;place-items:center;border-radius:4px;color:var(--soft)}.lb[aria-pressed=true]{color:var(--ink)}.lb[aria-pressed=true] svg{fill:var(--yel)}
/* keys, rows, controls */
.keys{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--line);border:1px solid var(--line);margin-top:10px}.key{background:var(--sur);display:flex;gap:11px;align-items:center;padding:12px;min-height:68px}.key b,.key small{display:block;line-height:1.2}.key b{font-weight:600}.key small{font-size:14px;color:var(--soft);padding-top:2px}.key[aria-pressed=true]{background:var(--on)}.key[aria-pressed=true] small{color:inherit}.keys .key:last-child:nth-child(odd){grid-column:1/-1}
.rows{margin-top:8px;border-top:1px solid var(--line)}.row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:11px 0;border-bottom:1px solid var(--line);min-height:64px}.nm{flex:1 1 130px}.nm b,.nm span{display:block}.nm b{font-weight:600;line-height:1.25}.nm span{font-size:15px;color:var(--soft)}.dead{opacity:.6}
.bt{min-height:44px;padding:0 16px;background:var(--sur);box-shadow:inset 0 0 0 1.5px var(--soft);border-radius:3px;font-weight:600;text-align:center;flex:none}.bt.hot{background:var(--yel);color:#17191c;box-shadow:none}.bt.red{background:var(--red);color:#fff;box-shadow:none}.bt.lg{min-height:60px;font-size:18px}
.tx{min-height:44px;font-weight:600;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px;display:inline-flex;align-items:center;gap:4px;flex:none}.tx svg{width:18px;height:18px}
.sq{width:48px;height:48px;display:grid;place-items:center;border-radius:3px;background:var(--sur);box-shadow:inset 0 0 0 1.5px var(--line);flex:none}.menu{background:none;box-shadow:none}
.sw{width:64px;height:44px;position:relative;flex:none}.sw::before{content:"";position:absolute;inset:4px 0;background:var(--trk);border-radius:4px;transition:background .15s}.sw i{position:absolute;left:4px;top:8px;width:28px;height:28px;border-radius:3px;background:#fff;box-shadow:0 1px 3px #0006;transition:transform .15s}.sw[aria-checked=true]::before{background:var(--yel)}.sw[aria-checked=true] i{transform:translateX(28px);background:#17191c}
.trio{display:flex;gap:6px;flex:none}.line2{flex-basis:100%;margin:-4px 0}.lb2{flex-basis:100%;display:flex;align-items:center;gap:12px;font-size:15px}.lb2 .rg{flex:1}
.rg{appearance:none;-webkit-appearance:none;flex:1 1 100%;width:100%;height:44px;margin:0;border-radius:4px;background:linear-gradient(90deg,var(--c,var(--fill)) var(--v),var(--trk) var(--v));cursor:pointer;touch-action:pan-y}.rg.lum{--c:var(--yel)}.rg.ct{background:linear-gradient(90deg,#ffb35c,#fff3df,#cfe2ff)}.rg.hue{background:linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)}
.rg::-webkit-slider-thumb{-webkit-appearance:none;width:10px;height:44px;background:#fff;border:3px solid #17191c;border-radius:3px}.rg::-moz-range-thumb{width:6px;height:38px;background:#fff;border:3px solid #17191c;border-radius:3px}
.seg{display:flex;flex-wrap:wrap;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:3px}.seg button{background:var(--sur);min-height:44px;padding:0 13px;font-weight:600;font-size:15px;flex:1 0 auto;text-align:center}.seg [aria-pressed=true]{background:var(--ink);color:var(--bg)}
.dial{display:flex;align-items:center;gap:14px;flex:1 1 200px;justify-content:space-between}.dial p{text-align:center}.dial b{display:block;font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}.dial span{font-size:14px;color:var(--soft)}
.row .seg{flex-shrink:1}.dial+.seg,.nm+.seg{flex:0 1 auto}
.sens{margin-top:8px;border-top:1px solid var(--line)}.sens li{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;min-height:46px;padding:7px 0;border-bottom:1px solid var(--line)}.sens svg{color:var(--soft);width:21px;height:21px}.sens span{flex:1 1 100px}.sens b{font-weight:600;font-variant-numeric:tabular-nums}
.tools{flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px 16px}.tl{display:flex;align-items:center;gap:6px;min-height:44px;font-size:15px;font-weight:600}.tl svg{width:20px;height:20px}.tl[aria-pressed=true] svg{fill:var(--yel)}
.cam{padding:10px 0;border-bottom:1px solid var(--line)}.cam button[data-a^=cam]{display:block;width:100%}.cam img,.bigcam{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#0008;border-radius:3px}.cam b{display:block;padding:8px 0 0;font-weight:600}
.bar1{display:flex;align-items:center;gap:14px;padding:16px 0 2px;flex-wrap:wrap}.bar1 h1{flex:1 1 210px}.big{font-size:30px;font-weight:800;letter-spacing:-.02em;text-align:right;line-height:1}.big small{display:block;font-size:14px;font-weight:400;letter-spacing:0;color:var(--soft);padding-top:5px}
.kw{padding:8px 0}.kw b{font-size:34px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.bar{height:12px;background:var(--trk);border-radius:2px;overflow:hidden}.bar i{display:block;height:100%;background:var(--fill);transition:width .3s}.bar.over i{background:var(--red)}
.use{padding-top:10px}.use li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:7px 0;align-items:baseline}.use i{grid-row:2;grid-column:1/-1;height:4px;background:var(--fill);border-radius:2px;min-width:2px}.use b{font-weight:600;font-variant-numeric:tabular-nums}
.ppl{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:15px}.ppl li{display:flex;align-items:center;gap:8px}.ppl i,.ppl img{width:30px;height:30px;border-radius:3px;display:grid;place-items:center;font-style:normal;font-weight:800;box-shadow:inset 0 0 0 1.5px currentColor;object-fit:cover}.ppl .in i{background:var(--yel);color:#17191c;box-shadow:none}.ppl li:not(.in){opacity:.75}
.log{margin-top:6px}.log li{display:grid;grid-template-columns:54px 1fr;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}.log time{color:var(--soft);font-variant-numeric:tabular-nums}.log b{font-weight:600}.log .day{display:block;font-weight:800;font-size:19px;padding-top:18px}.log .day::first-letter{text-transform:uppercase}
.rec{margin-top:8px;border-top:1px solid var(--line)}.rec li{display:flex;align-items:center;gap:14px;padding:14px 0;border-bottom:1px solid var(--line)}.rec p{flex:1;line-height:1.5}.rec p select,.rec p input{margin:3px 0}.rec select{max-width:230px}
select,input[type=text],input[type=number],input[type=time],.code{min-height:44px;border:1.5px solid var(--soft);border-radius:3px;background:var(--sur);padding:0 10px;font-size:16px;max-width:100%}.rec input[type=number]{width:84px}.rec input[type=time]{width:112px}.row select{max-width:210px}
.chk li,.chk button{display:flex;align-items:center;gap:12px;min-height:44px;width:100%}.chk li{border-bottom:1px solid var(--line)}.chk{margin-top:8px;border-top:1px solid var(--line)}.chk em{font-style:normal;color:var(--soft)}.bx{width:26px;height:26px;border:1.5px solid var(--soft);border-radius:3px;display:grid;place-items:center;flex:none}.bx svg{width:20px;height:20px;stroke-width:3}.ok .bx{background:var(--yel);border-color:var(--yel);color:#17191c}
.dev{margin-top:10px;border-top:1px solid var(--line)}.dev li{display:grid;grid-template-columns:1fr;gap:6px 16px;padding:12px 0;border-bottom:1px solid var(--line);align-items:center}.dev p{font-size:15px;color:var(--soft)}.dev .bad p b{color:var(--ink);background:var(--yel);color:#17191c;padding:1px 6px}.add{display:flex;gap:8px;padding-top:16px}.add input{flex:1}
nav{display:grid;grid-template-columns:repeat(4,1fr);background:var(--sur);border-top:1px solid var(--line)}nav button{display:grid;justify-items:center;align-content:center;gap:3px;min-height:62px;font-size:14px;font-weight:600;color:var(--soft);position:relative}nav [aria-current=page]{color:var(--ink)}nav [aria-current=page]::before{content:"";position:absolute;top:-1px;left:22%;right:22%;height:4px;background:var(--red)}
/* wide: the wall tablet, and any large window */
.wide{grid-template-rows:minmax(0,1fr);grid-template-columns:clamp(270px,27%,380px) minmax(0,1fr);--p:clamp(18px,2vw,26px)}.wide aside{background:var(--head);color:#fff;display:flex;flex-direction:column;min-height:0;padding:20px var(--p) 0;transition:background .3s;--sur:#ffffff14;--line:#ffffff2e;--ink:#fff;--soft:#c9ccd0;--trk:#ffffff2e;--fill:#fff}
.wide main{padding:0 var(--p) 20px;display:flex;flex-direction:column}.wide main>*{flex:none}
.clk{font-weight:800;font-size:64px;letter-spacing:-.045em;line-height:.95;font-variant-numeric:tabular-nums}.dt::first-letter{text-transform:uppercase}.dt{padding-top:4px;opacity:.85}
.wide .hero{padding:20px 0 14px}.wide .say{font-size:27px}.wide .mid{flex:1;overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;justify-content:space-between;gap:14px;padding:0 var(--p);margin:14px calc(-1*var(--p)) 0}.wide aside .pb{margin:0 calc(-1*var(--p))}.wide aside .pb li{padding:12px var(--p)}.wide aside section{padding:0;margin-top:auto}.wide aside h2{font-size:16px;font-weight:600}.wide aside .kw b{font-size:28px}.wide aside .kw{padding:0 0 8px}
.wide nav{background:none;margin:12px calc(-1*var(--p)) 0}.wide nav [aria-current=page]::before{background:var(--yel)}
.wide .rooms{grid-template-columns:repeat(var(--cols,3),1fr);margin:0 calc(-1*var(--p));border-top:0;flex:1 0 auto;grid-auto-rows:minmax(142px,1fr)}.wide .rooms .rm:last-child:nth-child(n){grid-column:span var(--end,1)}.wide .go{padding:18px 20px}.wide .go b,.wide .tp{font-size:22px}.wide .lb{right:10px;bottom:10px;width:56px;height:56px}
.wide .cols{columns:2 280px;column-gap:34px}.wide .cols>section{break-inside:avoid}.wide .cols.two{columns:auto;display:grid;grid-template-columns:1fr 1.25fr;gap:34px}.wide h1{font-size:38px}.wide .big{font-size:38px}
.wide .dev li{grid-template-columns:1.3fr 200px 1.4fr}.wide .chk{columns:2;column-gap:34px}.wide .chk li{break-inside:avoid}
.wall{font-size:17px}.wall .row{min-height:74px}.wall .bt{min-height:52px}.wall .sq{width:56px;height:56px}.wall .rg{height:52px}.wall .rg::-webkit-slider-thumb{height:52px}.wall .seg button{min-height:52px}
.short aside{padding-top:14px}.short .clk{font-size:46px}.short .hero{padding:10px 0 8px}.short .say{font-size:24px}.short .mid{margin-top:8px}
/* sheets */
.veil{position:absolute;inset:0;background:#0b0c0eb8;z-index:5;cursor:default}.sheet{position:absolute;z-index:6;left:0;right:0;bottom:0;background:var(--bg);color:var(--ink);padding:18px 18px max(18px,env(safe-area-inset-bottom));display:grid;gap:14px;max-height:94%;overflow:auto;animation:up .18s ease-out}.wide .sheet{left:50%;right:auto;bottom:auto;top:50%;transform:translate(-50%,-50%);width:min(480px,90%);border-radius:4px;padding:24px;animation:none}.wide .sheet.wideb,.wide .sheet.ring{width:min(760px,92%)}.sheet header{display:flex;justify-content:space-between;align-items:center;gap:12px}.sheet h2{font-size:27px;letter-spacing:-.02em}.sheet .two{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.sheet textarea{width:100%;font-size:14px;background:var(--sur);border:1.5px solid var(--line);padding:10px}
@keyframes up{from{transform:translateY(30px);opacity:0}}
.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);border:1px solid var(--line)}.pad button{background:var(--sur);min-height:62px;font-size:26px;font-weight:600;display:grid;place-items:center}.pad span{background:var(--sur)}.dots{font-size:24px;text-align:center;min-height:34px;letter-spacing:.2em}
.toast{position:absolute;z-index:7;left:16px;right:16px;bottom:78px;margin:auto;width:fit-content;max-width:calc(100% - 32px);background:#17191c;color:#fff;box-shadow:0 0 0 1px #fff3,0 8px 30px #0006;padding:13px 18px;border-radius:3px;font-weight:600}.toast:empty{display:none}.wide .toast{bottom:20px;left:30%}
.lost{display:flex;gap:10px;align-items:center;padding:10px 14px;margin:0 0 8px;background:var(--yel);color:#17191c;font-weight:600}
/* the clock on the wall */
.idle{position:absolute;inset:0;z-index:4;background:#0b0c0e;color:#f3f1ec;display:flex;flex-direction:column;justify-content:space-between;padding:calc(5% + var(--s)*4px) 6% calc(5% + (4 - var(--s))*4px) calc(6% + var(--s)*5px)}.idle .clk{font-size:clamp(110px,27cqw,360px);font-size:clamp(110px,24vmin,360px)}.idle .dt{font-size:30px}.idle.dim>div{opacity:.38}.idle>div{transition:opacity 1s;pointer-events:none}.wake{position:absolute;inset:0}.ib{display:flex;justify-content:space-between;align-items:end;gap:20px;font-size:24px}.lk{position:relative;pointer-events:auto;display:flex;align-items:center;gap:12px;min-height:64px;padding:0 20px;box-shadow:inset 0 0 0 2px currentColor;border-radius:3px;font-weight:600;font-size:20px;flex:none}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;

customElements.define('g3n-panel', G3nPanel);
})();
