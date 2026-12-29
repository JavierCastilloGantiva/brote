// Dibujos propios en SVG: caritas, clima, plantas y donas.
const INK = '#000000';
const eyes = `<circle cx="14" cy="16" r="2.6" fill="${INK}"/><circle cx="26" cy="16" r="2.6" fill="${INK}"/>`;
const line = (d, w = 2.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const MOODS = [
  { n: 'Feliz', c: '#b5dcfb', d: eyes + `<path d="M12.5 21.5h15a7.5 7.5 0 0 1-15 0z" fill="${INK}"/><path d="M15.6 27.4a6 6 0 0 1 8.8 0 7.4 7.4 0 0 1-8.8 0z" fill="#f2616b"/>` },
  { n: 'Con amor', c: '#f8b4dc', d: line('M11.5 16.5q2.5-3 5 0M23.5 16.5q2.5-3 5 0') + line('M19 21q3 .6 1 2.6 3 .8 0 3') + `<path d="M29 22c1.4-2 4.4-.4 3 2l-3 3-3-3c-1.400-2.400 1.600-4 3-2z" fill="#ef4f7b"/>` },
  { n: 'En calma', c: '#b4f5c9', d: eyes + line('M14 22.500q6 5.500 12 0') },
  { n: 'Normal', c: '#f5f0a0', d: eyes + line('M14.500 24h11') },
  { n: 'Con sueño', c: '#d2b8fb', d: line('M11.500 16q2.500 2.600 5 0M23.500 16q2.500 2.600 5 0') + `<ellipse cx="20" cy="25" rx="2.200" ry="2.800" fill="${INK}"/>` },
  { n: 'Triste', c: '#fbd8b4', d: eyes + line('M14.500 26q5.500-5 11 0') },
  { n: 'Con estrés', c: '#f7a6ac', d: line('M11 13l5 2.500M29 13l-5 2.500') + `<circle cx="14.500" cy="18" r="2.300" fill="${INK}"/><circle cx="25.500" cy="18" r="2.300" fill="${INK}"/>` + line('M13 26l2.800-2.600 2.800 2.600 2.800-2.600 2.800 2.600 2.800-2.600') },
];

const cloud = (x = 0, y = 0, c = '#fff') => `<path transform="translate(${x} ${y})" d="M12 28a5 5 0 0 1 .6-10 7 7 0 0 1 13.200 1.600A4.300 4.300 0 0 1 26 28z" fill="${c}" stroke="#8fa9c2" stroke-width="1"/>`;
const sun = (x, y, r) => `<g fill="#ffd531" stroke="#eeb90e" stroke-width="1.600" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="${r}" stroke-width=".8"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const k = Math.PI * a / 180, p = q => (x + Math.cos(k) * q).toFixed(1) + ' ' + (y + Math.sin(k) * q).toFixed(1); return `<path d="M${p(r + 2.2)}L${p(r + 4.6)}"/>`; }).join('')}</g>`;

const WEATHER = [
  { n: 'Sol', c: '#f6d365', d: sun(20, 20, 6) },
  { n: 'Sol y nubes', c: '#fbe9b4', d: sun(16, 15, 5) + cloud(3, 3) },
  { n: 'Nubes', c: '#d9dce6', d: cloud(1, -3) },
  { n: 'Lluvia', c: '#7fb0ee', d: `<path d="M9 20a11 10 0 0 1 22 0q-2.750-2.500-5.500 0-2.750-2.500-5.500 0-2.750-2.500-5.500 0-2.750-2.500-5.500 0z" fill="#f0707f"/>` + line('M20 9v-1.500M20 20v9.500a2.300 2.300 0 0 0 4.600 0', 1.700, '#5d6b85') },
  { n: 'Rayos', c: '#a99bd8', d: cloud(1, -6, '#c9d2e2') + `<path d="M21 20l-5 7h4l-2 6 6.500-8h-4l2.500-5z" fill="#ffc928" stroke="#e0a50a" stroke-width=".6"/>` },
  { n: 'Viento', c: '#8edbe6', d: line('M9 17h14a3.300 3.300 0 1 0-3.300-3.300M9 21.500h20a3.300 3.300 0 1 1-3.300 3.300M9 26h9', 2, '#5b93bd') },
  { n: 'Nieve', c: '#eef5ff', d: line('M20 9v22M10.500 14.500l19 11M29.500 14.500l-19 11M17.500 11l2.500 2.500 2.500-2.500M17.500 29l2.500-2.500 2.500 2.500', 1.800, '#5f9fd8') },
];

const face = i => `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${MOODS[i].c}"/>${MOODS[i].d}</svg>`;
const sky = i => `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#d5e9fb"/>${WEATHER[i].d}</svg>`;
const none = `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="2" stroke-dasharray="4 5"/></svg>`;

// Nivel de planta según el porcentaje cumplido.
const level = p => p >= 100 ? 4 : p >= 70 ? 3 : p >= 50 ? 2 : p > 0 ? 1 : 0;
const LEVELS = ['Semilla', 'Brote', 'Plantita', 'Árbol', 'Bosque'];
const mound = '<path d="M3 47q7-1 11-6 6-6 12 0 4 5 11 6z" fill="#d39b6d"/><path d="M20 38q3 0 6 3 4 5 11 6H22z" fill="#b97f54" opacity=".55"/>';
const leaf = (y, s) => `<path d="M20 ${y}c-1-${5 * s}-${9 * s}-${6 * s}-${10 * s}-${3 * s} 0 ${4 * s} ${6 * s} ${5 * s} ${10 * s} ${3 * s}z" fill="#2fb87c"/><path d="M20 ${y}c1-${5 * s} ${9 * s}-${6 * s} ${10 * s}-${3 * s} 0 ${4 * s}-${6 * s} ${5 * s}-${10 * s} ${3 * s}z" fill="#46d596"/>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-40C3-40 11-9 11-5 11-1 5 0 0 0z" fill="#33bd82"/><path d="M0-40C-3-40-11-9-11-5-11-1-5 0 0 0z" fill="#4ad99b"/><path d="M0 4v-20M0-6l4-4M0-9l-3-3" stroke="#1d7a53" stroke-width="1.300" fill="none" stroke-linecap="round"/></g>`;
const plant = l => `<svg class="plant" viewBox="0 0 40 48" aria-hidden="true">${[
  mound,
  mound + line('M20 40V30', 1.600, '#2fa874') + leaf(31, .75),
  mound + line('M20 40V18', 1.600, '#2fa874') + leaf(31, .85) + leaf(19, .7),
  tree(20, 43, .92),
  tree(13, 43, .68) + tree(23, 43, 1.030),
][l]}</svg>`;

// Dona de progreso y dona por segmentos.
const donut = (p, col, big = '') => {
  const v = Math.max(0, Math.min(100, p || 0));
  return `<div class="donut ${big}" style="--k:${col}" role="img" aria-label="${p == null ? 'Sin datos' : p + ' por ciento'}"><svg viewBox="0 0 42 42"><circle class="tr" cx="21" cy="21" r="15.900"/>${v ? `<circle class="vl" cx="21" cy="21" r="15.900" pathLength="100" stroke-dasharray="${v} 100" transform="rotate(-90 21 21)"/>` : ''}</svg><b>${p == null ? '–' : p + '%'}</b></div>`;
};
const pie = (counts, items, draw) => {
  const tot = counts.reduce((a, b) => a + b, 0);
  let at = 0;
  const seg = tot ? counts.map((n, i) => { if (!n) return ''; const v = n / tot * 100, s = `<circle cx="21" cy="21" r="15.900" fill="none" stroke="${items[i].c}" stroke-width="6.500" pathLength="100" stroke-dasharray="${v} ${100 - v}" stroke-dashoffset="${-at}" transform="rotate(-90 21 21)"/>`; at += v; return s; }).join('') : '';
  return `<div class="donut pie"><svg viewBox="0 0 42 42" aria-hidden="true"><circle class="tr empty" cx="21" cy="21" r="15.900"/>${seg}</svg><span>${tot ? draw(counts.indexOf(Math.max(...counts))) : none}</span></div>`;
};

// Iconos de la barra de navegación.
const nav = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON = {
  hoy: nav('M12 21v-9M12 14c-1-5-6-6-8-5 0 4 4 6 8 5zM12 12c.5-5 5-7 8-6 0 4.500-4 7-8 6z'),
  mes: nav('M4 6h16v14H4zM4 10.500h16M8.500 3.500V7M15.500 3.500V7M8 14.500h2M14 14.500h2'),
  anio: nav('M5 20v-7M10 20V5M15 20v-10M20 20V8'),
  dinero: nav('M4 7.500h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7.500a2 2 0 0 1 2-2h10v2M15.500 13.500h.01'),
  ajustes: nav('M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.400'),
};
