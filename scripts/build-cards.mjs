// Draws the profile README plates (profile/*.svg) from public GitHub data; the daily workflow reruns it.
// I Terrain (the last year as a topographic map) · II Field notes (about me) · III Survey data (stats)
// Texts live in NOW and ABOUT below: edit them there.
// Run: GITHUB_TOKEN=... node scripts/build-cards.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const LOGIN = 'AdyanMidzic08';

const NOW = ['Building TableTap', 'Learning Next.js'];
const ABOUT = {
  hello: "Hi, I'm Adyan.",
  story: [
    "I'm a software engineering student at HTL Leonding in Austria and I build full-stack web apps with React, Next.js, TypeScript and Express.",
    'I like to understand what happens underneath, so I build the basics myself: HTTP servers in Java and PHP on raw sockets, a port-killing CLI in Go and an ERD editor that runs in the browser.',
    "Right now I'm building TableTap, a real-time platform that runs a restaurant's orders, tables and kitchen in one place.",
  ],
  sheet: [
    ['Base', 'Leonding, Austria'],
    ['School', 'HTL Leonding · software engineering'],
    ['Focus', 'Full-stack web development'],
    ['Now', NOW.join(' · ')],
    ['How I learn', 'By building real projects'],
    ['Off the clock', 'Design: Figma, After Effects, Premiere'],
  ],
};
// Colours matched to the profile picture: royal purple, black, gold trim and a crimson accent.
// Tech stack plate. Logos are single-colour brand marks from Simple Icons (CC0), pinned so they never change unannounced.
// core: true = what I use most (drawn in red). mark: a lettered tile for logos Simple Icons does not carry.
const ICON_CDN = 'https://cdn.jsdelivr.net/npm/simple-icons@16.40.0/icons/';
const ARSENAL = [
  ['Languages', [{ s: 'typescript', n: 'TypeScript', core: true }, { s: 'javascript', n: 'JavaScript' }, { s: 'openjdk', n: 'Java' }, { s: 'go', n: 'Go' }, { s: 'php', n: 'PHP' }, { s: 'python', n: 'Python' }, { s: 'html5', n: 'HTML' }, { s: 'css', n: 'CSS' }]],
  ['Frontend', [{ s: 'react', n: 'React', core: true }, { s: 'nextdotjs', n: 'Next.js', core: true }, { s: 'vuedotjs', n: 'Vue' }, { s: 'tailwindcss', n: 'Tailwind' }]],
  ['Backend & data', [{ s: 'nodedotjs', n: 'Node.js', core: true }, { s: 'express', n: 'Express', core: true }, { s: 'mysql', n: 'MySQL', core: true }, { s: 'mongodb', n: 'MongoDB' }]],
  ['Tools & design', [{ s: 'docker', n: 'Docker', core: true }, { s: 'git', n: 'Git', core: true }, { s: 'github', n: 'GitHub', core: true }, { s: 'githubactions', n: 'Actions' }, { s: 'linux', n: 'Linux' }, { s: 'archlinux', n: 'Arch' }, { s: 'figma', n: 'Figma' }, { n: 'After Effects', mark: 'Ae' }, { n: 'Premiere', mark: 'Pr' }]],
];

const C = { bg: '#0c0912', ink: '#efe9f7', dim: '#9c90b8', line: '#5b3a8c', glow: '#e0173c', hot: '#d4af37', live: '#e0173c', low: [52, 30, 88], high: [224, 23, 60] };
const PALETTE = ['#e0173c', '#d4af37', '#8e5bd6', '#efe9f7', '#5b4a78'];
const SANS = "font-family=\"-apple-system,'Segoe UI',Helvetica,Arial,sans-serif\"";
const MONO = "font-family=\"ui-monospace,SFMono-Regular,Menlo,Consolas,monospace\"";
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const W = 1200;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r1 = (n) => Math.round(n * 10) / 10;
const utc = (d) => new Date(d + 'T00:00:00Z');
const kicker = (x, y, t) => `<text x="${x}" y="${y}" ${MONO} font-size="11" letter-spacing="2" fill="${C.glow}">${esc(t)}</text>`;
const heading = (x, y, t) => `<text x="${x}" y="${y}" ${SANS} font-size="34" font-weight="900" fill="${C.ink}">${esc(t)}</text>`;
const box = (x, y, w, h, title) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.bg}" stroke="${C.ink}" stroke-width="1.5"/>` +
  (title ? `<text x="${x + 20}" y="${y + 26}" ${MONO} font-size="10" letter-spacing="2" fill="${C.dim}">${esc(title)}</text>` : '');

function frame(h, plate, body, defs = '') {
  let ticks = '';
  let board = '';
  for (let x = 30, i = 0; x < W - 30; x += 10, i++) board += `<rect x="${x}" y="${i % 2 ? 13 : 18}" width="10" height="5"/><rect x="${x}" y="${h - (i % 2 ? 18 : 23)}" width="10" height="5"/>`;
  for (let y = 40; y < h - 20; y += 20) ticks += `<line x1="12" y1="${y}" x2="${y % 100 === 0 ? 22 : 17}" y2="${y}"/><line x1="${W - 12}" y1="${y}" x2="${W - (y % 100 === 0 ? 22 : 17)}" y2="${y}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}">
<defs>${defs}
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="${C.glow}" stroke-opacity=".45" stroke-width="1.5"/></pattern>
<linearGradient id="scan"><stop offset="0" stop-color="${C.glow}" stop-opacity="0"/><stop offset="1" stop-color="${C.glow}" stop-opacity=".16"/></linearGradient>
<pattern id="chess" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${C.glow}" fill-opacity=".55"/><rect x="4" y="4" width="4" height="4" fill="${C.glow}" fill-opacity=".55"/></pattern>
</defs>
<style>.ln{animation:up .7s ease-out backwards}@keyframes up{from{opacity:0;transform:translateY(10px)}}.cur{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}.pulse{animation:pulse 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes pulse{50%{transform:scale(1.3);opacity:.6}}</style>
<rect width="${W}" height="${h}" fill="${C.bg}"/>
<g fill="none" stroke="${C.line}"><rect x="12" y="12" width="${W - 24}" height="${h - 24}" stroke-opacity=".6"/><rect x="26" y="26" width="${W - 52}" height="${h - 52}" stroke-opacity=".35"/></g>
<g stroke="${C.line}" stroke-opacity=".5">${ticks}</g>
<g fill="${C.line}" fill-opacity=".7">${board}</g>
<g fill="none" stroke="${C.hot}" stroke-width="2"><path d="M26 62V26H62"/><path d="M${W - 62} 26H${W - 26}V62"/><path d="M26 ${h - 62}V${h - 26}H62"/><path d="M${W - 62} ${h - 26}H${W - 26}V${h - 62}"/></g>
${body}
${plate ? `<rect x="${W / 2 - 180}" y="${h - 26}" width="360" height="22" fill="${C.bg}"/><text x="${W / 2}" y="${h - 9}" text-anchor="middle" ${MONO} font-size="12" letter-spacing="3" fill="${C.hot}">${plate}</text>` : ''}
</svg>
`;
}

async function fetchData() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set');
  const query = `query($login:String!){user(login:$login){
    followers{totalCount}
    repositories(ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,first:100,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{
      name pushedAt stargazerCount primaryLanguage{name}
      languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
    contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  return json.data.user;
}

export function summarize(user) {
  const weeks = user.contributionsCollection.contributionCalendar.weeks.map((w) => w.contributionDays);
  const days = weeks.flat();
  const active = days.filter((d) => d.contributionCount > 0).length;
  let streak = 0, run = 0;
  for (const d of days) { run = d.contributionCount > 0 ? run + 1 : 0; streak = Math.max(streak, run); }
  // Current streak: today may still be empty, so it does not break the run.
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) current++;
    else if (i < days.length - 1) break;
  }
  const weekday = [0, 0, 0, 0, 0, 0, 0];
  const months = new Map();
  for (const d of days) {
    weekday[utc(d.date).getUTCDay()] += d.contributionCount;
    const key = d.date.slice(0, 7);
    months.set(key, (months.get(key) ?? 0) + d.contributionCount);
  }
  const bytes = {};
  for (const r of user.repositories.nodes) for (const e of r.languages.edges) bytes[e.node.name] = (bytes[e.node.name] ?? 0) + e.size;
  const sum = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
  const sorted = Object.entries(bytes).sort((a, b) => b[1] - a[1]);
  const langs = sorted.slice(0, 4).map(([name, b]) => ({ name, share: b / sum }));
  const rest = sorted.slice(4).reduce((a, [, b]) => a + b, 0) / sum;
  if (rest > 0) langs.push({ name: 'Other', share: rest });
  return {
    weeks, active, streak, current, weekday, langs,
    shares: Object.fromEntries(sorted.map(([n, b]) => [n, b / sum])),
    months: [...months].slice(-12),
    total: user.contributionsCollection.contributionCalendar.totalContributions,
    repos: user.repositories.totalCount,
    stars: user.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    followers: user.followers.totalCount,
    recent: user.repositories.nodes.filter((r) => r.name !== LOGIN).slice(0, 3),
  };
}

// Marching squares: one path of segments per contour level.
export function contours(field, nx, ny, step, level) {
  let d = '';
  const at = (i, j) => field[j * nx + i];
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), e = at(i, j + 1);
    const k = (a > level) << 3 | (b > level) << 2 | (c > level) << 1 | (e > level);
    if (k === 0 || k === 15) continue;
    const x = i * step, y = j * step, t = (p, q) => (level - p) / (q - p);
    const P = { T: [x + t(a, b) * step, y], R: [x + step, y + t(b, c) * step], B: [x + t(e, c) * step, y + step], L: [x, y + t(a, e) * step] };
    const segs = { 1: ['LB'], 2: ['BR'], 3: ['LR'], 4: ['TR'], 5: ['TR', 'LB'], 6: ['TB'], 7: ['LT'], 8: ['LT'], 9: ['TB'], 10: ['LT', 'BR'], 11: ['TR'], 12: ['LR'], 13: ['BR'], 14: ['LB'] }[k];
    for (const s of segs) { const [p, q] = [P[s[0]], P[s[1]]]; d += `M${r1(p[0])} ${r1(p[1])}L${r1(q[0])} ${r1(q[1])}`; }
  }
  return d;
}

function terrainPlate(s) {
  const H = 560, step = 7, nx = Math.ceil(W / step) + 1, ny = Math.ceil(H / step) + 1;
  const dx = 1020 / s.weeks.length, pos = (wi, d) => [90 + wi * dx, 90 + utc(d.date).getUTCDay() * 40];
  const peaks = [];
  s.weeks.forEach((w, wi) => w.forEach((d) => d.contributionCount && peaks.push({ ...d, p: pos(wi, d) })));

  const act = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let v = 0;
    for (const pk of peaks) {
      const ddx = i * step - pk.p[0], ddy = j * step - pk.p[1];
      if (Math.abs(ddx) < 90 && Math.abs(ddy) < 90) v += Math.sqrt(pk.contributionCount) * Math.exp(-(ddx * ddx + ddy * ddy) / (2 * 26 * 26));
    }
    act[j * nx + i] = v;
  }
  const max = act.reduce((a, b) => Math.max(a, b), 0) || 1;
  const field = Array.from(act, (v, n) => {
    const x = (n % nx) * step, y = Math.floor(n / nx) * step;
    const noise = Math.sin(x * 0.011 + 1.3) * Math.cos(y * 0.017) + 0.6 * Math.sin(x * 0.023 - y * 0.013 + 2.1) + 0.4 * Math.cos(x * 0.041 + y * 0.029);
    return v / max + 0.06 * noise + 0.12;
  });

  let lines = '';
  for (let n = 1; n <= 22; n++) {
    const lv = n * 0.05, k = Math.min(1, lv), idx = n % 5 === 0;
    const col = `rgb(${C.low.map((c, i) => Math.round(c + (C.high[i] - c) * k)).join(',')})`;
    lines += `<path class="c" style="animation-delay:${r1(n * 0.07)}s" d="${contours(field, nx, ny, step, lv)}" stroke="${col}" stroke-width="${idx ? 1.6 : 0.8}" stroke-opacity="${idx ? 1 : 0.75}"/>`;
  }

  let grat = '', last = -1;
  s.weeks.forEach((w, wi) => {
    const m = utc(w[0].date).getUTCMonth();
    if (m === last || wi > s.weeks.length - 3) return;
    last = m;
    const x = r1(pos(wi, w[0])[0]);
    grat += `<line x1="${x}" y1="64" x2="${x}" y2="380" stroke="${C.line}" stroke-opacity=".18" stroke-dasharray="2 5"/><text x="${x + 4}" y="56" ${MONO} font-size="11" letter-spacing="1.5" fill="${C.dim}">${MONTHS[m].toUpperCase()}</text>`;
  });
  grat += ['Mon', 'Wed', 'Fri'].map((d, i) => `<text x="40" y="${134 + i * 80}" ${MONO} font-size="10" fill="${C.dim}" fill-opacity=".7">${d}</text>`).join('');

  const top = [...peaks].sort((a, b) => b.contributionCount - a.contributionCount).slice(0, 3);
  const summits = top.map((pk, i) => {
    const [x, y] = pk.p.map(r1), dt = utc(pk.date);
    return i === 0
      ? `<g class="sum"><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="24" fill="${C.hot}">♚</text></g><text x="${x + 12}" y="${y - 10}" ${MONO} font-size="13" font-weight="700" fill="${C.hot}">${pk.contributionCount}</text><text x="${x + 12}" y="${y + 5}" ${MONO} font-size="10" fill="${C.hot}" fill-opacity=".8">${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()].toUpperCase()}</text>`
      : `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" fill="${C.ink}">♜</text><text x="${x + 10}" y="${y - 4}" ${MONO} font-size="10" fill="${C.ink}">${pk.contributionCount}</text>`;
  }).join('');

  const key = [
    [`<path d="M590 446q10-8 20 0t20 0" fill="none" stroke="rgb(110,40,110)" stroke-width="1"/>`, 'contour line · each one up = more activity'],
    [`<path d="M590 470q10-8 20 0t20 0" fill="none" stroke="${C.glow}" stroke-width="2"/>`, 'index contour · every fifth line'],
    [`<text x="610" y="500" text-anchor="middle" font-size="18" fill="${C.hot}">♚</text>`, 'king · busiest day of the year'],
  ].map(([sym, t], i) => `${sym}<text x="644" y="${450 + i * 24}" ${MONO} font-size="11" fill="${C.ink}" fill-opacity=".85">${esc(t)}</text>`).join('');

  const css = `<style>.c{animation:rise .9s ease-out backwards}@keyframes rise{from{opacity:0}}.sum{animation:s 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}@keyframes s{50%{transform:scale(1.3)}}.scan{animation:scan 8s linear infinite}@keyframes scan{to{transform:translateX(1200px)}}</style>`;
  return frame(H, 'OPERATION I · COMMIT MAP', `${css}
<g clip-path="url(#map)" fill="none" stroke-linecap="round">${lines}<g class="scan"><rect x="-120" y="27" width="120" height="${H - 54}" fill="url(#scan)" stroke="none"/><line x1="0" y1="27" x2="0" y2="${H - 27}" stroke="${C.glow}" stroke-opacity=".5"/></g></g>
${grat}${summits}
<rect x="48" y="398" width="490" height="118" fill="${C.bg}" stroke="${C.ink}" stroke-width="1.5"/><rect x="54" y="404" width="478" height="106" fill="none" stroke="${C.ink}" stroke-opacity=".35"/>
<text x="74" y="448" ${SANS} font-size="38" font-weight="900" letter-spacing="5" fill="${C.ink}">ADYAN MIDZIC</text>
<text x="76" y="474" ${SANS} font-size="16" fill="${C.ink}" fill-opacity=".85">Full-stack developer · HTL Leonding, Austria</text>
<text x="76" y="497" ${MONO} font-size="11" letter-spacing="1.5" fill="${C.glow}">48.2649° N · 14.2508° E</text>
${box(566, 398, 586, 118, 'COMMIT MAP · MY LAST YEAR ON GITHUB')}${key}
<line x1="955" y1="415" x2="955" y2="500" stroke="${C.line}" stroke-opacity=".5"/>
<circle class="pulse" cx="1130" cy="426" r="4" fill="${C.live}"/><text x="975" y="430" ${MONO} font-size="10" letter-spacing="2" fill="${C.dim}">NOW</text>
${NOW.map((t, i) => `<text x="975" y="${458 + i * 24}" ${SANS} font-size="15" font-weight="700" fill="${C.ink}">${esc(t)}</text>`).join('')}`,
  `<clipPath id="map"><rect x="27" y="27" width="${W - 54}" height="${H - 54}"/></clipPath>`);
}

export function wrap(text, max) {
  const lines = [''];
  for (const w of text.split(' ')) {
    if (lines.at(-1) && (lines.at(-1) + ' ' + w).length > max) lines.push(w);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim();
  }
  return lines;
}

function aboutPlate() {
  let y = 160, story = '', n = 0;
  for (const para of ABOUT.story) {
    for (const l of wrap(para, 64)) { story += `<text class="ln" style="animation-delay:${r1(0.3 + n++ * 0.12)}s" x="56" y="${y}" ${SANS} font-size="17" fill="${C.ink}" fill-opacity=".9">${esc(l)}</text>`; y += 26; }
    y += 14;
  }
  const H = Math.max(y + 30, 430);
  const sheet = ABOUT.sheet.map(([k, v], i) => {
    const ry = 112 + i * 48;
    return `<g class="ln" style="animation-delay:${r1(0.5 + i * 0.12)}s">${i ? `<line x1="722" y1="${ry - 22}" x2="1130" y2="${ry - 22}" stroke="${C.line}" stroke-opacity=".35" stroke-dasharray="2 4"/>` : ''}` +
      `<text x="722" y="${ry}" ${MONO} font-size="10" letter-spacing="2" fill="${C.dim}">${esc(k.toUpperCase())}</text>` +
      `<text x="722" y="${ry + 18}" ${SANS} font-size="16" font-weight="600" fill="${C.ink}">${esc(v)}</text></g>`;
  }).join('');
  return frame(H, 'OPERATION II · DOSSIER', `
${kicker(56, 64, 'DOSSIER · ABOUT ME')}
<text x="54" y="112" ${SANS} font-size="40" font-weight="900" fill="${C.ink}">${esc(ABOUT.hello)}<tspan class="cur" fill="${C.glow}">_</tspan></text>
${story}
${box(700, 62, 450, H - 112)}${sheet}`);
}

// Next move: a small board that loops a back-rank mate. Hidden pieces of the sequence use opacity="0",
// so where CSS animation does not run the board simply shows the starting position.
function nextPlate() {
  const H = 310, sq = 28, bx = 870, by = 44;
  const at = (file, rank) => [bx + 'abcdefgh'.indexOf(file) * sq, by + (8 - rank) * sq];
  let board = '';
  for (let f = 0; f < 8; f++) for (let r = 1; r <= 8; r++) {
    board += `<rect x="${bx + f * sq}" y="${by + (8 - r) * sq}" width="${sq}" height="${sq}" fill="${(f + r) % 2 ? '#1a1228' : '#3a2a5a'}"/>`;
  }
  const glyph = (sqr, g, col, cls = '') => { const [x, y] = at(sqr[0], +sqr[1]); return `<text${cls ? ` class="${cls}"` : ''} x="${x + sq / 2}" y="${y + 24}" text-anchor="middle" font-size="27" fill="${col}">${g}</text>`; };
  const pawn = (sqr, col) => { const [x, y] = at(sqr[0], +sqr[1]), cx = x + sq / 2; return `<circle cx="${cx}" cy="${y + 11}" r="5" fill="${col}"/><path d="M${cx - 8} ${y + 23}h16l-4.5 -8h-7z" fill="${col}"/>`; };
  const [kx, ky] = at('g', 8);
  const labels = [...'abcdefgh'].map((f, i) => `<text x="${bx + i * sq + sq / 2}" y="${by + 8 * sq + 14}" text-anchor="middle" ${MONO} font-size="9" fill="${C.dim}">${f}</text>`).join('') +
    [1, 2, 3, 4, 5, 6, 7, 8].map((r) => `<text x="${bx - 10}" y="${by + (8 - r) * sq + 17}" text-anchor="middle" ${MONO} font-size="9" fill="${C.dim}">${r}</text>`).join('');
  const css = `<style>
.rook{animation:rook 9s ease-in-out infinite}@keyframes rook{0%,15%{transform:translateY(0);opacity:1}35%,92%{transform:translateY(-${7 * sq}px);opacity:1}96%{transform:translateY(-${7 * sq}px);opacity:0}97%{transform:translateY(0);opacity:0}100%{transform:translateY(0);opacity:1}}
.flash{animation:flash 9s infinite}@keyframes flash{0%,36%{opacity:0}40%,92%{opacity:.65}96%,100%{opacity:0}}
.tip{transform-box:fill-box;transform-origin:50% 100%;animation:tip 9s infinite}@keyframes tip{0%,44%{transform:rotate(0)}52%,92%{transform:rotate(85deg)}96%,100%{transform:rotate(0)}}
.mate{animation:mate 9s infinite}@keyframes mate{0%,52%{opacity:0}58%,92%{opacity:1}96%,100%{opacity:0}}
</style>`;
  return frame(H, 'OPERATION IV · NEXT MOVE', `${css}
${kicker(56, 70, 'NEXT MOVE · PROJECTS & CONTACT')}
<text x="54" y="138" ${SANS} font-size="54" font-weight="900" fill="${C.ink}">Your move.<tspan class="cur" fill="${C.glow}">_</tspan></text>
<text x="56" y="184" ${SANS} font-size="17" fill="${C.ink}" fill-opacity=".85">Every project below is a move I've made on the board.</text>
<text x="56" y="210" ${SANS} font-size="17" fill="${C.ink}" fill-opacity=".85">Pick one to explore, or send me a message.</text>
<text x="56" y="252" ${MONO} font-size="13" fill="${C.dim}">1. Ra8<tspan class="mate" opacity="0" fill="${C.hot}" font-weight="700">#  checkmate</tspan></text>
${board}<rect x="${bx}" y="${by}" width="${8 * sq}" height="${8 * sq}" fill="none" stroke="${C.hot}" stroke-width="1.5"/>${labels}
<rect class="flash" opacity="0" x="${kx}" y="${ky}" width="${sq}" height="${sq}" fill="${C.glow}"/>
${pawn('f7', C.ink)}${pawn('g7', C.ink)}${pawn('h7', C.ink)}${glyph('g8', '♚', C.ink, 'tip')}
${pawn('f2', C.glow)}${pawn('g2', C.glow)}${pawn('h2', C.glow)}<g class="pulse">${glyph('g1', '♚', C.glow)}</g>
<g class="rook">${glyph('a1', '♜', C.glow)}</g>
<g class="mate" opacity="0"><rect x="${bx + 30}" y="${by + 3 * sq + 6}" width="${8 * sq - 60}" height="40" fill="${C.bg}" fill-opacity=".9" stroke="${C.hot}"/><text x="${bx + 4 * sq}" y="${by + 3 * sq + 32}" text-anchor="middle" ${MONO} font-size="15" font-weight="700" letter-spacing="4" fill="${C.hot}">CHECKMATE</text></g>`);
}

async function loadIcons() {
  const slugs = ARSENAL.flatMap(([, items]) => items.filter((i) => i.s).map((i) => i.s));
  const paths = await Promise.all(slugs.map(async (slug) => {
    const res = await fetch(ICON_CDN + slug + '.svg');
    const d = res.ok && (await res.text()).match(/<path d="([^"]+)"/)?.[1];
    if (!d) throw new Error(`icon ${slug}: ${res.status}`);
    return [slug, d];
  }));
  return Object.fromEntries(paths);
}

function arsenalPlate(icons) {
  const y0 = 140, rowH = 118, tile = 72, gap = 16;
  const rows = ARSENAL.map(([cat, items], ri) => {
    const y = y0 + ri * rowH;
    const tiles = items.map((it, i) => {
      const x = 250 + i * (tile + gap), cx = x + tile / 2, col = it.core ? C.glow : C.ink;
      const logo = it.mark
        ? `<rect x="${cx - 18}" y="${y + 18}" width="36" height="36" rx="4" fill="none" stroke="${col}" stroke-width="2.5"/><text x="${cx}" y="${y + 43}" text-anchor="middle" ${SANS} font-size="17" font-weight="800" fill="${col}">${it.mark}</text>`
        : `<svg x="${cx - 18}" y="${y + 18}" width="36" height="36" viewBox="0 0 24 24"><path d="${icons[it.s]}" fill="${col}"/></svg>`;
      return `<g class="ln" style="animation-delay:${r1(0.2 + ri * 0.2 + i * 0.05)}s"><rect${it.core ? ' class="core"' : ''} x="${x}" y="${y}" width="${tile}" height="${tile}" fill="${(i + ri) % 2 ? '#1a1228' : C.bg}" stroke="${it.core ? C.glow : C.line}" stroke-width="${it.core ? 2 : 1.5}"/>${logo}` +
        `<text x="${cx}" y="${y + tile + 18}" text-anchor="middle" ${MONO} font-size="10" fill="${it.core ? C.ink : C.dim}">${esc(it.n)}</text></g>`;
    }).join('');
    return `${ri ? `<line x1="58" y1="${y - 16}" x2="1142" y2="${y - 16}" stroke="${C.line}" stroke-opacity=".4" stroke-dasharray="2 5"/>` : ''}` +
      `<text x="58" y="${y + 41}" ${MONO} font-size="11" letter-spacing="2" fill="${C.hot}">${esc(cat.toUpperCase())}</text>${tiles}`;
  }).join('');
  const H = y0 + ARSENAL.length * rowH + 30;
  return frame(H, 'ARSENAL · TECH STACK', `<style>.core{animation:core 2.6s ease-in-out infinite}@keyframes core{50%{stroke-opacity:.35}}</style>
${kicker(56, 64, 'ARSENAL · TECH STACK')}${heading(54, 100, 'What I build with')}
<rect x="930" y="80" width="16" height="16" fill="${C.bg}" stroke="${C.glow}" stroke-width="2"/><text x="956" y="93" ${MONO} font-size="11" fill="${C.dim}">use the most</text>
${rows}`);
}

function ago(iso) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d < 1 ? 'today' : d === 1 ? 'yesterday' : d < 60 ? `${d} days ago` : `${Math.floor(d / 30)} months ago`;
}

function statsPlate(s) {
  const H = 670;
  const cells = [[s.total, 'contributions', 'last year'], [s.active, 'active days', 'last year'], [s.streak, 'longest streak', 'days in a row'], [s.current, 'current streak', 'days'],
    [s.repos, 'public repos', 'own, no forks'], [s.stars, 'stars', 'on my repos'], [s.followers, 'followers', 'on GitHub']];
  const cw = 1100 / cells.length;
  const row = cells.map(([v, a, b], i) => {
    const x = 50 + i * cw;
    return `<g class="ln" style="animation-delay:${r1(0.1 + i * 0.1)}s">${i ? `<line x1="${r1(x)}" y1="140" x2="${r1(x)}" y2="222" stroke="${C.line}" stroke-opacity=".5"/>` : ''}` +
      `<text x="${r1(x + 20)}" y="182" ${SANS} font-size="40" font-weight="800" fill="${C.ink}">${v}</text>` +
      `<text x="${r1(x + 20)}" y="204" ${MONO} font-size="11" fill="${C.ink}" fill-opacity=".85">${esc(a)}</text><text x="${r1(x + 20)}" y="219" ${MONO} font-size="10" fill="${C.dim}">${esc(b)}</text></g>`;
  }).join('');

  // Elevation profile of contributions per month.
  const mx = Math.max(1, ...s.months.map(([, v]) => v)), px0 = 85, pw = 540, base = 440, ph = 130;
  const pts = s.months.map(([, v], i) => [r1(px0 + (i * pw) / (s.months.length - 1)), r1(base - (v / mx) * ph)]);
  const line = 'M' + pts.map((p) => p.join(' ')).join('L');
  const peakI = s.months.findIndex(([, v]) => v === mx);
  const profile = `<path d="${line}L${pts.at(-1)[0]} ${base}L${px0} ${base}Z" fill="url(#hatch)" class="ln" style="animation-delay:1.2s"/><path class="draw" pathLength="1" d="${line}" fill="none" stroke="${C.glow}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<line x1="${px0}" y1="${base}" x2="${px0 + pw}" y2="${base}" stroke="${C.ink}" stroke-opacity=".5"/>` +
    s.months.map(([k], i) => `<text x="${pts[i][0]}" y="${base + 20}" text-anchor="middle" ${MONO} font-size="10" fill="${C.dim}">${MONTHS[+k.slice(5) - 1].toUpperCase()}</text>`).join('') +
    `<path class="pulse" d="M${pts[peakI][0]} ${pts[peakI][1] - 8}l7 -12h-14z" fill="${C.hot}"/><text x="${pts[peakI][0] + 12}" y="${pts[peakI][1] - 10}" ${MONO} font-size="12" font-weight="700" fill="${C.hot}">${mx}</text>`;

  // Contributions per weekday, Monday first.
  const order = [1, 2, 3, 4, 5, 6, 0], names = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const wmax = Math.max(1, ...s.weekday), best = s.weekday.indexOf(wmax);
  const bars = order.map((d, i) => {
    const x = 735 + i * 58, h = r1((s.weekday[d] / wmax) * 120), hot = d === best;
    return `<rect class="bar${hot ? ' hotbar' : ''}" style="animation-delay:${r1(0.6 + i * 0.1)}s" x="${x}" y="${base - h}" width="32" height="${h}" fill="${hot ? C.hot : 'url(#chess)'}" fill-opacity="${hot ? 0.85 : 1}" stroke="${hot ? C.hot : C.glow}" stroke-width="1.5"/>` +
      `<text x="${x + 16}" y="${base - h - 8}" text-anchor="middle" ${MONO} font-size="11" fill="${hot ? C.hot : C.ink}">${s.weekday[d]}</text>` +
      `<text x="${x + 16}" y="${base + 20}" text-anchor="middle" ${MONO} font-size="10" fill="${C.dim}">${names[i]}</text>`;
  }).join('');

  let lx = 70;
  const langBar = s.langs.map((l, i) => {
    const w = r1(580 * l.share), out = `<rect x="${lx}" y="545" width="${w}" height="14" fill="${PALETTE[i]}"/>`;
    lx += w;
    return out;
  }).join('') + s.langs.map((l, i) => `<rect x="${70 + i * 118}" y="578" width="10" height="10" fill="${PALETTE[i]}"/><text x="${86 + i * 118}" y="587" ${MONO} font-size="11" fill="${C.ink}">${esc(l.name)} <tspan fill="${C.dim}">${Math.round(l.share * 100)}%</tspan></text>`).join('');

  const recent = s.recent.map((r, i) => {
    const y = 552 + i * 24;
    return `<text x="720" y="${y}" ${SANS} font-size="15" font-weight="700" fill="${C.ink}">${esc(r.name)}</text>` +
      `<text x="935" y="${y}" ${MONO} font-size="11" fill="${C.glow}">${esc(r.primaryLanguage?.name ?? '')}</text>` +
      `<text x="1130" y="${y}" text-anchor="end" ${MONO} font-size="11" fill="${C.dim}">${ago(r.pushedAt)}</text>`;
  }).join('');

  return frame(H, 'OPERATION III · STRATEGY BOARD', `<style>.draw{stroke-dasharray:1;animation:draw 1.8s ease-in-out .3s backwards}@keyframes draw{from{stroke-dashoffset:1}}.bar{transform-box:fill-box;transform-origin:bottom;animation:grow .8s cubic-bezier(.2,.8,.3,1) backwards}@keyframes grow{from{transform:scaleY(0)}}.hotbar{animation:grow .8s cubic-bezier(.2,.8,.3,1) backwards,hb 2.4s ease-in-out 1.6s infinite}@keyframes hb{50%{fill-opacity:.5}}</style>
${kicker(56, 64, 'STRATEGY BOARD · MY GITHUB IN NUMBERS')}${heading(54, 100, 'The numbers')}
<circle class="pulse" cx="1030" cy="96" r="4" fill="${C.live}"/><text x="1150" y="100" text-anchor="end" ${MONO} font-size="10" fill="${C.dim}">updated ${new Date().toISOString().slice(0, 10)}</text>
${box(50, 128, 1100, 104)}${row}
${box(50, 252, 620, 225, 'CAMPAIGN · CONTRIBUTIONS PER MONTH')}${profile}
${box(700, 252, 450, 225, `TACTICS · MOST ACTIVE ON ${names[order.indexOf(best)]}`)}${bars}
${box(50, 497, 620, 115, 'ARSENAL · SHARE OF MY PUBLIC CODE')}${langBar}
${box(700, 497, 450, 115, 'LATEST MOVES · RECENTLY PUSHED')}${recent}`);
}

function selfCheck() {
  const day = (date, n) => ({ date, contributionCount: n });
  const s = summarize({
    followers: { totalCount: 2 },
    repositories: { totalCount: 1, nodes: [{ name: 'x', pushedAt: '2026-01-01T00:00:00Z', stargazerCount: 3, languages: { edges: [{ size: 3, node: { name: 'Go' } }, { size: 1, node: { name: 'Java' } }] } }] },
    contributionsCollection: { contributionCalendar: { totalContributions: 9, weeks: [{ contributionDays: [day('2026-01-04', 1), day('2026-01-05', 5), day('2026-01-06', 0), day('2026-01-07', 2), day('2026-01-08', 1), day('2026-01-09', 0)] }] } },
  });
  const c = contours([1, 0, 0, 0], 2, 2, 10, 0.5);
  const ok = s.active === 4 && s.streak === 2 && s.current === 2 && s.stars === 3 && s.weekday[1] === 5 && s.langs[0].share === 0.75
    && s.months.length === 1 && s.months[0][1] === 9 && c === 'M0 5L5 0' && wrap('aa bb cc', 5).join('|') === 'aa bb|cc';
  if (!ok) throw new Error('self-check failed: ' + JSON.stringify({ s, c }));
}

selfCheck();
const s = summarize(await fetchData());
mkdirSync('profile', { recursive: true });
writeFileSync('profile/terrain.svg', terrainPlate(s));
writeFileSync('profile/about.svg', aboutPlate());
writeFileSync('profile/stats.svg', statsPlate(s));
writeFileSync('profile/arsenal.svg', arsenalPlate(await loadIcons()));
writeFileSync('profile/next.svg', nextPlate());
console.log(`ok: ${s.total} contributions, ${s.active} active days, streak ${s.streak}/${s.current}`);
