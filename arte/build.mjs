// Gera os SVGs de ../assets. O texto vira path porque o GitHub não carrega
// fontes externas dentro de imagens. Uso: npm install && npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

const ler = (p) => readFileSync(new URL(p, import.meta.url));
const font = (peso) => {
  const b = ler(`./fontes/geist-sans-latin-${peso}-normal.woff`);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const F = { 300: font(300), 400: font(400) };
const larg = (txt, size, peso = 400, ls = 0) => F[peso].getAdvanceWidth(txt, size, { letterSpacing: ls });
const d = (txt, x, y, size, peso = 400, ls = 0) => F[peso].getPath(txt, x, y, size, { letterSpacing: ls }).toPathData(1);
const t = (txt, x, y, size, fill, peso = 400, ls = 0, attrs = '') => `<path ${attrs} fill="${fill}" d="${d(txt, x, y, size, peso, ls)}"/>`;

const C = { fundo: '#08090D', branco: '#EEF0F6', cinza: '#9AA2B3' };
const COR = { design: '#B7A4FF', tec: '#84B1FF', prod: '#6FDCC6' };

// O ponto de luz para em cada etapa (PASSO px entre elas) e a etapa acende.
const ETAPAS = 5, PASSO = 160;
const chega = (i) => 4 + i * 19, sai = (i) => chega(i) + 7;
const ciclo = `.viaja{animation:viaja 13s cubic-bezier(.6,0,.4,1) infinite}
@keyframes viaja{0%{transform:translateX(0);opacity:0}${Array.from({ length: ETAPAS }, (_, i) =>
  `${chega(i)}%,${sai(i)}%{transform:translateX(${i * PASSO}px);opacity:1}`).join('')}95%,100%{transform:translateX(${(ETAPAS - 1) * PASSO}px);opacity:0}}
.no{animation-duration:13s;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
${Array.from({ length: ETAPAS }, (_, i) => `.n${i}{animation-name:n${i}}@keyframes n${i}{0%,${Math.max(chega(i) - 4, 0)}%{opacity:0}${chega(i)}%,${sai(i) + 1}%{opacity:1}${Math.min(sai(i) + 9, 99)}%,100%{opacity:0}}`).join('\n')}`;

const css = `
.letra{animation:letra 1.1s cubic-bezier(.2,.7,.2,1) both}
@keyframes letra{from{opacity:0;transform:translateY(12px)}}
.surge{animation:surge 1.4s ease-out both}
@keyframes surge{from{opacity:0}}
.corre{animation:corre 26s linear infinite}
@keyframes corre{to{transform:translateX(-420px)}}
.fio{animation:fio 9s ease-in-out infinite;transform-origin:0 128px}
@keyframes fio{0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.55)}}
${ciclo}
.brilha{animation:brilha 7s ease-in-out infinite}
@keyframes brilha{0%{transform:translateX(-260px)}70%,100%{transform:translateX(840px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.viaja,.no,.brilha{opacity:0}}`;

const svg = (nome, w, h, titulo, defs, corpo) => writeFileSync(new URL(`../assets/${nome}.svg`, import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${titulo}</title><defs>${defs}</defs><style>${css}</style>${corpo}</svg>\n`);
const painel = (nome, h, titulo, defs, corpo) => svg(nome, 840, h, titulo,
  `<clipPath id="r"><rect width="840" height="${h}" rx="14"/></clipPath>${defs}`,
  `<g clip-path="url(#r)"><rect width="840" height="${h}" fill="${C.fundo}"/>${corpo}</g>
<rect x=".5" y=".5" width="839" height="${h - 1}" rx="13.5" fill="none" stroke="#fff" stroke-opacity=".09"/>`);

// ── 1. Cabeçalho ───────────────────────────────────────────
// Fita de fios: todos têm período de 420 px, então o deslocamento repete sem emenda.
const FIOS = 22;
const fios = Array.from({ length: FIOS }, (_, i) => {
  const k = i / (FIOS - 1), fase = k * 1.9, amp = 24 + 38 * k;
  let p = '';
  for (let x = 0; x <= 1260; x += 12) {
    const a = (x / 420) * Math.PI * 2;
    const y = 128 + Math.sin(a + fase) * amp + Math.sin(a * 2 - fase * 1.4) * 11;
    p += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }
  return `<path class="fio" style="animation-delay:-${(k * 2.6).toFixed(2)}s" d="${p}" stroke-opacity="${(0.28 + 0.5 * Math.sin(k * Math.PI)).toFixed(2)}"/>`;
}).join('');
const nome = 'Guilherme Schumann';
const letras = F[300].getPaths(nome, 38, 100, 54, { letterSpacing: -0.02 })
  .map((p, i) => `<path class="letra" style="animation-delay:${(i * 0.045).toFixed(3)}s" d="${p.toPathData(1)}"/>`).join('');

painel('header', 200, 'Guilherme Schumann, Product Manager', `
<linearGradient id="fita" gradientUnits="userSpaceOnUse" x1="360" y1="0" x2="840" y2="0"><stop offset="0" stop-color="${COR.design}"/><stop offset=".5" stop-color="#5B8CFF"/><stop offset="1" stop-color="${COR.prod}"/></linearGradient>
<linearGradient id="some" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="800" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#555"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="840" height="200"><rect width="840" height="200" fill="url(#some)"/></mask>
<radialGradient id="luz"><stop offset="0" stop-color="#3D63FF" stop-opacity=".26"/><stop offset=".5" stop-color="#3D63FF" stop-opacity=".08"/><stop offset="1" stop-color="#3D63FF" stop-opacity="0"/></radialGradient>`, `
<ellipse cx="720" cy="150" rx="330" ry="170" fill="url(#luz)"/>
<g mask="url(#m)"><g fill="none" stroke="url(#fita)" stroke-width=".8"><g class="surge">${`<g class="corre">${fios}</g>`}</g></g></g>
<g fill="${C.branco}">${letras}</g>
${t('Product Manager, end-to-end delivery', 41, 140, 20, C.cinza, 400, 0, 'class="surge" style="animation-delay:.8s"')}`);

// ── 2. Ciclo do produto ────────────────────────────────────
const passos = [
  ['Specification', 'scope and rules', '#B7A4FF'],
  ['Product Design', 'flows and UI', '#9CABFF'],
  ['Agile Delivery', 'sprint management', '#84B1FF'],
  ['Quality', 'testing with devs', '#78C8E4'],
  ['Documentation', 'public docs', '#6FDCC6'],
];
painel('cycle', 136, 'Product cycle: specification, product design, agile delivery, quality and documentation', `
<linearGradient id="linha" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="740" y2="0">${passos.map((p, i) => `<stop offset="${i / (ETAPAS - 1)}" stop-color="${p[2]}"/>`).join('')}</linearGradient>
<radialGradient id="ponto"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#CFE0FF" stop-opacity=".7"/><stop offset="1" stop-color="#84B1FF" stop-opacity="0"/></radialGradient>`, `
<path d="M100 36.5H740" stroke="url(#linha)" stroke-opacity=".45"/>
${passos.map(([a, b, c], i) => {
  const x = 100 + i * PASSO, xa = x - larg(a, 20, 300) / 2, xb = x - larg(b, 16) / 2;
  return `<circle cx="${x}" cy="36.5" r="4" fill="${C.fundo}" stroke="${c}"/><g class="no n${i}"><circle cx="${x}" cy="36.5" r="9" fill="none" stroke="${c}" stroke-opacity=".5"/><circle cx="${x}" cy="36.5" r="2.4" fill="${c}"/></g>
${t(a, xa, 80, 20, C.branco, 300)}${t(a, xa, 80, 20, c, 300, 0, `class="no n${i}"`)}${t(b, xb, 106, 16, C.cinza)}`;
}).join('')}
<ellipse class="viaja" cx="100" cy="36.5" rx="26" ry="3.2" fill="url(#ponto)"/>`);

// ── 3. Ferramentas e stack ─────────────────────────────────
const tabela = (arq, titulo, linhas) => painel(arq, 34 + linhas.length * 50, titulo,
  linhas.map(([, , c], i) => `<linearGradient id="b${i}"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')
  + `<clipPath id="c"><rect x="40" width="760" height="${34 + linhas.length * 50}"/></clipPath>`,
  linhas.map(([a, itens, c], i) => {
    const y = 48 + i * 50;
    const regua = i < linhas.length - 1 ? `<path d="M40 ${y + 18.5}H800" stroke="#fff" stroke-opacity=".08"/><g clip-path="url(#c)"><rect class="brilha" style="animation-delay:${(i * 1.1).toFixed(1)}s" x="0" y="${y + 18}" width="260" height="1" fill="url(#b${i})"/></g>` : '';
    return t(a, 40, y, 18, c) + itens.map((n, j) =>
      t(n, 212 + j * 156, y, 18, '#D5D9E3', 400, 0, `class="surge" style="animation-delay:${(0.2 + i * 0.18 + j * 0.12).toFixed(2)}s"`)).join('') + regua;
  }).join(''));

tabela('stack', 'Tools and tech stack', [
  ['Product', ['Scrum', 'Figma', 'Docusaurus'], COR.prod],
  ['Languages', ['TypeScript', 'JavaScript', 'SQL', 'Shell'], COR.tec],
  ['Front-end', ['React', 'Next.js', 'Tailwind CSS', 'PWA'], COR.tec],
  ['Back-end', ['Node.js', 'Hono', 'PostgreSQL', 'SQLite'], COR.tec],
  ['Infrastructure', ['Docker', 'Caddy', 'GitHub Actions', 'Linux'], COR.tec],
  ['AI & automation', ['Claude API', 'Gemini API', 'n8n', 'Playwright'], COR.tec],
]);

// ── 4. Links ───────────────────────────────────────────────
const link = (arq, txt, icone) => {
  const w = Math.round(larg(txt, 13)) + 47;
  svg(arq, w, 28, txt, `<linearGradient id="b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="28"><stop offset="0" stop-color="${COR.design}"/><stop offset=".5" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="${COR.prod}"/><animateTransform attributeName="gradientTransform" type="rotate" from="0 ${w / 2} 14" to="360 ${w / 2} 14" dur="9s" repeatCount="indefinite"/></linearGradient>`,
    `<rect x=".5" y=".5" width="${w - 1}" height="27" rx="13.5" fill="${C.fundo}" stroke="url(#b)"/><g fill="none" stroke="#C3C9D6" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${icone}</g>${t(txt, 33, 18.6, 13, C.branco)}`);
};
link('linkedin', 'LinkedIn', '<rect x="13.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M16.4 12.9v3.8M16.4 11v.05M18.9 16.7v-3.8M18.9 14.6c0-2.2 3-2.2 3 0v2.1"/>');
link('email', 'Email', '<rect x="13" y="9.5" width="12.5" height="9.5" rx="1.8"/><path d="M13.8 11l5.4 4.2L24.700 11"/>');
