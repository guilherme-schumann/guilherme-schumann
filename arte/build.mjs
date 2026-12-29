// Gera os SVGs de ../assets. O texto vira path porque o GitHub não carrega
// fontes externas dentro de imagens. Uso: npm ci && npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

const mark = readFileSync(new URL('./gs.svg', import.meta.url), 'utf8')
  .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const ler = (p) => readFileSync(new URL(p, import.meta.url));
const font = (peso) => {
  const b = ler(`./node_modules/@fontsource/inter/files/inter-latin-${peso}-normal.woff`);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const F = { 400: font(400), 500: font(500), 600: font(600) };
const larg = (txt, size, peso = 400, ls = 0) => F[peso].getAdvanceWidth(txt, size, { letterSpacing: ls });
const d = (txt, x, y, size, peso = 400, ls = 0) => F[peso].getPath(txt, x, y, size, { letterSpacing: ls }).toPathData(1);
const t = (txt, x, y, size, fill, peso = 400, ls = 0, attrs = '') => `<path ${attrs} fill="${fill}" d="${d(txt, x, y, size, peso, ls)}"/>`;

const C = { fundo: '#09090B', branco: '#FAFAFA', cinza: '#C4CBD5', azul: '#60A5FA', claro: '#93C5FD' };
const escapeXML = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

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
@keyframes letra{from{opacity:.78;transform:translateY(9px)}}
.surge{animation:surge 1.4s ease-out both}
@keyframes surge{from{opacity:.8}}
.corre{animation:corre 26s linear infinite}
@keyframes corre{to{transform:translateX(-420px)}}
.fio{animation:fio 9s ease-in-out infinite;transform-origin:0 122px}
@keyframes fio{0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.62)}}
${ciclo}
.brilha{animation:brilha 7s ease-in-out infinite}
@keyframes brilha{0%{transform:translateX(-260px)}70%,100%{transform:translateX(840px)}}
.orla{animation:orla 9s linear infinite}
@keyframes orla{to{stroke-dashoffset:-260}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.viaja,.no,.brilha,.orla{opacity:0}}`;

const svg = (nome, w, h, titulo, defs, corpo) => writeFileSync(new URL(`../assets/${nome}.svg`, import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${escapeXML(titulo)}</title><defs>${defs}</defs><style>${css}</style>${corpo}</svg>\n`);
const painel = (nome, h, titulo, defs, corpo) => svg(nome, 840, h, titulo,
  `<clipPath id="r"><rect width="840" height="${h}" rx="20"/></clipPath>${defs}`,
  `<g clip-path="url(#r)"><rect width="840" height="${h}" fill="${C.fundo}"/>${corpo}</g>
<rect x=".5" y=".5" width="839" height="${h - 1}" rx="19.5" fill="none" stroke="#fff" stroke-opacity=".09"/>`);

// ── 1. Cabeçalho ───────────────────────────────────────────
// Fita de fios: todos têm período de 420 px, então o deslocamento repete sem emenda.
const FIOS = 40;
const fios = Array.from({ length: FIOS }, (_, i) => {
  const k = i / (FIOS - 1), fase = k * 2.15, amp = 47 + 45 * k;
  let p = '';
  for (let x = 0; x <= 1260; x += 6) {
    const a = (x / 420) * Math.PI * 2;
    const y = 122 + Math.sin(a + fase) * amp + Math.sin(a * 2 - fase * 1.4) * 11;
    p += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }
  return `<path class="fio" style="animation-delay:-${(k * 2.6).toFixed(2)}s" d="${p}" stroke-opacity="${(0.28 + 0.52 * Math.sin(k * Math.PI)).toFixed(2)}"/>`;
}).join('');
const nome = 'Guilherme Schumann';
const letras = F[500].getPaths(nome, 104, 62, 25, { letterSpacing: -0.04 })
  .map((p, i) => `<path class="letra" style="animation-delay:${(i * 0.045).toFixed(3)}s" d="${p.toPathData(1)}"/>`).join('');
const entrada = 'class="surge" style="animation-delay:.55s"';
const header = (file, message) => painel(file, 236, `${nome} — Product Engineer. ${message}`, `
<linearGradient id="fita" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="244">
  <stop stop-color="#2563EB"/><stop offset=".53" stop-color="#93C5FD"/><stop offset="1" stop-color="#3B82F6"/>
</linearGradient>
<linearGradient id="some"><stop offset=".4" stop-color="#000"/><stop offset=".56" stop-color="#151515"/><stop offset=".72" stop-color="#ddd"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="840" height="236"><rect width="840" height="236" fill="url(#some)"/></mask>
<radialGradient id="luz"><stop stop-color="#2563EB" stop-opacity=".34"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></radialGradient>`, `
<ellipse cx="702" cy="112" rx="396" ry="226" fill="url(#luz)"/>
<g mask="url(#m)"><g fill="none" stroke="url(#fita)" stroke-width=".85"><g class="surge"><g class="corre">${fios}</g></g></g></g>
<g transform="translate(39 37) scale(.48)" class="surge">${mark}</g>
<g fill="${C.branco}">${letras}</g>
${t('Product', 38, 142, 60, C.branco, 400, -.052, entrada)}
${t('Engineer', 38 + larg('Product ', 60, 400, -.052), 142, 60, C.azul, 400, -.052, entrada)}
${t(message, 41, 191, 20, '#D4D4D4', 400, -.022, 'class="surge" style="animation-delay:.8s"')}`);
header('header', 'I solve business problems with code and AI.');
header('header.pt-BR', 'Resolvo problemas de negócio com código e IA.');

// ── 2. Do problema à entrega ───────────────────────────────
const cycle = (file, title, stages) => {
const passos = stages.map(([a,b],i) => [a,b,['#93C5FD','#7DB8FF','#60A5FA','#7DB8FF','#93C5FD'][i]]);
painel(file, 136, title, `
<linearGradient id="linha" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="740" y2="0">${passos.map((p, i) => `<stop offset="${i / (ETAPAS - 1)}" stop-color="${p[2]}"/>`).join('')}</linearGradient>
<radialGradient id="ponto"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#CFE0FF" stop-opacity=".7"/><stop offset="1" stop-color="#84B1FF" stop-opacity="0"/></radialGradient>`, `
<path d="M100 36.5H740" stroke="url(#linha)" stroke-opacity=".45"/>
${passos.map(([a, b, c], i) => {
  const x = 100 + i * PASSO, xa = x - larg(a, 19, 500, -.025) / 2, xb = x - larg(b, 15, 400, -.01) / 2;
  return `<circle cx="${x}" cy="36.5" r="4" fill="${C.fundo}" stroke="${c}"/><g class="no n${i}"><circle cx="${x}" cy="36.5" r="9" fill="none" stroke="${c}" stroke-opacity=".5"/><circle cx="${x}" cy="36.5" r="2.4" fill="${c}"/></g>
${t(a, xa, 80, 19, C.branco, 500, -.025)}${t(a, xa, 80, 19, c, 500, -.025, `class="no n${i}"`)}${t(b, xb, 106, 15, C.cinza, 400, -.01)}`;
}).join('')}
<ellipse class="viaja" cx="100" cy="36.5" rx="26" ry="3.2" fill="url(#ponto)"/>`);

};
cycle('cycle', 'How I work', [
  ['Define', 'goals and scope'], ['Design', 'flows and UI'], ['Build', 'code and APIs'],
  ['Test', 'rules and errors'], ['Document', 'guides and examples'],
]);
cycle('cycle.pt-BR', 'Como trabalho', [
  ['Definir', 'objetivos e escopo'], ['Projetar', 'fluxos e telas'], ['Desenvolver', 'código e APIs'],
  ['Testar', 'regras e falhas'], ['Documentar', 'guias e exemplos'],
]);

// ── 3. Ferramentas e stack ─────────────────────────────────
const tabela = (arq, titulo, linhas) => painel(arq, 34 + linhas.length * 50, titulo,
  linhas.map(([, , c], i) => `<linearGradient id="b${i}"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')
  + `<clipPath id="c"><rect x="40" width="760" height="${34 + linhas.length * 50}"/></clipPath>`,
  linhas.map(([a, itens, c], i) => {
    const y = 48 + i * 50;
    const regua = i < linhas.length - 1 ? `<path d="M40 ${y + 18.5}H800" stroke="#fff" stroke-opacity=".08"/><g clip-path="url(#c)"><rect class="brilha" style="animation-delay:${(i * 1.1).toFixed(1)}s" x="0" y="${y + 18}" width="260" height="1" fill="url(#b${i})"/></g>` : '';
    return t(a, 40, y, 17, c, 500, -.022) + itens.map((n, j) =>
      t(n, 218 + j * 151, y, 17, '#E4E4E7', 400, -.018, `class="surge" style="animation-delay:${(0.2 + i * 0.18 + j * 0.12).toFixed(2)}s"`)).join('') + regua;
  }).join(''));

const tools = [
  ['Product', 'Produto', ['Figma', 'Jira', 'Scrum', 'Docusaurus']],
  ['Languages', 'Linguagens', ['TypeScript', 'JavaScript', 'Python', 'SQL']],
  ['Front end', 'Front-end', ['React', 'Next.js', 'Tailwind CSS', 'PWA']],
  ['Back end', 'Back-end', ['Node.js', 'REST APIs', 'PostgreSQL', 'SQLite']],
  ['AI & automation', 'IA e automação', ['OpenAI API', 'Claude API', 'n8n', 'Playwright']],
  ['Delivery', 'Infraestrutura', ['Docker', 'GitHub Actions', 'Linux', 'Caddy']],
];
for (const pt of [false, true]) {
  tabela(pt ? 'stack.pt-BR' : 'stack', pt ? 'Tecnologias e ferramentas' : 'Tools and technologies',
    tools.map(([en, br, items]) => [pt ? br : en,
      items.map(value => pt && value === 'REST APIs' ? 'APIs REST' : value), C.claro]));
}

// ── 4. Links ───────────────────────────────────────────────
const link = (arq, txt, icone) => {
  const w = Math.round(larg(txt, 13)) + 47;
  svg(arq, w, 32, txt, '',
    `<rect x=".6" y=".6" width="${w - 1.2}" height="30.8" rx="15.4" fill="${C.fundo}" stroke="#30415E"/>
<rect class="orla" x=".6" y=".6" width="${w - 1.2}" height="30.8" rx="15.4" pathLength="260" fill="none" stroke="${C.azul}" stroke-dasharray="52 208" stroke-linecap="round"/>
<g transform="translate(0 2)" fill="none" stroke="${C.claro}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${icone}</g>${t(txt, 33, 20.6, 13, C.branco, 500)}`);
};
link('linkedin', 'LinkedIn', '<rect x="13.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M16.4 12.9v3.8M16.4 11v.05M18.9 16.7v-3.8M18.9 14.6c0-2.2 3-2.2 3 0v2.1"/>');
const envelope =  '<rect x="13" y="9.5" width="12.5" height="9.5" rx="1.8"/><path d="M13.8 11l5.4 4.2L24.700 11"/>';
link('email', 'Email', envelope);
link('email.pt-BR', 'E-mail', envelope);
