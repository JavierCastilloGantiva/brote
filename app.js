'use strict';
/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const plus = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DOW = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
const DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const daysIn = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const shiftM = (ym, n) => { const d = toDate(ym); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
const col = i => `var(--c${i % 5 + 1})`;
const pct = (a, b) => b ? Math.min(100, Math.round(a / b * 100)) : null;
const num = n => String(n).replace('.', ',');
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="#1b1a20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- Datos ---------- */
const KEY = 'brote-v1';
const HEX = /^#[0-9a-f]{6}$/i;
const THEMES = {
  blanco: { n: 'Blanco', bg: '#ffffff', ac: '#d6507a', c: ['#f3a3b5', '#f7bd8e', '#f1d674', '#a3c8f2', '#c9b2e8'] },
  cielo: { n: 'Cielo', bg: '#f3f9ff', ac: '#2f7fc4', c: ['#8cc4f5', '#8fdcd2', '#f6dd84', '#a9b8f5', '#f5b3cb'] },
  rosa: { n: 'Rosa', bg: '#fff5f8', ac: '#c94c84', c: ['#f59cbd', '#f9bfa0', '#f5dc8c', '#a6cdf0', '#d3aee8'] },
  medianoche: { n: 'Medianoche', bg: '#15141a', ac: '#f2628f', c: ['#f07ba3', '#f39c5b', '#f0c746', '#5eaaf0', '#a78fea'] },
  fresco: { n: 'Fresco', bg: '#f3f7f6', ac: '#0e9f7e', c: ['#ff8fab', '#ffab6b', '#f7cf52', '#62b6f2', '#ab94ee'] },
  menta: { n: 'Menta', bg: '#dff3ea', ac: '#13795b', c: ['#3fb58c', '#7cc96b', '#f2c14e', '#45b3c9', '#6d96dd'] },
  lavanda: { n: 'Lavanda', bg: '#efeafb', ac: '#7446c9', c: ['#c08bea', '#f093c0', '#f7bd6d', '#7eaaf2', '#8f82e6'] },
  oceano: { n: 'Océano', bg: '#0c1d2b', ac: '#4cc9f0', c: ['#4cc9f0', '#56dfcf', '#f9d66b', '#6f9bff', '#b79cff'] },
  bosque: { n: 'Bosque', bg: '#14201a', ac: '#8fd694', c: ['#8fd694', '#d9c46c', '#ee9f67', '#6cc3b4', '#b7a6db'] },
  durazno: { n: 'Durazno', bg: '#fdece2', ac: '#d1495b', c: ['#f27a7d', '#f79d65', '#f4c95d', '#6fb7c9', '#b48bd0'] },
};
const IDEAS = [['💧', 'Tomar 2 L de agua', 7], ['😴', 'Dormir 8 horas', 7], ['🏃', 'Moverme 30 minutos', 5], ['📖', 'Leer 20 páginas', 6], ['🧘', 'Meditar 10 minutos', 7], ['🥗', 'Comer verduras', 7], ['🍭', 'Sin azúcar añadida', 6], ['☀️', 'Sol en la mañana', 6], ['📵', 'Sin pantallas antes de dormir', 7], ['🛏️', 'Tender la cama', 7], ['✍️', 'Escribir mi diario', 7], ['❤️', 'Tiempo con mi familia', 4], ['🧹', 'Ordenar 10 minutos', 6], ['💰', 'Anotar mis gastos', 7], ['🌎', 'Practicar un idioma', 5]];

const blank = () => ({ v: 1, name: '', ready: false, theme: 'blanco', light: 'blanco', dark: 'medianoche', seen: 2, custom: null, bar: 'tema', habits: [], days: {}, months: {}, years: {}, money: normMoney() });
const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const cleanList = l => (Array.isArray(l) ? l : []).map(i => ({ i: String(obj(i).i || uid()), x: String(obj(i).x ?? ''), d: obj(i).d ? 1 : 0 }));
// Deja cualquier copia de seguridad en un formato seguro y completo.
function normal(raw) {
  const r = obj(raw), s = blank();
  s.name = String(r.name || '').slice(0, 40); s.ready = !!r.ready;
  const c = obj(r.custom);
  if (HEX.test(c.bg) && HEX.test(c.ac) && Array.isArray(c.c) && c.c.length === 5 && c.c.every(x => HEX.test(x))) s.custom = { n: 'Mi tema', bg: c.bg, ac: c.ac, c: [...c.c] };
  if (Object.hasOwn(THEMES, r.theme) || (r.theme === 'custom' && s.custom)) s.theme = r.theme;
  if (Object.hasOwn(THEMES, r.light)) s.light = r.light;
  if (Object.hasOwn(THEMES, r.dark)) s.dark = r.dark;
  // Quien ya usaba la app conserva su tema y recibe el aviso de novedades.
  if (s.ready && r.seen !== 2) { s.seen = 0; if (!r.theme) s.theme = 'medianoche'; }
  s.money = normMoney(r.money);
  if (['tema', 'acento'].includes(r.bar) || HEX.test(r.bar)) s.bar = r.bar;
  s.habits = (Array.isArray(r.habits) ? r.habits : []).map(h => ({ id: String(h.id || uid()), e: String(h.e || '🌱').slice(0, 8), n: String(h.n || '').slice(0, 60), f: Math.min(7, Math.max(1, parseInt(h.f) || 7)), from: /^\d{4}-\d\d-\d\d$/.test(h.from) ? h.from : today(), to: /^\d{4}-\d\d-\d\d$/.test(h.to) ? h.to : null }));
  for (const [k, d0] of Object.entries(obj(r.days))) {
    if (!/^\d{4}-\d\d-\d\d$/.test(k)) continue;
    const d = obj(d0), o = { t: {} };
    for (const id in obj(d.t)) if (d.t[id]) o.t[id] = 1;
    for (const f of ['m', 'w']) if (Number.isInteger(d[f]) && d[f] >= 0 && d[f] < 7) o[f] = d[f];
    if (typeof d.s === 'number' && d.s >= 0 && d.s <= 24) o.s = d.s;
    if (d.n) o.n = String(d.n);
    s.days[k] = o;
  }
  for (const [k, m0] of Object.entries(obj(r.months))) if (/^\d{4}-\d\d$/.test(k)) { const m = obj(m0); s.months[k] = { w: [0, 1, 2, 3, 4].map(i => cleanList(obj(m.w)[i] || m.w?.[i])), g: cleanList(m.g), r: cleanList(m.r) }; }
  for (const [k, y0] of Object.entries(obj(r.years))) if (/^\d{4}$/.test(k)) { const y = obj(y0); s.years[k] = { g: cleanList(y.g), word: String(y.word || ''), img: /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(y.img) ? y.img : '' }; }
  return s;
}

let S, demo = null, damaged = false;
try { S = normal(JSON.parse(localStorage.getItem(KEY) || '{}')); }
catch (e) { S = blank(); damaged = !!e; }
const D = () => demo || S;                      // datos en pantalla
let cache = new Map();
function save() {
  cache = new Map();
  if (demo) return;
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('No se pudo guardar: el almacenamiento está lleno o bloqueado.'); }
}
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const day = d => D().days[d] || { t: {} };
const editDay = d => D().days[d] ??= { t: {} };
const month = ym => D().months[ym] ??= { w: [[], [], [], [], []], g: [], r: [] };
const year = y => D().years[y] ??= { g: [], word: '', img: '' };

/* ---------- Cálculos ---------- */
// Un hábito cuenta desde su creación, o desde el primer día marcado si es anterior.
const from = h => memo('f' + h.id, () => { let f = h.from; for (const d in D().days) if (d < f && D().days[d].t[h.id]) f = d; return f; });
const active = (h, d) => from(h) <= d && (!h.to || d < h.to);
const did = (h, d) => !!day(d).t[h.id];
const habitsOn = d => D().habits.filter(h => active(h, d));
const dayStat = d => memo('d' + d, () => { const l = habitsOn(d), n = l.filter(h => did(h, d)).length; return { n, of: l.length, p: pct(n, l.length) || 0 }; });

function habitMonth(h, ym) {
  let n = 0, done = 0;
  const t = today();
  for (let i = 1; i <= daysIn(ym); i++) { const d = `${ym}-${pad(i)}`; if (d > t) break; if (active(h, d)) { n++; if (did(h, d)) done++; } }
  const goal = n ? Math.max(1, Math.round(n * h.f / 7)) : 0;
  return { goal, done, p: goal ? Math.round(done / goal * 100) : null };
}
// Racha: respeta los días de descanso según las veces por semana elegidas.
function streaks(h) {
  return memo('s' + h.id, () => {
    const t = today(), rest = 7 - h.f;
    let best = 0, cur = 0, miss = [], i = 0;
    for (let d = from(h); d <= t && (!h.to || d < h.to); d = plus(d, 1), i++) {
      if (did(h, d)) { cur++; best = Math.max(best, cur); continue; }
      if (d === t) break;                       // hoy todavía no termina
      miss = miss.filter(m => i - m < 7); miss.push(i);
      if (miss.length > rest) { cur = 0; miss = []; }
    }
    return { cur, best };
  });
}
const peak = c => { const m = Math.max(...c); return m ? c.indexOf(m) : -1; };
function range(days) {
  const r = { mood: Array(7).fill(0), sky: Array(7).fill(0), full: 0, tracked: 0, sleep: null }; let sl = 0, sn = 0;
  for (const d of days) {
    const o = D().days[d]; if (!o) continue;
    const st = dayStat(d);
    if (st.n || o.m != null || o.w != null || o.s != null || o.n) r.tracked++;
    if (st.of && st.n === st.of) r.full++;
    if (o.m != null) r.mood[o.m]++;
    if (o.w != null) r.sky[o.w]++;
    if (o.s != null) { sl += o.s; sn++; }
  }
  if (sn) r.sleep = Math.round(sl / sn * 10) / 10;
  return r;
}
const daysOf = ym => Array.from({ length: daysIn(ym) }, (_, i) => `${ym}-${pad(i + 1)}`);
const sumL = l => { const f = l.filter(i => i.x.trim()); return [f.filter(i => i.d).length, f.length]; };
const monthStat = ym => memo('m' + ym, () => {
  let goal = 0, done = 0;
  for (const h of D().habits) { const x = habitMonth(h, ym); goal += x.goal; done += x.done; }
  const m = D().months[ym] || { w: [], g: [] }, w = sumL(m.w.flat()), g = sumL(m.g);
  return { ...range(daysOf(ym)), goal, done, p: pct(done, goal), w, g };
});
const status = p => p == null ? 'Por empezar' : p >= 100 ? '¡Completo! 🌳' : p >= 60 ? 'En camino 🌱' : p >= 30 ? 'Creciendo 🌿' : 'A regar 💧';
const sleepK = s => s == null ? 'var(--head)' : s >= 7 ? col(3) : s >= 6 ? col(2) : col(0);
const sleepT = s => s == null ? 'Sin registrar' : s >= 7 ? 'Muy bien para tu energía' : s >= 6 ? 'Un poco corto' : 'Muy poco. ¡Descansa!';

/* ---------- Color ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
const inkOn = h => lum(h) > .3 ? '#1b1a20' : '#ffffff';
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const readable = (c, bg) => { const to = lum(bg) > .3 ? '#000000' : '#ffffff'; let k = 0, r = c; while (contrast(r, bg) < 4.5 && k < 1) r = mix(c, to, k += .08); return r; };
const theme = () => S.theme === 'custom' && S.custom ? S.custom : THEMES[S.theme];
const barColor = () => S.bar === 'tema' ? theme().bg : S.bar === 'acento' ? theme().ac : S.bar;
function paint() {
  const t = theme(), light = lum(t.bg) > .3, ink = light ? '#22222b' : '#f4f3f7', st = document.documentElement.style;
  const panel = light ? mix(t.bg, '#ffffff', .75) : mix(t.bg, '#ffffff', .025);
  const v = { bg: t.bg, panel, head: light ? mix(t.bg, ink, .06) : mix(t.bg, '#ffffff', .08), line: mix(t.bg, ink, light ? .16 : .15), ink, mute: readable(mix(ink, t.bg, .42), light ? mix(t.bg, ink, .06) : mix(t.bg, '#ffffff', .08)), ac: t.ac, 'on-ac': inkOn(t.ac), 't-ac': readable(t.ac, panel), track: light ? panel : '#ffffff', txt: light ? '58%' : '0%' };
  t.c.forEach((c, i) => v['c' + (i + 1)] = c);
  for (const k in v) st.setProperty('--' + k, v[k]);
  st.colorScheme = light ? 'light' : 'dark';
  $('meta[name=theme-color]').content = barColor();
  st.setProperty('--barc', barColor()); st.setProperty('--bart', inkOn(barColor()));
}

/* ---------- Estado de la vista ---------- */
const VIEWS = { hoy: 'Hoy', mes: 'Mes', anio: 'Año', dinero: 'Dinero', ajustes: 'Ajustes' };
let view = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'hoy';
let sel = today(), ym = sel.slice(0, 7), yr = sel.slice(0, 4), known = sel, installEvt = null, center = true;

/* ---------- Piezas ---------- */
const hello = t => (D().name ? `¡Hola, ${esc(D().name)}! ` : '') + t;
const panel = (t, body, k = '', cls = '') => `<section class="p ${k ? 'k' : ''} ${cls}" ${k ? `style="--k:${k}"` : ''}><h2>${t}</h2>${body}</section>`;
const arr = (a, dir, lab, off) => `<button class="arr" data-a="${a}" data-v="${dir}" aria-label="${lab}" ${off ? 'disabled' : ''}>${dir < 0 ? '‹' : '›'}</button>`;
const getList = p => { const [a, k, f, i] = p.split(':'); return a === 'c' ? M().todo[k] ??= [] : a === 'y' ? year(k).g : f === 'w' ? month(k).w[i] : month(k)[f]; };
function list(path, k, hint, leaf) {
  const items = getList(path);
  return `<div style="--k:${k}">${items.map(i => `<div class="li ${i.d ? 'done' : ''}">${leaf ? '<span class="leaf">🌱</span>' : `<button role="checkbox" aria-checked="${!!i.d}" aria-label="${esc(i.x)}" data-a="li" data-p="${path}" data-i="${esc(i.i)}"><span class="ck">${TICK}</span></button>`}<input value="${esc(i.x)}" data-f="li" data-p="${path}" data-i="${esc(i.i)}" aria-label="Editar" maxlength="120"><button class="x" data-a="lidel" data-p="${path}" data-i="${esc(i.i)}" aria-label="Quitar ${esc(i.x)}">×</button></div>`).join('')}
  <form class="li add" data-s="liadd" data-p="${path}"><button aria-label="Agregar">+</button><input name="x" placeholder="${hint}" aria-label="${hint}" maxlength="120" autocomplete="off" enterkeyhint="done"></form></div>`;
}
const bar = (p, k) => `<div class="bar" style="--k:${k}"><i style="width:${Math.min(100, p || 0)}%"></i></div>`;
const kpi = (t, p, a, of, k) => `<section class="p"><h2>${t}</h2><div class="kpi" style="--k:${k}">${donut(p, k)}<div class="num"><b class="v">${a}</b><span class="mute">${of}</span></div><span class="tag" style="grid-column:1/-1;margin:0">${status(p)}</span></div></section>`;
const facts = l => `<div class="facts num">${l.map(([a, b]) => `<div><span class="mute">${a}</span><b>${b}</b></div>`).join('')}</div>`;
const moodKpi = (t, r) => { const i = peak(r.mood); return `<section class="p"><h2>${t}</h2><div class="kpi" style="min-height:112px">${i < 0 ? none.replace('class="ic"', 'class="ic" style="width:62px;height:62px"') : face(i)}<div><b class="v">${i < 0 ? 'Sin datos' : MOODS[i].n}</b><span class="mute">${i < 0 ? 'Elige tu ánimo en Hoy' : plural(r.mood[i], 'día', 'días')}</span></div></div></section>`; };

/* ---------- Hoy ---------- */
function vHoy() {
  const d = toDate(sel), t = today(), w = Math.min(4, Math.floor((d.getDate() - 1) / 7)), k = col(w), st = dayStat(sel), o = day(sel), hs = habitsOn(sel), m = sel.slice(0, 7);
  const mon = plus(sel, -((d.getDay() + 6) % 7));
  const msg = !st.of ? 'Crea un hábito para empezar.' : st.p === 100 ? '¡Día completo! Tu bosque creció.' : st.n ? `Te ${st.of - st.n === 1 ? 'falta 1 hábito' : `faltan ${st.of - st.n} hábitos`}.` : 'Un pequeño paso para empezar.';
  return `<header class="p top">${arr('day', -1, 'Día anterior')}<div><h1>${DIA[d.getDay()]} ${d.getDate()}</h1><p>${sel === t ? hello('Pequeños pasos, cada día.') : `${MES[d.getMonth()]} ${d.getFullYear()}`}</p></div>${arr('day', 1, 'Día siguiente', sel >= t)}</header>
  <div class="p strip">${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = plus(mon, i), n = toDate(x); return `<button data-a="pickday" data-v="${x}" aria-pressed="${x === sel}" class="${x === t ? 'now' : ''}" style="--k:${k}" ${x > t ? 'disabled' : ''} aria-label="${DIA[n.getDay()]} ${n.getDate()}">${DOW[n.getDay()]}<b>${n.getDate()}</b>${plant(level(dayStat(x).p))}</button>`; }).join('')}</div>
  <div class="grid side"><div class="grid">
    ${panel('Brote del día', `<div class="bloom"><div>${plant(level(st.p))}<b>${LEVELS[level(st.p)]}</b></div><div style="display:grid;justify-items:center;gap:8px;text-align:center">${donut(st.of ? st.p : null, k, 'l')}<small>${msg}</small></div></div>`)}
  </div><div class="grid">
    ${panel('Hábitos diarios', `${hs.map(h => { const s = streaks(h).cur; return `<button class="hab" style="--k:${k}" role="checkbox" aria-checked="${did(h, sel)}" data-a="tick" data-h="${esc(h.id)}" data-d="${sel}"><span class="e">${esc(h.e)}</span><span class="n">${esc(h.n)}</span>${s > 1 ? `<span class="fire num">${s} 🔥</span>` : ''}<span class="ck">${TICK}</span></button>`; }).join('')}<button class="hab mute" data-a="newhabit"><span class="e">+</span><span class="n">Nuevo hábito</span></button>`, k)}
  </div></div>
  <div class="grid g3">
    ${panel('Ánimo', `<div class="b pick">${MOODS.map((x, i) => `<button data-a="set" data-f="m" data-v="${i}" aria-pressed="${o.m === i}">${face(i)}${x.n}</button>`).join('')}</div>`)}
    ${panel('Clima', `<div class="b pick">${WEATHER.map((x, i) => `<button data-a="set" data-f="w" data-v="${i}" aria-pressed="${o.w === i}">${sky(i)}${x.n}</button>`).join('')}</div>`)}
    ${panel('Sueño', `<div class="b"><div class="sleep" style="--k:${sleepK(o.s)}"><button class="step" data-a="sleep" data-v="-0.5" aria-label="Media hora menos">−</button><div class="num"><b>${o.s == null ? '– h' : num(o.s) + ' h'}</b><span>${sleepT(o.s)}</span></div><button class="step" data-a="sleep" data-v="0.5" aria-label="Media hora más">+</button></div></div>`)}
  </div>
  <div class="grid g3">
    ${hoyDinero()}
    ${panel(`Tareas de la semana ${w + 1}`, list(`m:${m}:w:${w}`, k, 'Agregar tarea semanal'), k)}
    ${panel('Nota del día', `<div class="b"><textarea data-f="note" maxlength="2000" placeholder="¿Qué quieres recordar de hoy?" aria-label="Nota del día">${esc(o.n || '')}</textarea></div>`)}
  </div>`;
}

/* ---------- Mes ---------- */
function vMes() {
  const [y, mm] = ym.split('-'), days = daysOf(ym), N = days.length, t = today(), r = monthStat(ym), wks = Math.ceil(N / 7), last = days[N - 1];
  const hs = D().habits.filter(h => from(h) <= last && (!h.to || h.to > days[0]));
  const K = i => `style="--k:${col(Math.floor(i / 7))}"`, fut = d => d > t ? ' fut' : '';
  const each = (f, c = 'c') => days.map((d, i) => `<td class="${c}${fut(d)}" ${K(i)}>${f(d, i)}</td>`).join('');
  const wspan = f => Array.from({ length: wks }, (_, w) => `<td colspan="${Math.min(7, N - w * 7)}" class="${f === wname ? 'wh' : ''}" style="--k:${col(w)}">${f(w)}</td>`).join('');
  const wname = w => N - w * 7 < 3 ? `S${w + 1}` : `Semana ${w + 1}`;
  const wp = w => { let a = 0, b = 0; days.slice(w * 7, w * 7 + 7).filter(d => d <= t).forEach(d => { const s = dayStat(d); a += s.n; b += s.of; }); return pct(a, b); };
  const best = Array.from({ length: wks }, (_, w) => wp(w)), bi = best.indexOf(Math.max(...best.map(x => x || 0)));
  const max = Math.max(1, ...days.map(d => dayStat(d).of));
  const label = (s, c = '') => `<th scope="row" class="nm ${c}">${s}</th>`;
  const pr = hs.map(h => ({ h, ...habitMonth(h, ym), s: streaks(h) }));
  const over = (title, c, items, draw) => { const tot = c.reduce((a, b) => a + b, 0); return panel(title, `<div class="over">${pie(c, items, draw)}<ul class="num">${items.map((x, i) => `<li>${draw(i)}<span>${x.n}</span><span class="mute">${plural(c[i], 'día', 'días')}</span><b>${tot ? Math.round(c[i] / tot * 100) : 0}%</b></li>`).join('')}</ul></div>`, col(0)); };
  return `<header class="p top">${arr('month', -1, 'Mes anterior')}<div><span class="big">${mm}</span><h1>${MES[mm - 1]} ${y}</h1><p>${hello('Pequeños pasos, cada día.')}</p></div>${arr('month', 1, 'Mes siguiente')}</header>
  <div class="kpis">
    ${kpi('Diarios', r.p, r.done, `de ${r.goal} marcas`, col(0))}
    ${kpi('Semanales', pct(...r.w), r.w[0], `de ${r.w[1]} tareas`, col(3))}
    ${kpi('Mensuales', pct(...r.g), r.g[0], `de ${r.g[1]} metas`, col(1))}
    ${moodKpi('Ánimo del mes', r)}
    <section class="p" ><h2>Este mes</h2>${facts([['🔥 Racha', Math.max(0, ...hs.map(h => streaks(h).cur))], ['⭐ Días 100%', r.full], ['🌙 Sueño', r.sleep == null ? '–' : num(r.sleep) + ' h']])}</section>
  </div>
  <section class="p"><div class="scr" id="mscr" tabindex="0" aria-label="Tabla del mes"><table class="m num">
    <tr class="bars">${label('Hábitos por día')}${days.map((d, i) => `<td ${K(i)}><i style="height:${dayStat(d).n / max * 116}px"></i></td>`).join('')}</tr>
    <tr>${label('Hechos')}${each(d => d > t ? '' : dayStat(d).n)}</tr>
    <tr>${label('Porcentaje')}${each(d => d > t || !dayStat(d).of ? '' : `<span class="pc">${dayStat(d).p === 100 ? '✓' : dayStat(d).p}</span>`)}</tr>
    <tr class="plants">${label('Mi jardín')}${days.map(d => `<td class="${fut(d)}">${plant(level(dayStat(d).p))}</td>`).join('')}</tr>
    <tr class="gap"><td colspan="${N + 1}"></td></tr>
    <tr>${label('HÁBITOS', 't')}${wspan(wname)}</tr>
    <tr>${label('')}${each(d => `<span class="mute">${DOW[toDate(d).getDay()]}</span>`)}</tr>
    <tr>${label('Ver el día')}${days.map((d, i) => `<td class="c${fut(d)}" ${K(i)}><button class="day ${d === t ? 'now' : ''}" data-a="goday" data-v="${d}" ${d > t ? 'disabled' : ''} aria-label="Abrir día ${i + 1}">${i + 1}</button></td>`).join('')}</tr>
    ${hs.map(h => `<tr class="hr">${label(`${esc(h.e)} ${esc(h.n)}`)}${each((d, i) => `<button role="checkbox" aria-checked="${did(h, d)}" aria-label="${esc(h.n)}, día ${i + 1}" data-a="tick" data-h="${esc(h.id)}" data-d="${d}" ${d > t ? 'disabled' : ''}><span class="ck">${TICK}</span></button>`)}</tr>`).join('')}
    <tr>${label('<span class="mute">Avance semanal</span>')}${wspan(w => `<div class="wk"><span>${best[w] == null ? '–' : best[w] + '%'}</span>${bar(best[w], col(w))}</div>`)}</tr>
    <tr class="gap"><td colspan="${N + 1}"></td></tr>
    <tr>${label('REGISTRO', 't')}${days.map((d, i) => `<td class="wh" style="--k:${col(Math.floor(i / 7))};letter-spacing:0">${i + 1}</td>`).join('')}</tr>
    ${[['Ánimo', 'm', face, MOODS], ['Clima', 'w', sky, WEATHER]].map(([n, f, dr, L]) => `<tr class="hr">${label(n)}${days.map((d, i) => { const v = day(d)[f]; return `<td class="${fut(d)}"><button data-a="goday" data-v="${d}" ${d > t ? 'disabled' : ''} aria-label="${n} día ${i + 1}: ${v == null ? 'sin registrar' : L[v].n}">${v == null ? none : dr(v)}</button></td>`; }).join('')}</tr>`).join('')}
    <tr>${label('Sueño (horas)')}${days.map(d => `<td class="${fut(d)}">${day(d).s == null ? '·' : num(day(d).s)}</td>`).join('')}</tr>
    <tr>${label('')}${days.map(d => `<td><div class="sq" style="background:${day(d).s == null ? 'var(--head)' : `color-mix(in srgb,${sleepK(day(d).s)} 55%,var(--panel))`}"></div></td>`).join('')}</tr>
  </table></div></section>
  <div class="grid g3">
    ${panel('Progreso', `<div class="prog hd"><span>Hábito</span><span>Meta</span><span>Hice</span><span>%</span><span>Racha</span></div>${pr.map(x => `<div class="prog num" style="--k:${col(0)}"><span>${esc(x.h.e)} ${esc(x.h.n)}</span><span>${x.goal || '–'}</span><span>${x.done}</span><b>${x.p == null ? '–' : x.p + '%'}</b><span>${x.s.cur} 🔥</span>${bar(x.p, col(0))}</div>`).join('') || '<p class="b mute">Aún no hay hábitos en este mes.</p>'}${best[bi] ? `<p class="b" style="text-align:center;color:var(--t-ac);font-weight:600">🏆 Mejor semana: ${bi + 1} · ${best[bi]}%</p>` : ''}`)}
    ${over('Resumen de ánimo', r.mood, MOODS, face)}
    ${over('Resumen de clima', r.sky, WEATHER, sky)}
  </div>
  <h2 class="h p">Hábitos semanales</h2>
  <div class="grid weeks">${Array.from({ length: wks }, (_, w) => { const p = pct(...sumL(month(ym).w[w])); return panel(`Semana ${w + 1}`, list(`m:${ym}:w:${w}`, col(w), 'Agregar tarea') + `<div class="wk"><span>${p == null ? '–' : p + '%'}</span>${bar(p, col(w))}</div>`, col(w)); }).join('')}</div>
  <div class="grid g3">
    ${panel('Metas del mes', list(`m:${ym}:g`, col(1), 'Agregar meta'), col(1))}
    ${panel('Reflexiones', list(`m:${ym}:r`, col(0), '¿Qué aprendiste este mes?', true), col(0))}
    ${panel('Guía de sueño', `<div class="guide">${[['7 h o más', 7], ['6 h', 6], ['Menos de 6 h', 5]].map(([a, s]) => `<b style="--k:${sleepK(s)}">${a}</b><span class="mute">${sleepT(s)}</span>`).join('')}</div>`)}
  </div>`;
}

/* ---------- Año ---------- */
function vAnio() {
  const ms = MES.map((_, i) => `${yr}-${pad(i + 1)}`), st = ms.map(monthStat), sum = f => st.reduce((a, s) => a + f(s), 0), r = range(ms.flatMap(daysOf)), Y = year(yr);
  const gd = sum(s => s.done), gg = sum(s => s.goal), w = [sum(s => s.w[0]), sum(s => s.w[1])], g = [sum(s => s.g[0]), sum(s => s.g[1])], bestS = Math.max(0, ...D().habits.map(h => streaks(h).best));
  const bm = st.map(s => s.p || 0), bi = bm.indexOf(Math.max(...bm)), yp = pct(...sumL(Y.g)), si = peak(r.sky), sleep = r.sleep == null ? '–' : num(r.sleep) + ' h';
  return `<header class="p top">${arr('year', -1, 'Año anterior')}<div><h1>Resumen ${yr}</h1><p>${hello('Cada marca cuenta.')}</p></div>${arr('year', 1, 'Año siguiente')}</header>
  <div class="kpis">
    ${kpi('Diarios', pct(gd, gg), gd, `de ${gg} marcas`, col(0))}
    ${kpi('Semanales', pct(...w), w[0], `de ${w[1]} tareas`, col(3))}
    ${kpi('Mensuales', pct(...g), g[0], `de ${g[1]} metas`, col(1))}
    ${moodKpi('Ánimo del año', r)}
    <section class="p"><h2>Este año</h2>${facts([['🔥 Mejor racha', bestS], ['⭐ Días 100%', r.full], ['🌙 Sueño', sleep]])}</section>
  </div>
  ${panel('El año de un vistazo', `<div class="glance num">${st.map((s, i) => `<button data-a="gomonth" data-v="${ms[i]}" style="--k:${col(i)}" aria-label="${MES[i]}: ${s.p == null ? 'sin datos' : s.p + '%'}"><b>${s.p == null ? '–' : s.p + '<em style="font-style:normal">%</em>'}</b><span class="col"><i style="height:${s.p || 0}%"></i></span><span class="mute">${MES[i].slice(0, 3)}</span>${plant(level(s.p || 0))}</button>`).join('')}</div>`)}
  <div class="grid side"><div class="grid">
    ${panel('Metas del año', `<div class="wk num"><b>${yp == null ? '–' : yp + '%'}</b>${bar(yp, col(2))}</div>${list(`y:${yr}`, col(2), 'Agregar meta del año')}`)}
    ${panel('El año en números', facts([['Hábitos marcados', gd], ['Días 100%', r.full], ['Mejor mes', bm[bi] ? MES[bi] : '–'], ['Mejor racha', plural(bestS, 'día', 'días')], ['Sueño promedio', sleep], ['Clima más común', si < 0 ? '–' : WEATHER[si].n], ['Días registrados', r.tracked]]))}
    ${panel('Mi palabra y visión', `<div class="b"><input class="word" data-f="word" value="${esc(Y.word)}" placeholder="Mi palabra" aria-label="Mi palabra del año" maxlength="30"><p class="mute" style="text-align:center;font-size:13px">mi palabra para el año</p><button class="vision" data-a="img">${Y.img ? `<img src="${esc(Y.img)}" alt="Imagen de visión">` : 'Toca para agregar tu imagen de visión'}</button>${Y.img ? '<button class="btn" style="margin-top:8px" data-a="imgdel">Quitar imagen</button>' : ''}</div>`)}
  </div>
  <div class="months">${st.map((s, i) => { const m = peak(s.mood), k = col(i), c = x => x || '–'; return `<button class="p k mc num" style="--k:${k}" data-a="gomonth" data-v="${ms[i]}"><span class="h" style="display:block">${MES[i]}</span><table><tr><th></th><th>D</th><th>S</th><th>M</th></tr><tr><td>Total</td><td>${c(s.goal)}</td><td>${c(s.w[1])}</td><td>${c(s.g[1])}</td></tr><tr><td>Hecho</td><td>${c(s.done)}</td><td>${c(s.w[0])}</td><td>${c(s.g[0])}</td></tr><tr><td>Falta</td><td>${c(Math.max(0, s.goal - s.done))}</td><td>${c(s.w[1] - s.w[0])}</td><td>${c(s.g[1] - s.g[0])}</td></tr></table>${donut(s.p, k)}<span class="f">${m < 0 ? 'Sin registro' : `${face(m)}<span><b>${MOODS[m].n}</b>${plural(s.mood[m], 'día', 'días')}${s.sleep == null ? '' : `<br>sueño ${num(s.sleep)} h`}</span>`}</span></button>`; }).join('')}</div></div>`;
}

/* ---------- Ajustes ---------- */
const isLight = t => lum(t.bg) > .3;
const themeBtns = light => Object.entries({ ...THEMES, ...(S.custom ? { custom: S.custom } : {}) }).filter(([, t]) => isLight(t) === light).map(([id, t]) => `<button data-a="theme" data-v="${id}" aria-pressed="${S.theme === id}" style="background:${t.bg};color:${inkOn(t.bg)}">${t.n}<span class="sw">${t.c.map(c => `<i style="background:${c}"></i>`).join('')}</span></button>`).join('');
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function vAjustes() {
  const t = theme(), on = S.habits.filter(h => !h.to), off = S.habits.filter(h => h.to), ios = /iPhone|iPad/.test(navigator.userAgent);
  const cin = (k, l, v) => `<label>${l}<input type="color" data-f="color" data-k="${k}" value="${v}"></label>`;
  return `<header class="p top"><span></span><div><h1>Ajustes</h1><p>Hazla tuya.</p></div><span></span></header>
  ${standalone() ? '' : panel('Instalar en el celular', `<div class="b stack">${installEvt ? '<button class="btn pri" data-a="install">Instalar Brote</button>' : `<p>${ios ? 'En Safari toca <b>Compartir</b> y luego <b>Agregar a inicio</b>.' : 'En Chrome abre el menú <b>⋮</b> y toca <b>Agregar a la pantalla principal</b> o <b>Instalar aplicación</b>.'}</p>`}</div>`)}
  <div class="grid g2"><div class="grid">
    ${panel('Tema', `<div class="b stack"><div class="seg mode">${[['light', '☀️ Claro'], ['dark', '🌙 Oscuro']].map(([v, l]) => `<button data-a="mode" data-v="${v}" aria-pressed="${isLight(t) === (v === 'light')}">${l}</button>`).join('')}</div><b>Claros</b><div class="themes">${themeBtns(true)}</div><b>Oscuros</b><div class="themes">${themeBtns(false)}</div></div>`)}
    ${panel('Mis colores', `<div class="b stack"><p class="mute">Cambia cualquier color y se guarda como «Mi tema».</p><div class="cols">${cin('bg', 'Fondo', t.bg)}${cin('ac', 'Acento', t.ac)}${t.c.map((c, i) => cin(i, 'Semana ' + (i + 1), c)).join('')}</div></div>`)}
    ${panel('Color de Chrome', `<div class="b stack"><div class="chrome"><div>⌂<span>brote</span>⋮</div></div>
      <div class="seg">${[['tema', 'Igual al fondo'], ['acento', 'Acento']].map(([v, l]) => `<button data-a="bar" data-v="${v}" aria-pressed="${S.bar === v}">${l}</button>`).join('')}</div>
      <label class="fld">Otro color<input type="color" data-f="bar" value="${barColor()}"></label>
      <p class="mute">En el celular cambia la barra de Chrome mientras usas Brote. Con el modo oscuro del sistema, Chrome puede ignorarlo.</p>
      <button class="btn" data-a="ctheme">Descargar tema para Chrome de computador</button>
      <p class="mute">Pinta todo tu Chrome con estos colores: descomprime el archivo, abre <b>chrome://extensions</b>, activa <b>Modo de desarrollador</b> y elige <b>Cargar descomprimida</b>.</p></div>`)}
  </div><div class="grid">
    ${panel('Mis hábitos', `<div class="b">${on.map((h, i) => `<div class="mg"><button class="ed" data-a="edit" data-h="${esc(h.id)}"><span style="font-size:20px">${esc(h.e)}</span><span>${esc(h.n)}<small>${h.f === 7 ? 'Todos los días' : plural(h.f, 'vez', 'veces') + ' por semana'}</small></span></button><button class="mv" data-a="move" data-v="-1" data-h="${esc(h.id)}" aria-label="Subir" ${i ? '' : 'disabled style="opacity:.2"'}>↑</button><button class="mv" data-a="move" data-v="1" data-h="${esc(h.id)}" aria-label="Bajar" ${i < on.length - 1 ? '' : 'disabled style="opacity:.2"'}>↓</button></div>`).join('')}
      <button class="btn pri" style="margin-top:12px" data-a="newhabit">Nuevo hábito</button>
      ${off.length ? `<h3 style="font-size:14px;margin-top:18px">Pausados</h3>${off.map(h => `<div class="mg"><span class="ed">${esc(h.e)} ${esc(h.n)}</span><button class="btn" data-a="resume" data-h="${esc(h.id)}">Reactivar</button></div>`).join('')}` : ''}</div>`)}
    ${panel('Mi nombre', `<div class="b fld"><input data-f="name" value="${esc(S.name)}" maxlength="40" placeholder="¿Cómo te llamas?" aria-label="Mi nombre"></div>`)}
    ${panel('Mis datos', `<div class="b stack"><p class="mute">Todo se guarda solo en este dispositivo. Si borras los datos del navegador se pierde, así que descarga una copia de vez en cuando.</p><div class="row"><button class="btn" data-a="export">Descargar copia</button><button class="btn" data-a="import">Restaurar copia</button><button class="btn" data-a="demo">Ver un ejemplo lleno</button><button class="btn bad" data-a="wipe">Borrar todo</button></div></div>`)}
  </div></div>`;
}

/* ---------- Bienvenida ---------- */
let picks = new Set([0, 1, 2, 3, 6, 11]), hname = '';
const vHello = () => `<div class="hello">${plant(2)}<h1>Tu año empieza con un brote</h1>
  <label class="fld">¿Cómo te llamas?<input id="hname" value="${esc(hname)}" maxlength="40" autocomplete="given-name"></label>
  <div class="stack"><b>Elige tus primeros hábitos</b><div class="chips">${IDEAS.map(([e, n], i) => `<button data-a="idea" data-v="${i}" aria-pressed="${picks.has(i)}">${e} ${n}</button>`).join('')}</div><p class="mute">Luego puedes cambiarlos o crear los tuyos.</p></div>
  <div class="stack"><b>Elige un tema</b><div class="themes">${themeBtns(true)}${themeBtns(false)}</div></div>
  <button class="btn pri" data-a="start">Empezar</button><div class="row" style="justify-content:center"><button class="btn" data-a="demo">Ver un ejemplo lleno</button><button class="btn" data-a="import">Restaurar copia</button></div></div>`;

/* ---------- Dibujar ---------- */
function render() {
  const intro = !D().ready, old = $('#mscr'), x = old?.scrollLeft, a = document.activeElement;
  const keep = a && a !== document.body && $('#view').contains(a) ? ['a', 'v', 'h', 'd', 'f', 'p', 'i', 'k', 'c', 't'].filter(k => a.dataset[k] != null).map(k => `[data-${k}="${CSS.escape(a.dataset[k])}"]`).join('') : '';
  const side = {}; for (const id of ['sscr']) { const e = document.getElementById(id); if (e) side[id] = e.scrollLeft; }
  $('#nav').hidden = intro;
  $('#nav').innerHTML = Object.entries(VIEWS).map(([k, n]) => `<button data-a="view" data-v="${k}" ${k === view ? 'aria-current="page"' : ''}>${ICON[k]}${n}</button>`).join('');
  $('#view').innerHTML = (demo ? '<div class="banner"><span>Estás viendo datos de ejemplo.</span><button class="btn" data-a="undemo">Salir</button></div>' : '') + (intro ? vHello() : { hoy: vHoy, mes: vMes, anio: vAnio, dinero: vDinero, ajustes: vAjustes }[view]());
  const s = $('#mscr');
  if (s) {
    if (old && !center) s.scrollLeft = x;
    else if (ym === today().slice(0, 7)) { const n = $('.day.now', s), f = $('.nm', s); if (n) s.scrollLeft += n.getBoundingClientRect().left - s.getBoundingClientRect().left - f.offsetWidth - (s.clientWidth - f.offsetWidth) / 2; }
    center = false;
  }
  for (const id in side) { const e = document.getElementById(id); if (e) e.scrollLeft = side[id]; }
  const tab = $('#mtabs [aria-selected=true]'); if (tab) { const p = tab.parentElement; p.scrollLeft = tab.offsetLeft - (p.clientWidth - tab.offsetWidth) / 2; }
  if (mq && view === 'dinero') filterTx();
  if (keep) $(keep, $('#view'))?.focus({ preventScroll: true });
}
function go(v) { view = v; center = true; history.replaceState(null, '', '#' + v); render(); scrollTo(0, 0); }

let tt;
function toast(msg, undo, label = 'Deshacer', ms = 6000) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button>${esc(label)}</button>` : ''}`; el.classList.add('on');
  if (undo) $('button', el).onclick = () => { el.classList.remove('on'); undo(); };
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), ms);
}
// Ejecuta un cambio que se puede deshacer.
function undoable(msg, f) {
  const inDemo = !!demo, snap = JSON.stringify(D());
  f(); save(); paint(); render();
  toast(msg, () => { if (inDemo !== !!demo) return; if (demo) demo = JSON.parse(snap); else S = JSON.parse(snap); save(); paint(); render(); });
}

/* ---------- Editor de hábito ---------- */
const EMO = ['🌱', '💧', '🏃', '📖', '🧘', '🥗', '😴', '✍️', '💪', '🎸', '🎨', '💊', '🦷', '🐶', '🙏', '☕', '🚭', '💻'];
function editor(id) {
  const h = D().habits.find(x => x.id === id), dl = $('#dlg'); let f = h?.f || 7;
  dl.innerHTML = `<form class="stack" method="dialog"><h2>${h ? 'Editar hábito' : 'Nuevo hábito'}</h2>
    <label class="fld">Nombre<input name="n" required maxlength="60" value="${esc(h?.n || '')}" placeholder="Por ejemplo: caminar 20 minutos" autocomplete="off"></label>
    <label class="fld">Emoji<input name="e" maxlength="8" value="${esc(h?.e || '🌱')}"></label>
    <div class="seg">${EMO.map(e => `<button type="button" data-e="${e}" aria-label="Usar ${e}">${e}</button>`).join('')}</div>
    <div class="fld"><span>¿Cuántas veces por semana?</span><div class="seg" id="fq">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === f}">${n}</button>`).join('')}</div><span class="mute">Los días de descanso no rompen tu racha.</span></div>
    <div class="row"><button class="btn pri" value="ok">Guardar</button><button class="btn" type="button" data-x="close">Cancelar</button>${h ? '<button class="btn" type="button" data-x="pause">Pausar</button><button class="btn bad" type="button" data-x="del">Eliminar</button>' : ''}</div></form>`;
  const fm = $('form', dl);
  dl.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.e) fm.e.value = b.dataset.e;
    if (b.dataset.n) { f = +b.dataset.n; for (const x of $('#fq').children) x.setAttribute('aria-pressed', x === b); }
    if (b.dataset.x) dl.close();
    if (b.dataset.x === 'pause') undoable('Hábito pausado. Su historial se conserva.', () => { D().habits.find(x => x.id === id).to = today(); });
    if (b.dataset.x === 'del') undoable('Hábito e historial eliminados.', () => { D().habits = D().habits.filter(x => x.id !== id); for (const d in D().days) delete D().days[d].t[id]; });
  };
  fm.onsubmit = e => {
    e.preventDefault();
    const n = fm.n.value.trim(); if (!n) return fm.n.focus();
    const v = { n, e: fm.e.value.trim() || '🌱', f };
    if (h) Object.assign(h, v); else D().habits.push({ id: uid(), ...v, from: view === 'hoy' ? sel : today(), to: null });
    dl.close(); save(); render();
  };
  dl.showModal();
}

/* ---------- Archivos ---------- */
function download(name, data, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// ZIP sencillo (sin compresión) para el tema de Chrome.
function zip(name, text) {
  const enc = new TextEncoder(), n = enc.encode(name), b = enc.encode(text);
  let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1; } c = ~c >>> 0;
  const rec = a => { const out = new Uint8Array(a.reduce((s, [z]) => s + z, 0)), v = new DataView(out.buffer); let o = 0; for (const [z, x] of a) { z === 2 ? v.setUint16(o, x, true) : v.setUint32(o, x, true); o += z; } return out; };
  const mid = [[2, 20], [2, 2048], [2, 0], [2, 0], [2, 33], [4, c], [4, b.length], [4, b.length], [2, n.length], [2, 0]];
  const loc = rec([[4, 0x04034b50], ...mid]), cen = rec([[4, 0x02014b50], [2, 20], ...mid, [2, 0], [2, 0], [2, 0], [4, 0], [4, 0]]);
  const off = loc.length + n.length + b.length;
  const end = rec([[4, 0x06054b50], [2, 0], [2, 0], [2, 1], [2, 1], [4, cen.length + n.length], [4, off], [2, 0]]);
  return new Blob([loc, n, b, cen, n, end], { type: 'application/zip' });
}
function chromeTheme() {
  const t = theme(), light = lum(t.bg) > .3, bar = light ? mix(t.bg, '#ffffff', .6) : mix(t.bg, '#ffffff', .09), ink = inkOn(bar), frame = S.bar === 'tema' ? t.bg : barColor(), fi = inkOn(frame);
  const omni = light ? mix(t.bg, '#22222b', .06) : t.bg;
  const colors = { frame, frame_inactive: mix(frame, bar, .4), toolbar: bar, tab_text: ink, tab_background_text: fi, tab_background_text_inactive: fi, bookmark_text: ink, toolbar_text: ink, toolbar_button_icon: readable(t.ac, bar), omnibox_background: omni, omnibox_text: inkOn(omni), ntp_background: t.bg, ntp_text: inkOn(t.bg), ntp_link: readable(t.ac, t.bg), button_background: frame };
  return JSON.stringify({ manifest_version: 3, name: `Brote: ${t.n}`, version: '1.0', description: 'Tema de Chrome con los colores de Brote.', theme: { colors: Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, rgb(v)])) } }, null, 2);
}

/* ---------- Ejemplo ---------- */
function makeDemo() {
  let z = 7; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, d = blank(), t = today();
  Object.assign(d, { name: S.name, ready: true });
  const start = plus(t, -400);
  d.habits = [1, 0, 7, 6, 3, 2, 8, 4, 5, 10, 11, 13].map((i, n) => ({ id: 'h' + n, e: IDEAS[i][0], n: IDEAS[i][1], f: IDEAS[i][2], from: start, to: null }));
  for (let x = start; x <= t; x = plus(x, 1)) {
    const q = .52 + .28 * Math.sin(toDate(x).getMonth() * 1.7) + rnd() * .35, o = { t: {} };
    for (const h of d.habits) if (rnd() < q * (h.f / 7 * .3 + .75)) o.t[h.id] = 1;
    o.m = q > .85 ? [0, 0, 1, 2][rnd() * 4 | 0] : q > .6 ? [0, 2, 3, 2][rnd() * 4 | 0] : [3, 4, 5, 6][rnd() * 4 | 0];
    o.w = [0, 0, 1, 1, 2, 3, 4, 5][rnd() * 8 | 0]; o.s = Math.round((5.5 + rnd() * 3.2) * 2) / 2;
    d.days[x] = o;
  }
  const L = a => a.map((x, i) => ({ i: 'd' + i, x, d: i % 3 ? 1 : 0 }));
  for (const m of [t.slice(0, 7), shiftM(t.slice(0, 7), -1)]) d.months[m] = { w: [L(['📞 Llamar a la abuela', '🥘 Preparar comidas', '🛒 Mercado grande']), L(['🧺 Lavar la ropa', '🚲 Salir en bici', '🍳 Receta nueva']), L(['💰 Revisar gastos', '🎬 Noche de película', '☕ Café con alguien']), L(['🎨 Dibujar', '🪴 Regar las plantas', '🛏️ Cambiar sábanas']), L(['🎯 Metas del próximo mes', '📸 Guardar fotos'])], g: L(['🦷 Ir al odontólogo', '🎁 Comprar un regalo', '📚 Terminar un libro']), r: L(['Mañanas con sol, días más tranquilos.', 'Acostarme tarde se nota al otro día.']) };
  d.years[t.slice(0, 4)] = { g: L(['✈️ Conocer un lugar nuevo', '📚 Leer 12 libros', '🏃 Correr 5 km', '🏦 Fondo de emergencia']), word: 'Florecer', img: '' };
  d.money = demoMoney(t, rnd);
  return d;
}

/* ---------- Acciones ---------- */
const A = {
  ...MA,
  view: b => go(b.dataset.v),
  day: b => { const n = plus(sel, +b.dataset.v); if (n <= today()) { sel = n; render(); } },
  pickday: b => { sel = b.dataset.v; render(); },
  goday: b => { sel = b.dataset.v; go('hoy'); },
  month: b => { ym = shiftM(ym, +b.dataset.v); center = true; render(); },
  year: b => { yr = String(+yr + +b.dataset.v); render(); },
  gomonth: b => { ym = b.dataset.v; go('mes'); },
  tick: b => {
    const { h, d } = b.dataset, t = editDay(d).t, was = dayStat(d).p;
    if (t[h]) delete t[h]; else { t[h] = 1; navigator.vibrate?.(12); }
    save(); render();
    if (dayStat(d).p === 100 && was < 100) toast('🌳 ¡Día completo!');
  },
  set: b => { const o = editDay(sel), { f, v } = b.dataset; if (o[f] === +v) delete o[f]; else o[f] = +v; save(); render(); },
  sleep: b => { const o = editDay(sel); o.s = o.s == null ? 7 : Math.max(0, Math.min(16, o.s + +b.dataset.v)); save(); render(); },
  li: b => { const i = getList(b.dataset.p).find(x => x.i === b.dataset.i); i.d = i.d ? 0 : 1; save(); render(); },
  lidel: b => undoable('Eliminado.', () => { const l = getList(b.dataset.p); l.splice(l.findIndex(x => x.i === b.dataset.i), 1); }),
  newhabit: () => { leaveDemo(); editor(); },
  edit: b => { leaveDemo(); editor(b.dataset.h); },
  move: b => { const on = S.habits.filter(h => !h.to), i = on.findIndex(h => h.id === b.dataset.h), o = on[i + +b.dataset.v]; if (!o) return; const x = S.habits.indexOf(on[i]), y = S.habits.indexOf(o); [S.habits[x], S.habits[y]] = [S.habits[y], S.habits[x]]; save(); render(); },
  // Al reactivar se crea un tramo nuevo para no contar la pausa como días fallados.
  resume: b => { const h = S.habits.find(x => x.id === b.dataset.h); if (h.to === today()) h.to = null; else { S.habits.push({ ...h, id: uid(), from: today(), to: null }); if (!Object.values(S.days).some(d => d.t[h.id])) S.habits.splice(S.habits.indexOf(h), 1); } save(); render(); },
  theme: b => { keepName(); S.theme = b.dataset.v; if (S.theme !== 'custom') S[isLight(theme()) ? 'light' : 'dark'] = S.theme; save(); paint(); render(); },
  mode: b => { S.theme = S[b.dataset.v]; save(); paint(); render(); },
  bar: b => { S.bar = b.dataset.v; save(); paint(); render(); },
  ctheme: () => { download('tema-chrome-brote.zip', zip('manifest.json', chromeTheme()), 'application/zip'); toast('Tema de Chrome descargado.'); },
  install: async () => { const e = installEvt; installEvt = null; await e.prompt(); render(); },
  img: () => $('#fileImg').click(),
  imgdel: () => undoable('Imagen quitada.', () => { year(yr).img = ''; }),
  export: () => { download(`brote-copia-${today()}.json`, JSON.stringify(S), 'application/json'); toast('Copia descargada.'); },
  import: () => $('#fileJson').click(),
  wipe: () => { leaveDemo(); undoable('Se borró todo.', () => { S = blank(); }); },
  demo: () => { keepName(); demo = makeDemo(); cache = new Map(); go('mes'); },
  undemo: () => { leaveDemo(); render(); scrollTo(0, 0); },
  idea: b => { keepName(); const v = +b.dataset.v; picks.has(v) ? picks.delete(v) : picks.add(v); render(); },
  start: () => {
    keepName(); S.name = hname.trim(); S.ready = true;
    S.habits = [...picks].sort((a, b) => a - b).map(i => ({ id: uid(), e: IDEAS[i][0], n: IDEAS[i][1], f: IDEAS[i][2], from: today(), to: null }));
    save(); navigator.storage?.persist?.().catch(() => {}); go('hoy');
  },
};
const keepName = () => { const e = $('#hname'); if (e) hname = e.value; };
const leaveDemo = () => { if (demo) { demo = null; cache = new Map(); } };

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b); });
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.s !== 'liadd') return;
  e.preventDefault(); const x = f.x.value.trim(); if (!x) return f.x.focus();
  const p = f.dataset.p; getList(p).push({ i: uid(), x, d: 0 }); save(); render();
  $(`form[data-p="${p}"] input`)?.focus({ preventScroll: true });
});
document.addEventListener('input', e => {
  const t = e.target, f = t.dataset.f, v = t.value;
  moneyInput(t, e);
  if (f === 'note') { const o = editDay(sel); if (v) o.n = v; else delete o.n; save(); }
  if (f === 'li') { const i = getList(t.dataset.p).find(x => x.i === t.dataset.i); if (i) { i.x = v; save(); } }
  if (f === 'word') { year(yr).word = v; save(); }
  if (f === 'name') { S.name = v; save(); }
  if (f === 'bar') { S.bar = v; save(); paint(); }
  if (f === 'color') { const c = theme(), n = { n: 'Mi tema', bg: c.bg, ac: c.ac, c: [...c.c] }, k = t.dataset.k; if (k === 'bg' || k === 'ac') n[k] = v; else n.c[+k] = v; S.custom = n; S.theme = 'custom'; save(); paint(); }
});
document.addEventListener('change', e => { moneyChange(e.target); if (['bar', 'color'].includes(e.target.dataset.f)) render(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.f === 'li') e.target.blur(); });

$('#fileImg').onchange = async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  try {
    const im = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    year(yr).img = c.toDataURL('image/jpeg', .8); save(); render();
  } catch (err) { toast('No se pudo abrir esa imagen. Prueba con JPG o PNG.'); }
};
$('#fileJson').onchange = async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  try {
    const raw = JSON.parse(await file.text());
    if (raw?.v !== 1 || !Array.isArray(raw.habits)) throw 0;
    const n = normal(raw); demo = null;
    undoable('Copia restaurada.', () => { S = n; });
  } catch (err) { toast('Ese archivo no es una copia de Brote.'); }
};

addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (view === 'ajustes' && D().ready) render(); });
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS[v] && v !== view) go(v); });
// Si la app queda abierta y cambia el día, pasa al día nuevo.
const roll = () => { const t = today(); if (t === known) return; if (sel === known) sel = t; if (ym === known.slice(0, 7)) ym = t.slice(0, 7); if (yr === known.slice(0, 4)) yr = t.slice(0, 4); known = t; cache = new Map(); render(); };
document.addEventListener('visibilitychange', () => document.hidden || roll());
setInterval(roll, 60000);

paint(); render();
if (damaged) toast('No se pudieron leer los datos guardados.');
if (S.ready && S.seen !== 2) { S.seen = 2; save(); if (!isLight(theme())) toast('Novedades: sección Dinero y temas claros.', () => A.mode({ dataset: { v: 'light' } }), 'Probar tema claro', 20000); }
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('Hay una versión nueva de Brote.', () => location.reload(), 'Actualizar', 30000); });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
