'use strict';
/* Sección Dinero. Usa las utilidades de app.js, que se carga después. */
const KIND = {
  ex: { n: 'Gastos', one: 'Gasto', e: '🛒', v: 'gastado este mes' },
  in: { n: 'Ingresos', one: 'Ingreso', e: '💼', v: 'recibido este mes' },
  bi: { n: 'Facturas', one: 'Factura', e: '🧾', v: 'pagado este mes' },
  de: { n: 'Deudas', one: 'Deuda', e: '💳', v: 'abonado este mes' },
  sa: { n: 'Ahorros', one: 'Ahorro', e: '🐷', v: 'ahorrado este mes' },
};
const OUT = ['ex', 'bi', 'de', 'sa'];
const EVERY = { week: 'Semanal', two: 'Quincenal', month: 'Mensual', year: 'Anual' };
const BASE = [['in', '💼', 'Sueldo'], ['in', '✨', 'Ingreso extra'],
  ['ex', '🛒', 'Mercado'], ['ex', '🍽️', 'Comer afuera'], ['ex', '🚌', 'Transporte'], ['ex', '💊', 'Salud'], ['ex', '🎬', 'Diversión'], ['ex', '👕', 'Ropa'], ['ex', '📺', 'Suscripciones'], ['ex', '🎁', 'Otros'],
  ['bi', '🏠', 'Arriendo'], ['bi', '💧', 'Agua'], ['bi', '💡', 'Luz'], ['bi', '🌐', 'Internet'], ['bi', '📱', 'Celular'],
  ['de', '💳', 'Tarjeta de crédito'], ['sa', '🐷', 'Fondo de emergencia']];
const PARTS = { torta: 'En qué se va', barras: 'Presupuesto y real', dias: 'Gasto por día', tarjetas: 'Tarjetas por tipo', pagos: 'Próximos pagos', top: 'Mayores gastos', anio: 'Flujo del año' };
const TABS = { resumen: 'Resumen', mov: 'Movimientos', pres: 'Presupuesto', subs: 'Suscripciones', cal: 'Calendario', conf: 'Personalizar' };
const isDate = x => typeof x === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x);
const isYm = x => typeof x === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(x);
const r2 = n => Math.round(n * 100) / 100;
const money = x => { const n = Number(x); return Number.isFinite(n) ? r2(Math.max(-1e12, Math.min(1e12, n))) : 0; };

// Formato seguro para datos nuevos, viejos o importados.
function normMoney(raw) {
  const r = obj(raw), m = { cur: '$', dec: 0, sep: '.', open: money(r.open), daily: Math.max(0, money(r.daily)), col: {}, hide: [], cats: [], tx: [], subs: [], todo: {} };
  if (typeof r.cur === 'string' && r.cur.trim()) m.cur = r.cur.trim().slice(0, 5);
  if (r.dec === 2) m.dec = 2;
  if (r.sep === ',') m.sep = ',';
  for (const k in KIND) if (HEX.test(obj(r.col)[k])) m.col[k] = r.col[k];
  m.hide = (Array.isArray(r.hide) ? r.hide : []).filter(x => Object.hasOwn(PARTS, x));
  const cats = Array.isArray(r.cats) ? r.cats : BASE.map(([k, e, n], i) => ({ id: 'base' + i, k, e, n }));
  m.cats = cats.map(obj).filter(c => Object.hasOwn(KIND, c.k)).map(c => {
    const b = {}; for (const y in obj(c.b)) if (isYm(y)) b[y] = Math.max(0, money(c.b[y]));
    const due = parseInt(c.due);
    return { id: String(c.id || uid()), k: c.k, e: String(c.e || KIND[c.k].e).slice(0, 8), n: String(c.n || 'Sin nombre').slice(0, 40), b, due: due >= 1 && due <= 31 ? due : null, goal: Math.max(0, money(c.goal)), to: isYm(c.to) ? c.to : null };
  });
  m.subs = (Array.isArray(r.subs) ? r.subs : []).map(obj).filter(s => isDate(s.from)).map(s => ({ id: String(s.id || uid()), e: String(s.e || '📺').slice(0, 8), n: String(s.n || 'Suscripción').slice(0, 40), a: Math.max(0, money(s.a)), every: Object.hasOwn(EVERY, s.every) ? s.every : 'month', from: s.from, c: String(s.c || ''), to: isDate(s.to) ? s.to : null }));
  const known = new Set(m.cats.map(c => c.id));
  const other = () => { let c = m.cats.find(x => x.k === 'ex' && x.n === 'Otros'); if (!c) { c = { id: uid(), k: 'ex', e: '🎁', n: 'Otros', b: {}, due: null, goal: 0, to: null }; m.cats.push(c); known.add(c.id); } return c.id; };
  m.tx = (Array.isArray(r.tx) ? r.tx : []).map(obj).filter(t => isDate(t.d) && money(t.a) > 0).map(t => { const o = { id: String(t.id || uid()), d: t.d, c: known.has(t.c) ? t.c : other(), a: money(t.a), n: String(t.n || '').slice(0, 120) }; if (t.s) { o.s = String(t.s); if (isDate(t.o)) o.o = t.o; } return o; });
  for (const s of m.subs) if (!known.has(s.c)) s.c = '';
  for (const d in obj(r.todo)) if (isDate(d)) { const l = cleanList(r.todo[d]); if (l.length) m.todo[d] = l; }
  return m;
}

/* ---------- Formato de dinero ---------- */
const M = () => D().money;
const DS = () => M().sep === '.' ? ',' : '.';
const plain = n => { const [i, d] = Math.abs(n).toFixed(M().dec).split('.'); return i.replace(/\B(?=(\d{3})+$)/g, M().sep) + (d ? DS() + d : ''); };
const fmt = n => (Number(Math.abs(n).toFixed(M().dec)) && n < 0 ? '−' : '') + esc(M().cur) + ' ' + plain(n);
const short = n => { const a = Math.abs(n), f = (x, u) => num(Math.round(x * 10) / 10) + u; return a >= 1e6 ? f(a / 1e6, ' M') : a >= 1e4 ? Math.round(a / 1e3) + ' k' : plain(a); };
const readAmt = v => { const n = Number(String(v).replace(/[−]/g, '-').split(M().sep).join('').replace(DS(), '.').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? r2(n) : 0; };
// Pone los puntos de miles mientras se escribe.
function liveAmt(t, e) {
  const ds = DS(); let v = t.value, p = t.selectionStart ?? v.length;
  if (e.inputType === 'insertFromPaste') { const m = v.match(/^(.*)[.,](\d{1,2})$/); v = m && M().dec ? m[1].replace(/\D/g, '') + ds + m[2] : m ? m[1] : v; p = v.length; }
  const after = v.slice(p), typed = e.inputType?.startsWith('insert') && /[.,]/.test(v[p - 1] || '');
  if (typed) { const before = v.slice(0, p - 1); v = before + (M().dec && !(before + after).includes(ds) ? ds : '') + after; }
  const count = s => [...s].filter(c => /\d/.test(c) || c === ds).length, right = count(after);
  const neg = t.dataset.neg != null && /^\s*[-−]/.test(v) ? '-' : '';
  const [i, ...d] = [...v].filter(c => /\d/.test(c) || c === ds).join('').split(ds);
  v = neg + i.replace(/^0+(?=\d)/, '').slice(0, 12).replace(/\B(?=(\d{3})+$)/g, M().sep) + (M().dec && d.length ? ds + d.join('').slice(0, 2) : '');
  t.value = v; let k = v.length, n = 0; while (k > 0 && n < right) if (count(v[--k])) n++;
  t.setSelectionRange(k, k);
}
const amt = (attrs, v, ph = '0') => `<input inputmode="decimal" autocomplete="off" data-amt placeholder="${ph}" value="${v ? (v < 0 ? '-' : '') + plain(v) : ''}" ${attrs}>`;

/* ---------- Cálculos ---------- */
const kcol = k => M().col[k] || (k === 'in' ? '#4fc498' : theme().c[{ ex: 2, bi: 3, de: 0, sa: 4 }[k]]);
const cat = id => M().cats.find(c => c.id === id);
// El presupuesto rige desde el mes en que se pone, sin cambiar los meses anteriores.
const budget = (c, m) => { let v = 0, at = ''; for (const k in c.b) if (k <= m && k > at) { at = k; v = c.b[k]; } return v; };
const monthMoney = m => memo('$' + m, () => {
  const by = {}, tot = { in: 0, ex: 0, bi: 0, de: 0, sa: 0 }, bud = { in: 0, ex: 0, bi: 0, de: 0, sa: 0 }, days = {}, daily = {}, tx = M().tx.filter(t => t.d.slice(0, 7) === m);
  for (const t of tx) { const k = cat(t.c).k; by[t.c] = r2((by[t.c] || 0) + t.a); tot[k] = r2(tot[k] + t.a); if (k === 'ex') daily[t.d] = r2((daily[t.d] || 0) + t.a); if (k !== 'in' && k !== 'sa') days[t.d] = r2((days[t.d] || 0) + t.a); }
  const cats = M().cats.filter(c => !c.to || m < c.to || by[c.id]);
  for (const c of cats) if (!c.to || m < c.to) bud[c.k] = r2(bud[c.k] + budget(c, m));
  let open = M().open; for (const t of M().tx) if (t.d.slice(0, 7) < m) open += cat(t.c).k === 'in' ? t.a : -t.a;
  open = r2(open);
  const spent = r2(tot.ex + tot.bi + tot.de);
  return { by, tot, bud, days, daily, tx, cats, open, spent, plan: r2(bud.ex + bud.bi + bud.de), end: r2(open + tot.in - spent - tot.sa) };
});
const dueDate = (m, d) => `${m}-${pad(Math.min(d, daysIn(m)))}`;
function occurs(s, m) {
  const first = m + '-01', last = dueDate(m, 31), out = [], day = +s.from.slice(8);
  if (s.from > last) return out;
  if (s.every === 'month') out.push(dueDate(m, day));
  else if (s.every === 'year') { if (s.from.slice(5, 7) === m.slice(5)) out.push(dueDate(m, day)); }
  else {
    const step = s.every === 'week' ? 7 : 14, gap = Math.round((toDate(first) - toDate(s.from)) / 864e5);
    for (let d = gap > 0 ? plus(s.from, Math.ceil(gap / step) * step) : s.from; d <= last; d = plus(d, step)) out.push(d);
  }
  return out.filter(d => d >= s.from && (!s.to || d < s.to));
}
const paidOn = (s, d) => M().tx.some(t => t.s === s.id && t.o === d);
function nextDate(s) { const t = today(); for (let m = t.slice(0, 7), i = 0; i < 14; i++, m = shiftM(m, 1)) { const d = occurs(s, m).find(x => x >= t); if (d) return d; } return null; }
// Una factura queda pagada con cualquier pago; una deuda, al completar lo planeado.
const settled = (c, p, b) => p > 0 && (c.k === 'bi' || p >= b);
// Facturas, deudas y suscripciones del mes.
const dues = m => memo('due' + m, () => {
  const x = monthMoney(m), out = [];
  for (const c of x.cats) if ((c.k === 'bi' || c.k === 'de') && (!c.to || m < c.to)) {
    const b = budget(c, m), p = x.by[c.id] || 0; if (!b && !c.due) continue;
    out.push({ key: 'c', id: c.id, d: c.due ? dueDate(m, c.due) : '', e: c.e, n: c.n, a: settled(c, p, b) ? p : r2(b - p), paid: settled(c, p, b), k: c.k });
  }
  for (const s of M().subs) for (const d of occurs(s, m)) out.push({ key: 's', id: s.id, d, e: s.e, n: s.n, a: s.a, paid: paidOn(s, d), k: 'ex' });
  return out.sort((a, b) => (a.d || '9').localeCompare(b.d || '9'));
});

/* ---------- Piezas ---------- */
let mt = 'resumen', mf = '', mq = '', csel = '';
const K$ = k => `style="--k:${kcol(k)}"`;
const dmy = d => { const x = toDate(d); return `${DIA[x.getDay()]} ${x.getDate()} de ${MES[x.getMonth()].toLowerCase()}`; };
const dm = d => `${+d.slice(8)} ${MES[+d.slice(5, 7) - 1].slice(0, 3).toLowerCase()}`;
const ckBtn = (on, lab, attrs, k) => `<button class="ckb" ${K$(k)} role="checkbox" aria-checked="${!!on}" aria-label="${esc(lab)}" ${attrs}><span class="ck">${TICK}</span></button>`;
const box = (t, v, k, neg) => `<section class="p k cash" ${K$(k)}><h2>${t}</h2><b class="num ${neg ? 'neg' : ''}">${v}</b></section>`;
const dueRow = (x, late) => `<div class="due">${ckBtn(x.paid, `Marcar ${x.n} como pagado`, `data-a="pay" data-t="${x.key}" data-c="${esc(x.id)}" data-d="${x.d}"`, x.k)}<span class="n ${x.paid ? 'done' : ''}">${esc(x.e)} ${esc(x.n)}<small class="${late ? 'neg' : ''}">${x.paid ? 'Pagado' : x.d ? (late ? 'Venció el ' : 'Vence el ') + dm(x.d) : 'Sin fecha'}</small></span><b class="num">${x.a ? fmt(x.a) : '–'}</b></div>`;
const txRow = t => { const c = cat(t.c), inn = c.k === 'in'; return `<button class="tx" data-a="txedit" data-i="${esc(t.id)}" data-q="${esc((c.n + ' ' + t.n + ' ' + KIND[c.k].n).toLowerCase())}"><span class="em" ${K$(c.k)}>${esc(c.e)}</span><span class="n">${esc(c.n)}<small>${esc(t.n || KIND[c.k].one)}</small></span><b class="num" ${inn ? `style="color:color-mix(in srgb,${kcol('in')},var(--ink) var(--txt))"` : ''}>${inn ? '+ ' : ''}${fmt(t.a)}</b></button>`; };

/* ---------- Vista ---------- */
function vDinero() {
  const [y, mm] = ym.split('-');
  return `<header class="p top">${arr('month', -1, 'Mes anterior')}<div><h1>${MES[mm - 1]} ${y}</h1><p>${{ resumen: 'A dónde va tu dinero', mov: 'Cada movimiento cuenta', pres: 'Un plan para cada peso', subs: 'Lo que se renueva solo', cal: 'Pagos y pendientes', conf: 'A tu manera' }[mt]}</p></div>${arr('month', 1, 'Mes siguiente')}</header>
  <div class="tabs" id="mtabs" role="tablist">${Object.entries(TABS).map(([k, n]) => `<button role="tab" data-a="mtab" data-v="${k}" aria-selected="${k === mt}">${n}</button>`).join('')}</div>
  ${{ resumen: mResumen, mov: mMov, pres: mPres, subs: mSubs, cal: mCal, conf: mConf }[mt]()}
  ${mt === 'conf' ? '' : '<button class="fab" data-a="txnew" data-v="ex" aria-label="Agregar movimiento">+</button>'}`;
}
function mResumen() {
  const x = monthMoney(ym), t = today(), show = p => !M().hide.includes(p), left = r2(x.plan - x.spent);
  const cards = OUT.map(k => ({ k, a: x.tot[k], b: x.bud[k] })), sumOut = r2(x.spent + x.tot.sa), mx = Math.max(1, ...cards.flatMap(c => [c.a, c.b]));
  const pend = dues(ym).filter(d => !d.paid), days = daysOf(ym), dmx = Math.max(1, M().daily, ...days.map(d => x.daily[d] || 0));
  const tops = x.cats.filter(c => c.k !== 'in' && c.k !== 'sa' && x.by[c.id]).sort((a, b) => x.by[b.id] - x.by[a.id]).slice(0, 6);
  const Y = MES.map((_, i) => monthMoney(`${ym.slice(0, 4)}-${pad(i + 1)}`)), ymx = Math.max(1, ...Y.flatMap(q => [q.tot.in, q.spent]));
  const S$ = f => r2(Y.reduce((a, q) => a + f(q), 0));
  return `${!M().tx.length && !x.plan ? `<section class="p"><h2>Empieza en dos pasos</h2><div class="b stack"><p>Pon cuánto quieres gastar en cada categoría y anota tu primer movimiento con el botón <b>+</b>.</p><div class="row"><button class="btn pri" data-a="mtab" data-v="pres">Crear mi presupuesto</button><button class="btn" data-a="txnew" data-v="ex">Anotar un gasto</button></div></div></section>` : ''}
  <div class="cashes">${box('Ingresos', fmt(x.tot.in), 'in')}${box('Presupuesto', fmt(x.plan), 'bi')}${box('Gastado', fmt(x.spent), 'de')}${box('Ahorrado', fmt(x.tot.sa), 'sa')}${box('Por gastar', fmt(left), 'ex', left < 0)}${box('Saldo final', fmt(x.end), 'in', x.end < 0)}</div>
  <p class="mute note">Por gastar es lo que queda del presupuesto. Saldo final suma el saldo inicial (${fmt(x.open)}) y los ingresos, y resta gastos y ahorros.</p>
  <div class="grid g3">
    ${show('torta') ? panel('En qué se va', `<div class="over">${pie(cards.map(c => c.a), cards.map(c => ({ c: kcol(c.k) })), i => `<b class="em2">${KIND[cards[i].k].e}</b>`)}<ul class="num">${cards.map(c => `<li class="m3"><i class="dot" ${K$(c.k)}></i><span>${KIND[c.k].n}</span><span class="mute">${fmt(c.a)}</span><b>${sumOut ? Math.round(c.a / sumOut * 100) : 0}%</b></li>`).join('')}</ul></div>`) : ''}
    ${show('barras') ? panel('Presupuesto y real', `<div class="duo num">${cards.map(c => `<div ${K$(c.k)}><span class="pair"><i class="pb" style="height:${c.b / mx * 100}%"></i><i class="pa" style="height:${c.a / mx * 100}%"></i></span><small>${KIND[c.k].n}</small><small class="mute">${short(c.b)}</small><b>${short(c.a)}</b></div>`).join('')}</div><p class="mute note key"><i class="dot pale"></i>Presupuesto <i class="dot full"></i>Real</p>`) : ''}
    ${show('dias') ? panel('Gasto por día', `<div class="daily" ${K$('ex')}>${M().daily ? `<i class="lim" style="bottom:${M().daily / dmx * 100}%"></i>` : ''}${days.map(d => `<i class="${M().daily && (x.daily[d] || 0) > M().daily ? 'hi' : ''}" style="height:${(x.daily[d] || 0) / dmx * 100}%" title="${+d.slice(8)}: ${fmt(x.daily[d] || 0)}"></i>`).join('')}</div><div class="axis mute num"><span>1</span><span>8</span><span>15</span><span>22</span><span>${days.length}</span></div><p class="mute note">${M().daily ? `Tope diario ${fmt(M().daily)}. En rojo, los días que te pasaste.` : `Día más alto: ${fmt(Math.max(0, ...Object.values(x.daily)))}`} Sin facturas ni deudas.</p>`) : ''}
  </div>
  ${show('tarjetas') ? `<div class="grid four">${cards.map(c => { const l = r2(c.b - c.a), over = l < 0; return panel(KIND[c.k].n, `<div class="bigm num"><b>${fmt(c.a)}</b><span class="mute">${KIND[c.k].v}</span></div>${facts([[c.k === 'sa' ? 'Meta' : 'Presupuesto', fmt(c.b)]])}<div class="left num ${over && c.k !== 'sa' ? 'neg' : ''}"><span>${c.k === 'sa' ? (over ? 'De más' : 'Te falta') : over ? 'Te pasaste' : 'Te queda'}</span><b>${fmt(Math.abs(l))}</b></div>`, kcol(c.k), 'mk'); }).join('')}</div>` : ''}
  <div class="grid g2">
    ${show('pagos') ? panel('Próximos pagos', pend.length ? pend.slice(0, 8).map(d => dueRow(d, d.d && d.d < t)).join('') + (pend.length > 8 ? `<button class="btn more" data-a="mtab" data-v="cal">Ver los ${pend.length}</button>` : '') : '<p class="b mute">No hay pagos pendientes este mes.</p>') : ''}
    ${show('top') ? panel('Mayores gastos', tops.length ? tops.map(c => { const b = budget(c, ym), v = x.by[c.id]; return `<div class="topc" ${K$(c.k)}><span>${esc(c.e)} ${esc(c.n)}</span><b class="num">${fmt(v)}</b>${bar(v / (b || x.by[tops[0].id]) * 100, b && v > b ? 'var(--bad)' : kcol(c.k))}</div>`; }).join('') : '<p class="b mute">Aún no hay gastos este mes.</p>') : ''}
  </div>
  ${show('anio') ? panel(`Flujo de ${ym.slice(0, 4)}`, `<div class="duo yr num">${Y.map((q, i) => `<button data-a="mmonth" data-v="${ym.slice(0, 4)}-${pad(i + 1)}" class="${+ym.slice(5) === i + 1 ? 'on' : ''}" aria-label="${MES[i]}: ingresos ${fmt(q.tot.in)}, gastos ${fmt(q.spent)}"><span class="pair"><i style="height:${q.tot.in / ymx * 100}%;background:${kcol('in')}"></i><i style="height:${q.spent / ymx * 100}%;background:${kcol('de')}"></i></span><small>${MES[i].slice(0, 3)}</small></button>`).join('')}</div>${facts([['Ingresos', fmt(S$(q => q.tot.in))], ['Gastado', fmt(S$(q => q.spent))], ['Ahorrado', fmt(S$(q => q.tot.sa))]])}`) : ''}`;
}
function mMov() {
  const x = monthMoney(ym), l = x.tx.filter(t => !mf || cat(t.c).k === mf).sort((a, b) => b.d.localeCompare(a.d) || x.tx.indexOf(b) - x.tx.indexOf(a)), g = {};
  for (const t of l) (g[t.d] ??= []).push(t);
  return `<div class="seg scrollx">${[['', 'Todos'], ...Object.entries(KIND).map(([k, v]) => [k, v.n])].map(([k, n]) => `<button data-a="mfil" data-v="${k}" aria-pressed="${mf === k}">${n}</button>`).join('')}</div>
  <input class="find" type="search" data-f="mq" value="${esc(mq)}" placeholder="Buscar por categoría o nota" aria-label="Buscar movimientos">
  ${Object.entries(g).map(([d, a]) => `<section class="p day$"><div class="dh num"><b>${dmy(d)}</b><span class="${M().daily && x.daily[d] > M().daily ? 'neg' : 'mute'}">${x.days[d] ? 'Gastos ' + fmt(x.days[d]) : ''}</span></div>${a.map(txRow).join('')}</section>`).join('') || '<section class="p b"><p class="mute" style="text-align:center">No hay movimientos aquí. Toca <b>+</b> para anotar uno.</p></section>'}
  <p class="mute note" id="nohay" hidden>Nada coincide con tu búsqueda.</p>
  ${l.length ? '<button class="btn" data-a="csv">Descargar este mes para Excel</button>' : ''}`;
}
function mPres() {
  const x = monthMoney(ym), hid = M().cats.filter(c => c.to && ym >= c.to);
  return `<p class="mute note">Escribe el valor de cada categoría. Se repite en los meses siguientes hasta que lo cambies.</p>
  <div class="grid cols3">${['in', ...OUT].map(k => { const cs = x.cats.filter(c => c.k === k), pay = k === 'bi' || k === 'de'; return panel(KIND[k].n, cs.map(c => {
    const b = budget(c, ym), a = x.by[c.id] || 0, l = r2(b - a), bad = k !== 'in' && k !== 'sa' && l < 0, all = c.goal ? r2(M().tx.reduce((s, t) => s + (t.c === c.id && t.d.slice(0, 7) <= ym ? t.a : 0), 0)) : 0;
    return `<div class="bud">${pay ? ckBtn(settled(c, a, b), `Marcar ${c.n} como pagada`, `data-a="pay" data-t="c" data-c="${esc(c.id)}"`, k) : ''}<div class="bb"><div class="r1"><button data-a="catedit" data-c="${esc(c.id)}">${esc(c.e)} ${esc(c.n)} <span class="mute" aria-hidden="true">✎</span></button><label>${amt(`data-f="bud" data-c="${esc(c.id)}" aria-label="Presupuesto de ${esc(c.n)}"`, b)}</label></div>${bar(b ? a / b * 100 : a ? 100 : 0, bad ? 'var(--bad)' : kcol(k))}<div class="r2 num"><span class="mute">${k === 'in' ? 'Recibido' : k === 'sa' ? 'Ahorrado' : pay ? 'Pagado' : 'Gastado'} ${fmt(a)}${c.due ? ` · vence el ${c.due}` : ''}</span><b class="${bad ? 'neg' : ''}">${bad ? 'Te pasaste ' + fmt(-l) : (k === 'in' || k === 'sa') && l <= 0 && b ? '¡Logrado!' : (k === 'in' || k === 'sa' ? 'Falta ' : 'Queda ') + fmt(Math.max(0, l))}</b></div>${c.goal ? `<div class="r2 num mute"><span>${k === 'de' ? 'Deuda abonada' : 'Meta total'}</span><span>${fmt(all)} de ${fmt(c.goal)} · ${Math.min(100, Math.round(all / c.goal * 100))}%</span></div>` : ''}</div></div>`; }).join('') + `<button class="hab mute" data-a="catnew" data-v="${k}"><span class="e">+</span><span class="n">Nueva categoría</span></button><div class="left num"><span>Total</span><b>${fmt(x.tot[k])} de ${fmt(x.bud[k])}</b></div>`, kcol(k), 'mk'); }).join('')}
  ${hid.length ? panel('Ocultas', `<div class="b">${hid.map(c => `<div class="mg"><span class="ed">${esc(c.e)} ${esc(c.n)}</span><button class="btn" data-a="catshow" data-c="${esc(c.id)}">Mostrar</button></div>`).join('')}</div>`) : ''}</div>`;
}
function mSubs() {
  const on = M().subs.filter(s => !s.to), y = ym.slice(0, 4), ms = MES.map((_, i) => `${y}-${pad(i + 1)}`), list = M().subs.filter(s => ms.some(m => occurs(s, m).length));
  const occ = ms.map(m => list.map(s => occurs(s, m))), need = ms.map((_, i) => r2(list.reduce((a, s, j) => a + occ[i][j].length * s.a, 0)));
  const paid = ms.map((m, i) => r2(list.reduce((a, s, j) => a + occ[i][j].filter(d => paidOn(s, d)).length * s.a, 0)));
  const per = r2(on.reduce((a, s) => a + s.a * { week: 52 / 12, two: 26 / 12, month: 1, year: 1 / 12 }[s.every], 0));
  return `<div class="grid side"><div class="grid">
  <div class="cashes two">${box('Al mes', fmt(per), 'ex')}${box('Al año', fmt(per * 12), 'bi')}</div>
  ${panel('Mis suscripciones', `${on.map(s => { const n = nextDate(s); return `<button class="tx" data-a="subedit" data-i="${esc(s.id)}"><span class="em" ${K$('ex')}>${esc(s.e)}</span><span class="n">${esc(s.n)}<small>${EVERY[s.every]}${n ? ' · renueva el ' + dm(n) : ''}</small></span><b class="num">${fmt(s.a)}</b></button>`; }).join('')}<button class="hab mute" data-a="subnew"><span class="e">+</span><span class="n">Nueva suscripción</span></button>${M().subs.filter(s => s.to).map(s => `<div class="mg" style="padding:4px 14px"><span class="ed mute">${esc(s.e)} ${esc(s.n)} · cancelada</span><button class="btn" data-a="subon" data-i="${esc(s.id)}">Reactivar</button></div>`).join('')}`, kcol('ex'), 'mk')}</div>
  ${list.length ? `<section class="p"><h2>Pagos de ${y}</h2><div class="scr" id="sscr" tabindex="0" aria-label="Pagos de suscripciones por mes"><table class="m num subt"><tr><th class="nm t">MES</th>${ms.map((m, i) => `<td class="wh ${m === ym ? 'cur' : ''}" ${K$('ex')}>${MES[i].slice(0, 3)}</td>`).join('')}</tr>
    ${list.map((s, j) => `<tr class="hr"><th scope="row" class="nm">${esc(s.e)} ${esc(s.n)}</th>${ms.map((m, i) => `<td>${occ[i][j].length ? ckBtn(occ[i][j].every(d => paidOn(s, d)), `${s.n}, ${MES[i]}`, `data-a="subpay" data-c="${esc(s.id)}" data-v="${m}"`, 'ex') : '<span class="mute">·</span>'}</td>`).join('')}</tr>`).join('')}
    <tr><th class="nm">Necesitas</th>${need.map(n => `<td>${short(n)}</td>`).join('')}</tr><tr><th class="nm">Pagado</th>${paid.map(n => `<td class="pc" ${K$('in')}>${short(n)}</td>`).join('')}</tr></table></div><p class="mute note">Al marcar un mes, el pago se anota solo en Movimientos.</p></section>` : ''}</div>`;
}
function mCal() {
  const x = monthMoney(ym), t = today(), first = ym + '-01', start = plus(first, -((toDate(first).getDay() + 6) % 7)), last = dueDate(ym, 31);
  if (csel.slice(0, 7) !== ym) csel = t.slice(0, 7) === ym ? t : first;
  const by = {}; for (const d of dues(ym)) if (d.d) (by[d.d] ??= []).push(d);
  const n = Math.ceil(((toDate(first).getDay() + 6) % 7 + daysIn(ym)) / 7) * 7, sel$ = by[csel] || [], tx = x.tx.filter(q => q.d === csel);
  return `<div class="grid side2"><section class="p"><div class="cal">${[1, 2, 3, 4, 5, 6, 0].map((d, i) => `<b class="cw" style="--k:${i === 6 ? 'var(--mute)' : col(i)}">${DOW[d]}</b>`).join('')}
    ${Array.from({ length: n }, (_, i) => { const d = plus(start, i); if (d < first || d > last) return '<span class="cd out"></span>'; const ds = by[d] || [], td = M().todo[d] || [], open = ds.some(q => !q.paid) || td.some(q => !q.d); return `<button class="cd ${d === csel ? 'on' : ''} ${ds.length || td.length ? (open ? 'has' : 'ok') : ''} ${d === t ? 'now' : ''}" data-a="cday" data-v="${d}" aria-pressed="${d === csel}" aria-label="${dmy(d)}${ds.length + td.length ? ', ' + plural(ds.length + td.length, 'pendiente', 'pendientes') : ''}"><b>${+d.slice(8)}</b><span class="ce">${[...ds.map(q => esc(q.e)), ...td.map(q => q.d ? '✓' : '•')].slice(0, 3).map(q => `<i>${q}</i>`).join('')}</span><small class="num">${x.days[d] ? short(x.days[d]) : ''}</small></button>`; }).join('')}</div></section>
  <div class="grid">${panel(dmy(csel), `${sel$.map(q => dueRow(q, q.d < t)).join('')}${list('c:' + csel, kcol('ex'), 'Agregar pendiente')}`)}
  ${panel('Movimientos del día', (tx.map(txRow).join('') || '') + '<button class="hab mute" data-a="txnew" data-v="ex" data-d="' + csel + '"><span class="e">+</span><span class="n">Anotar movimiento</span></button>')}</div></div>`;
}
function mConf() {
  const m = M(), seg = (a, l, v) => `<div class="seg">${l.map(([k, n]) => `<button data-a="${a}" data-v="${esc(k)}" aria-pressed="${k === String(v)}">${n}</button>`).join('')}</div>`;
  return `<div class="grid g2"><div class="grid">
  ${panel('Moneda', `<div class="b stack"><div class="fld"><span>Símbolo</span>${seg('mcur', [['$', '$ Peso o dólar'], ['A$', 'A$ Dólar australiano'], ['€', '€ Euro'], ['S/', 'S/ Sol'], ['Q', 'Q Quetzal'], ['£', '£ Libra']], m.cur)}</div><label class="fld">Otro símbolo<input data-f="cur" value="${esc(m.cur)}" maxlength="5"></label><div class="fld"><span>Centavos</span>${seg('mdec', [['0', 'Sin centavos'], ['2', 'Con centavos']], m.dec)}</div><div class="fld"><span>Separador de miles</span>${seg('msep', [['.', '1.000.000'], [',', '1,000,000']], m.sep)}</div></div>`)}
  ${panel('Mis números', `<div class="b stack"><label class="fld">Saldo inicial<span class="mute">Lo que tenías antes de tu primer movimiento.</span>${amt('data-f="open" data-neg aria-label="Saldo inicial"', m.open)}</label><label class="fld">Tope de gasto por día<span class="mute">Déjalo vacío si no quieres uno.</span>${amt('data-f="daily" aria-label="Tope diario"', m.daily)}</label></div>`)}
  </div><div class="grid">
  ${panel('Colores', `<div class="b stack"><div class="cols">${Object.keys(KIND).map(k => `<label>${KIND[k].n}<input type="color" data-f="mcol" data-k="${k}" value="${kcol(k)}"></label>`).join('')}</div>${Object.keys(m.col).length ? '<button class="btn" data-a="mcolx">Volver a los colores del tema</button>' : ''}</div>`)}
  ${panel('Qué ver en el resumen', Object.entries(PARTS).map(([k, n]) => `<button class="hab" style="--k:var(--ac)" role="checkbox" aria-checked="${!m.hide.includes(k)}" data-a="mhide" data-v="${k}"><span class="n" style="text-decoration:none;color:var(--ink)">${n}</span><span class="ck">${TICK}</span></button>`).join(''))}
  ${panel('Categorías', '<div class="b stack"><p class="mute">Cambia nombres, emojis, fechas y metas tocando cada categoría en Presupuesto.</p><button class="btn" data-a="mtab" data-v="pres">Ir a Presupuesto</button></div>')}
  </div></div>`;
}
const hoyDinero = () => { const x = monthMoney(sel.slice(0, 7)), a = x.days[sel] || 0, ev = x.daily[sel] || 0, d = dues(sel.slice(0, 7)).filter(q => q.d === sel); return panel('Dinero del día', `<div class="bigm num"><b class="${M().daily && ev > M().daily ? 'neg' : ''}">${fmt(a)}</b><span class="mute">gastado${M().daily ? ` · tope diario: ${fmt(ev)} de ${fmt(M().daily)}` : ''}</span></div>${d.map(q => dueRow(q, q.d < today())).join('')}<div class="b row two"><button class="btn pri" data-a="txnew" data-v="ex" data-d="${sel}">+ Gasto</button><button class="btn" data-a="txnew" data-v="in" data-d="${sel}">+ Ingreso</button></div>`, kcol('ex'), 'mk'); };

/* ---------- Formularios ---------- */
function openDlg(html, click, submit) {
  const dl = $('#dlg'); dl.innerHTML = `<form class="stack" method="dialog" novalidate>${html}</form>`;
  const fm = $('form', dl);
  dl.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x === 'close') dl.close(); click?.(b, fm, dl); };
  fm.onsubmit = e => { e.preventDefault(); if (submit(fm) !== false) { dl.close(); save(); render(); } };
  dl.showModal(); return fm;
}
const need = (el, msg) => { el.setAttribute('aria-invalid', 'true'); el.focus(); toast(msg); return false; };
const foot = del => `<div class="row"><button class="btn pri" value="ok">Guardar</button><button class="btn" type="button" data-x="close">Cancelar</button>${del || ''}</div>`;
const addCat = (k, n, e) => { const c = { id: uid(), k, e: e || KIND[k].e, n, b: {}, due: null, goal: 0, to: null }; M().cats.push(c); return c; };

function txForm(id, k, d) {
  const t = M().tx.find(x => x.id === id), now = today(); let kind = t ? cat(t.c).k : k, cid = t?.c, fresh = false;
  d = t?.d || d || (view === 'dinero' && ym !== now.slice(0, 7) ? ym + '-01' : now);
  const kinds = () => Object.entries(KIND).map(([q, v]) => `<button type="button" data-k="${q}" aria-pressed="${q === kind}" ${K$(q)}>${v.e} ${v.one}</button>`).join('');
  const cats = () => { const l = M().cats.filter(c => c.k === kind && (!c.to || d.slice(0, 7) < c.to || c.id === cid)); if (l.length === 1 && !fresh) cid = l[0].id; return l.map(c => `<button type="button" data-c="${esc(c.id)}" aria-pressed="${!fresh && c.id === cid}">${esc(c.e)} ${esc(c.n)}</button>`).join('') + `<button type="button" data-new aria-pressed="${fresh}">+ Nueva</button>`; };
  const fm = openDlg(`<h2>${t ? 'Editar movimiento' : 'Nuevo movimiento'}</h2><div class="seg kinds">${kinds()}</div>
    <label class="money"><span>${esc(M().cur)}</span>${amt('name="a" aria-label="Valor"', t?.a)}</label>
    <div class="chips" id="fc">${cats()}</div><label class="fld" id="nc" hidden>Nombre de la categoría<input name="nn" maxlength="40" autocomplete="off"></label>
    <label class="fld">Fecha<input type="date" name="d" value="${d}" required></label><label class="fld">Nota<input name="n" maxlength="120" value="${esc(t?.n || '')}" placeholder="Opcional" autocomplete="off"></label>
    ${foot(t ? '<button class="btn bad" type="button" data-x="del">Eliminar</button>' : '')}`,
  (b, f, dl) => {
    if (b.dataset.k) { kind = b.dataset.k; cid = null; fresh = false; $('.kinds', f).innerHTML = kinds(); }
    if (b.dataset.c) { cid = b.dataset.c; fresh = false; }
    if ('new' in b.dataset) { fresh = true; cid = null; }
    if (b.dataset.k || b.dataset.c || 'new' in b.dataset) { $('#fc').innerHTML = cats(); $('#nc').hidden = !fresh; if (fresh) f.nn.focus(); }
    if (b.dataset.x === 'del') { dl.close(); undoable('Movimiento eliminado.', () => { M().tx = M().tx.filter(q => q.id !== id); }); }
  }, f => {
    const a = readAmt(f.a.value); if (!(a > 0)) return need(f.a, 'Escribe un valor.');
    if (!isDate(f.d.value)) return need(f.d, 'Elige una fecha.');
    if (fresh) { const n = f.nn.value.trim(); if (!n) return need(f.nn, 'Escribe el nombre de la categoría.'); cid = addCat(kind, n).id; }
    if (!cid) { toast('Elige una categoría.'); return false; }
    const v = { d: f.d.value, c: cid, a, n: f.n.value.trim() };
    if (t) Object.assign(t, v); else M().tx.push({ id: uid(), ...v });
    if (view === 'dinero') { ym = v.d.slice(0, 7); csel = v.d; }
  });
  if (!t) fm.a.focus();
}
function catForm(id, k) {
  const c = cat(id), pay = (c?.k || k) === 'bi' || (c?.k || k) === 'de'; k = c?.k || k;
  const used = c && (M().tx.some(t => t.c === id) || M().subs.some(s => s.c === id));
  openDlg(`<h2>${c ? 'Editar' : 'Nueva'} categoría de ${KIND[k].n.toLowerCase()}</h2><label class="fld">Nombre<input name="n" maxlength="40" value="${esc(c?.n || '')}" autocomplete="off"></label><label class="fld">Emoji<input name="e" maxlength="8" value="${esc(c?.e || KIND[k].e)}"></label>
    <div class="seg">${['🛒', '🍽️', '🚌', '🏠', '💡', '💧', '📱', '🎬', '👕', '💊', '🐶', '🎓', '✈️', '🎁', '💳', '🐷', '☕', '🏋️'].map(e => `<button type="button" data-e="${e}" aria-label="Usar ${e}">${e}</button>`).join('')}</div>
    <label class="fld">${k === 'in' ? 'Cuánto esperas al mes' : k === 'sa' ? 'Cuánto quieres ahorrar al mes' : 'Presupuesto al mes'}${amt('name="b"', c && budget(c, ym))}</label>
    ${pay ? `<label class="fld">Día de pago<input name="due" type="number" inputmode="numeric" min="1" max="31" value="${c?.due || ''}" placeholder="Del 1 al 31"></label>` : ''}
    ${k === 'de' || k === 'sa' ? `<label class="fld">${k === 'de' ? 'Deuda total' : 'Meta total'}${amt('name="g"', c?.goal, 'Opcional')}</label>` : ''}
    ${foot(c ? `<button class="btn bad" type="button" data-x="del">${used ? 'Ocultar' : 'Eliminar'}</button>` : '')}`,
  (b, f, dl) => {
    if (b.dataset.e) f.e.value = b.dataset.e;
    if (b.dataset.x === 'del') { dl.close(); undoable(used ? 'Categoría oculta. Sus movimientos se conservan.' : 'Categoría eliminada.', () => { if (used) cat(id).to = ym; else M().cats = M().cats.filter(q => q.id !== id); }); }
  }, f => {
    const n = f.n.value.trim(); if (!n) return need(f.n, 'Escribe un nombre.');
    const due = f.due?.value ? +f.due.value : null; if (due != null && !(Number.isInteger(due) && due >= 1 && due <= 31)) return need(f.due, 'El día va del 1 al 31.');
    const o = c || addCat(k, n), b = Math.max(0, readAmt(f.b.value));
    Object.assign(o, { n, e: f.e.value.trim() || KIND[k].e, due }); if (f.g) o.goal = Math.max(0, readAmt(f.g.value));
    if (b !== budget(o, ym)) o.b[ym] = b;
  });
}
function subForm(id) {
  const s = M().subs.find(x => x.id === id); let ev = s?.every || 'month';
  const cs = M().cats.filter(c => c.k === 'ex' && !c.to), def = s?.c || cs.find(c => c.n === 'Suscripciones')?.id || '';
  openDlg(`<h2>${s ? 'Editar' : 'Nueva'} suscripción</h2><label class="fld">Nombre<input name="n" maxlength="40" value="${esc(s?.n || '')}" placeholder="Por ejemplo: Netflix" autocomplete="off"></label><label class="fld">Emoji<input name="e" maxlength="8" value="${esc(s?.e || '📺')}"></label><label class="fld">Valor de cada cobro${amt('name="a"', s?.a)}</label>
    <div class="fld"><span>¿Cada cuánto?</span><div class="seg" id="ev">${Object.entries(EVERY).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === ev}">${n}</button>`).join('')}</div></div>
    <label class="fld">Primer cobro<input type="date" name="d" value="${s?.from || today()}"></label>
    <label class="fld">Categoría del gasto<select name="c">${cs.map(c => `<option value="${esc(c.id)}" ${c.id === def ? 'selected' : ''}>${esc(c.e)} ${esc(c.n)}</option>`).join('')}<option value="" ${def ? '' : 'selected'}>📺 Suscripciones</option></select></label>
    ${foot(s ? '<button class="btn bad" type="button" data-x="del">Cancelar suscripción</button>' : '')}`,
  (b, f, dl) => {
    if (b.dataset.k) { ev = b.dataset.k; for (const x of $('#ev').children) x.setAttribute('aria-pressed', x === b); }
    if (b.dataset.x === 'del') { dl.close(); undoable('Suscripción cancelada. Sus pagos se conservan.', () => { if (M().tx.some(t => t.s === id)) M().subs.find(q => q.id === id).to = today(); else M().subs = M().subs.filter(q => q.id !== id); }); }
  }, f => {
    const n = f.n.value.trim(), a = readAmt(f.a.value); if (!n) return need(f.n, 'Escribe un nombre.');
    if (!(a > 0)) return need(f.a, 'Escribe un valor.'); if (!isDate(f.d.value)) return need(f.d, 'Elige una fecha.');
    const v = { n, a, e: f.e.value.trim() || '📺', every: ev, from: f.d.value, c: f.c.value };
    if (s) Object.assign(s, v); else M().subs.push({ id: uid(), ...v, to: null });
  });
}
function paySub(s, d) {
  let c = cat(s.c) || M().cats.find(x => x.k === 'ex' && x.n === 'Suscripciones') || addCat('ex', 'Suscripciones', '📺');
  s.c = c.id; const t = today();
  M().tx.push({ id: uid(), d: d > t && d.slice(0, 7) === t.slice(0, 7) ? t : d, c: c.id, a: s.a, n: s.n, s: s.id, o: d });
}

/* ---------- Acciones ---------- */
const MA = {
  mtab: b => { mt = b.dataset.v; render(); scrollTo(0, 0); },
  mmonth: b => { ym = b.dataset.v; render(); },
  mfil: b => { mf = b.dataset.v; render(); },
  cday: b => { csel = b.dataset.v; render(); },
  txnew: b => txForm(null, b.dataset.v, b.dataset.d),
  txedit: b => txForm(b.dataset.i),
  catnew: b => catForm(null, b.dataset.v),
  catedit: b => catForm(b.dataset.c),
  catshow: b => { cat(b.dataset.c).to = null; save(); render(); },
  subnew: () => subForm(), subedit: b => subForm(b.dataset.i),
  subon: b => { M().subs.find(s => s.id === b.dataset.i).to = null; save(); render(); },
  pay: b => {
    const id = b.dataset.c, on = b.getAttribute('aria-checked') === 'true';
    if (b.dataset.t === 's') {
      const s = M().subs.find(x => x.id === id), d = b.dataset.d;
      return undoable(on ? 'Pago quitado de Movimientos.' : 'Pago anotado en Movimientos.', () => { if (on) M().tx = M().tx.filter(t => !(t.s === id && t.o === d)); else paySub(s, d); });
    }
    const m = view === 'hoy' ? sel.slice(0, 7) : ym, c = cat(id), left = r2(budget(c, m) - (monthMoney(m).by[id] || 0)), t = today();
    if (!on && !(left > 0)) return txForm(null, c.k, null), $(`#fc [data-c="${CSS.escape(id)}"]`)?.click();
    undoable(on ? 'Pago quitado de Movimientos.' : 'Pago anotado en Movimientos.', () => {
      if (on) M().tx = M().tx.filter(x => !(x.c === id && x.d.slice(0, 7) === m));
      else M().tx.push({ id: uid(), d: m === t.slice(0, 7) ? t : dueDate(m, c.due || 1), c: id, a: left, n: '' });
    });
  },
  subpay: b => {
    const s = M().subs.find(x => x.id === b.dataset.c), os = occurs(s, b.dataset.v), on = b.getAttribute('aria-checked') === 'true';
    undoable(on ? 'Pago quitado de Movimientos.' : 'Pago anotado en Movimientos.', () => { if (on) M().tx = M().tx.filter(t => !(t.s === s.id && os.includes(t.o))); else os.filter(d => !paidOn(s, d)).forEach(d => paySub(s, d)); });
  },
  mcur: b => { M().cur = b.dataset.v; save(); render(); },
  mdec: b => { M().dec = +b.dataset.v; save(); render(); },
  msep: b => { M().sep = b.dataset.v; save(); render(); },
  mcolx: () => { M().col = {}; save(); render(); },
  mhide: b => { const h = M().hide, i = h.indexOf(b.dataset.v); i < 0 ? h.push(b.dataset.v) : h.splice(i, 1); save(); render(); },
  csv: () => {
    // Un apóstrofo evita que Excel ejecute textos que empiezan como fórmula.
    const q = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const rows = monthMoney(ym).tx.slice().sort((a, b) => a.d.localeCompare(b.d)).map(t => { const c = cat(t.c); return [t.d, q(KIND[c.k].n), q(c.n), String(t.a).replace('.', ','), q(t.n)].join(';'); });
    download(`brote-movimientos-${ym}.csv`, '\ufeff' + ['Fecha;Tipo;Categoría;Valor;Nota', ...rows].join('\r\n'), 'text/csv'); toast('Movimientos descargados.');
  },
};
function filterTx() {
  const all = document.querySelectorAll('.day\\$'); if (!all.length) return; let n = 0; const q = mq.trim().toLowerCase();
  for (const s of all) { let k = 0; for (const r of s.querySelectorAll('.tx')) { r.hidden = !!q && !r.dataset.q.includes(q); if (!r.hidden) k++; } s.hidden = !k; n += k; }
  $('#nohay').hidden = !!n;
}
function moneyInput(t, e) {
  const f = t.dataset.f; if (t.dataset.amt != null) liveAmt(t, e); t.removeAttribute('aria-invalid');
  if (f === 'mq') { mq = t.value; filterTx(); }
}
let down = false;
document.addEventListener('pointerdown', () => { down = true; }, true);
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, () => { down = false; }, true);
// Espera a que termine el toque para no perder el clic siguiente.
const later = () => setTimeout(() => down ? later() : render(), 60);
function moneyChange(t) {
  const f = t.dataset.f, v = t.value;
  if (f === 'bud') { cat(t.dataset.c).b[ym] = Math.max(0, readAmt(v)); }
  else if (f === 'open') M().open = readAmt(v);
  else if (f === 'daily') M().daily = Math.max(0, readAmt(v));
  else if (f === 'cur') M().cur = v.trim() || '$';
  else if (f === 'mcol') M().col[t.dataset.k] = v;
  else return;
  save(); later();
}

/* ---------- Ejemplo ---------- */
function demoMoney(t, rnd) {
  const m = normMoney({ open: 850000, daily: 90000 }), id = n => m.cats.find(c => c.n === n), B = { Sueldo: 3200000, 'Ingreso extra': 400000, Mercado: 520000, 'Comer afuera': 220000, Transporte: 180000, Salud: 100000, Diversión: 150000, Ropa: 120000, Suscripciones: 80000, Otros: 90000, Arriendo: 900000, Agua: 60000, Luz: 95000, Internet: 85000, Celular: 45000, 'Tarjeta de crédito': 250000, 'Fondo de emergencia': 300000 };
  const due = { Arriendo: 5, Agua: 12, Luz: 18, Internet: 20, Celular: 30, 'Tarjeta de crédito': 28 }, a0 = shiftM(t.slice(0, 7), -11);
  for (const n in B) { id(n).b[a0] = B[n]; if (due[n]) id(n).due = due[n]; }
  id('Tarjeta de crédito').goal = 4000000; id('Fondo de emergencia').goal = 5000000;
  m.subs = [['📺', 'Netflix', 26900, 4], ['🎵', 'Spotify', 17900, 9], ['☁️', 'Nube', 8900, 30]].map(([e, n, a, d], i) => ({ id: 's' + i, e, n, a, every: 'month', from: `${a0}-${pad(Math.min(d, 28))}`, c: id('Suscripciones').id, to: null }));
  const add = (d, n, a, x = '', o) => { if (d <= t) m.tx.push({ id: 't' + m.tx.length, d, c: id(n).id, a: Math.round(a / 100) * 100, n: x, ...o }); };
  for (let k = a0; k <= t.slice(0, 7); k = shiftM(k, 1)) {
    add(k + '-01', 'Sueldo', B.Sueldo); if (rnd() > .4) add(k + '-15', 'Ingreso extra', 200000 + rnd() * 300000);
    for (const n in due) add(dueDate(k, due[n]), n, B[n] * (n === 'Arriendo' ? 1 : .85 + rnd() * .2));
    add(k + '-02', 'Fondo de emergencia', 200000 + rnd() * 100000);
    for (const s of m.subs) for (const d of occurs(s, k)) add(d, 'Suscripciones', s.a, s.n, { s: s.id, o: d });
    for (let i = 0; i < 19; i++) { const n = ['Mercado', 'Mercado', 'Comer afuera', 'Transporte', 'Transporte', 'Diversión', 'Salud', 'Ropa', 'Otros'][rnd() * 9 | 0]; add(`${k}-${pad(1 + (rnd() * daysIn(k) | 0))}`, n, { Mercado: 45000, Transporte: 9000 }[n] * (1 + rnd()) || 15000 + rnd() * 45000); }
  }
  m.todo[t] = [{ i: 'a', x: '📅 Revisar la semana', d: 1 }, { i: 'b', x: '🧾 Guardar recibos', d: 0 }];
  return m;
}
