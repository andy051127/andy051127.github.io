// 아키텍처와 ERD를 그린다 (README 9장 diagram). 실행: node design_system/diagrams/build.js
// data.js의 표, 상자, 연결을 읽어 images/diagrams/*.svg를 만들고, 페이지의 <!--diagram:이름--> 자리에 같은 그림을 넣는다.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), G = 8;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 글자 폭 어림값 (SUIT)
const wide = c => /[ᄀ-힣]/.test(c) ? .88 : /[mwMW@%]/.test(c) ? .86 : /[A-Z_]/.test(c) ? .66 : /[iljtfr.,()\/:' ]/.test(c) ? .36 : .57;
const tw = (s, px) => [...String(s)].reduce((a, c) => a + wide(c), 0) * px;
const up = v => Math.ceil(v / G) * G;

function size(n) {
  if (n.rows) {
    const kw = Math.max(...n.rows.map(r => r[0] ? tw(r[0], 12) : 0)), nw = Math.max(...n.rows.map(r => r[2] ? tw(r[1], 14) : 0));
    n.nx = kw ? 18 + kw : 10;
    n.tx = n.nx + nw + 10;
    const need = Math.max(tw(n.name, 15) + 24, n.note ? tw(n.note, 13) + 22 : 0, ...n.rows.map(r => r[2] ? n.tx + tw(r[2], 13) + 10 : n.nx + tw(r[1], 14) + 10));
    if (n.w && need > n.w) console.log('좁음', n.id, n.w, Math.ceil(need));
    n.w = up(n.w || need);
    n.h = up(38 + n.rows.length * 20 + (n.note ? 20 : 0));
  } else {
    const s = n.sub || [], need = Math.max(tw(n.name, 15), ...s.map(t => tw(t, 14))) + 24;
    if (n.w && need > n.w) console.log('좁음', n.id, n.w, Math.ceil(need));
    n.w = up(n.w || need);
    n.h = up(n.h || 36 + s.length * 19);
  }
}

// 상자를 피해 직각으로 꺾이는 길 찾기. 꺾임, 겹침, 교차에 벌점
const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function heapOf() {
  const h = [];
  return {
    get size() { return h.length; },
    push(v) { h.push(v); let i = h.length - 1; while (i) { const p = i - 1 >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } },
    pop() {
      const t = h[0], l = h.pop();
      if (h.length) { h[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[i][0] <= h[c][0]) break; [h[c], h[i]] = [h[i], h[c]]; i = c; } }
      return t;
    },
  };
}
function route(d) {
  const C = d.w / G + 1, R = d.h / G + 1, S = d.stub || 3, id = (x, y) => y * C + x;
  const wall = new Uint8Array(C * R), use = [new Uint8Array(C * R), new Uint8Array(C * R)], taken = new Set();
  for (const n of d.nodes) for (let y = n.y / G - 1; y <= (n.y + n.h) / G + 1; y++) for (let x = n.x / G - 1; x <= (n.x + n.w) / G + 1; x++) if (x >= 0 && y >= 0 && x < C && y < R) wall[id(x, y)] = 1;
  const by = Object.fromEntries(d.nodes.map(n => [n.id, n]));
  const ports = (n, sides) => {
    const o = [], x0 = n.x / G, y0 = n.y / G, w = n.w / G, h = n.h / G;
    for (let i = 2; i <= w - 2; i++) o.push([x0 + i, y0, 3, Math.abs(i - w / 2)], [x0 + i, y0 + h, 1, Math.abs(i - w / 2)]);
    for (let i = 2; i <= h - 2; i++) o.push([x0, y0 + i, 2, Math.abs(i - h / 2)], [x0 + w, y0 + i, 0, Math.abs(i - h / 2)]);
    return o.filter(p => (!sides || sides.includes('RBLT'[p[2]])) && ![-1, 0, 1].some(k => taken.has(D[p[2]][0] ? `${p[0]},${p[1] + k}` : `${p[0] + k},${p[1]}`)));
  };
  const ok = (x, y) => x > 0 && y > 0 && x < C - 1 && y < R - 1 && !wall[id(x, y)];
  const far = e => { const a = by[e.a], b = by[e.b]; if (!a || !b) throw Error(`${d.id}: ${e.a} - ${e.b}`); return Math.abs(a.x + a.w / 2 - b.x - b.w / 2) + Math.abs(a.y + a.h / 2 - b.y - b.h / 2); };
  for (const e of [...d.edges].sort((p, q) => far(p) - far(q))) {
    const best = new Float64Array(C * R * 4).fill(Infinity), prev = new Int32Array(C * R * 4).fill(-1), goal = new Map(), from = new Map(), heap = heapOf();
    for (const p of ports(by[e.a], e.as)) {
      const x = p[0] + D[p[2]][0] * S, y = p[1] + D[p[2]][1] * S, s = id(x, y) * 4 + p[2], c = p[3] * .3;
      if (ok(x, y) && c < best[s]) { best[s] = c; from.set(s, p); heap.push([c, s]); }
    }
    for (const p of ports(by[e.b], e.bs)) {
      const x = p[0] + D[p[2]][0] * S, y = p[1] + D[p[2]][1] * S;
      if (ok(x, y)) goal.set(id(x, y) * 4 + (p[2] + 2) % 4, p);
    }
    let end = -1;
    while (heap.size) {
      const [c, s] = heap.pop();
      if (c > best[s]) continue;
      if (goal.has(s)) { end = s; break; }
      const k = s >> 2, dir = s & 3, x = k % C, y = (k - x) / C;
      for (let t = 0; t < 4; t++) {
        if (t === (dir + 2) % 4) continue;
        const X = x + D[t][0], Y = y + D[t][1];
        if (!ok(X, Y)) continue;
        const j = id(X, Y), v = t & 1, side = v ? [id(X - 1, Y), id(X + 1, Y)] : [id(X, Y - 1), id(X, Y + 1)], m = j * 4 + t;
        const q = c + 1 + (t !== dir ? 8 : 0) + (use[v][j] ? 60 : 0) + (use[1 - v][j] ? 7 : 0) + (side.some(i => use[v][i]) ? 3 : 0);
        if (q < best[m]) { best[m] = q; prev[m] = s; heap.push([q, m]); }
      }
    }
    if (end < 0) throw Error(`${d.id}: 길 없음 ${e.a} - ${e.b}`);
    const pb = goal.get(end), mid = [];
    let s = end;
    for (;;) { const k = s >> 2; mid.unshift([k % C, (k - k % C) / C]); if (prev[s] < 0) break; s = prev[s]; }
    const pa = from.get(s), all = [[pa[0], pa[1]]];
    for (const [x, y] of [...mid, pb]) { let [a, b] = all[all.length - 1]; while (a !== x || b !== y) { a += Math.sign(x - a); b += Math.sign(y - b); all.push([a, b]); } }
    taken.add(`${pa[0]},${pa[1]}`).add(`${pb[0]},${pb[1]}`);
    for (let i = 1; i < all.length; i++) { const v = all[i][0] === all[i - 1][0] ? 1 : 0; use[v][id(...all[i])] = use[v][id(...all[i - 1])] = 1; }
    const turn = (p, i) => !i || i === all.length - 1 || (all[i - 1][0] === p[0]) !== (p[0] === all[i + 1][0]);
    e.pts = all.filter(turn).map(p => [p[0] * G, p[1] * G]);
    e.da = D[pa[2]];
    e.db = D[pb[2]];
  }
}

// 연결 끝 모양. 1: 반드시 하나, 01: 없거나 하나, 0n: 없거나 여럿, >: 화살표
function cap(kind, [x, y], [dx, dy]) {
  if (!kind) return '';
  const p = (a, b) => `${x + dx * a - dy * b} ${y + dy * a + dx * b}`, bar = a => `M${p(a, -5)}L${p(a, 5)}`;
  const ring = a => `<circle cx="${x + dx * a}" cy="${y + dy * a}" r="3.5"/>`;
  if (kind === '>') return `<path d="M${p(8, -4.5)}L${p(1, 0)}L${p(8, 4.5)}"/>`;
  if (kind === '1') return `<path d="${bar(6)}${bar(10)}"/>`;
  if (kind === '01') return `<path d="${bar(6)}"/>${ring(13)}`;
  return `<path d="M${p(0, -5)}L${p(10, 0)}L${p(0, 5)}"/>${ring(14)}`;
}

function draw(d) {
  d.nodes.forEach(size);
  route(d);
  const o = [], t = (c, x, y, s) => `<text${c && ` class="${c}"`} x="${+x.toFixed(1)}" y="${y}">${esc(s)}</text>`;
  for (const g of d.groups || []) o.push(`<rect class="dg-group${g.dash ? ' dg-group--dash' : ''}" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}"/>`);
  for (const e of d.edges) o.push(`<g class="dg-link" data-from="${e.a}" data-to="${e.b}"><path class="dg-edge${e.dash ? ' dg-edge--dash' : ''}" d="M${e.pts.map(p => p.join(' ')).join('L')}"/><g class="dg-end">${cap(e.ea, e.pts[0], e.da)}${cap(e.eb, e.pts[e.pts.length - 1], e.db)}</g></g>`);
  for (const n of d.nodes) {
    const a = [`<rect class="dg-box${n.alone ? ' dg-box--alone' : ''}" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}"/>`];
    if (n.rows) {
      a.push(t('dg-name', n.x + 10, n.y + 19, n.name), `<path class="dg-rule" d="M${n.x} ${n.y + 28}H${n.x + n.w}"/>`);
      n.rows.forEach((r, i) => {
        const y = n.y + 47 + i * 20;
        if (r[0]) a.push(t('dg-key', n.x + 10, y, r[0]));
        a.push(t('', n.x + n.nx, y, r[1]));
        if (r[2]) a.push(t('dg-type', n.x + n.tx, y, r[2]));
      });
      if (n.note) a.push(t('dg-type', n.x + 10, n.y + 47 + n.rows.length * 20, n.note));
    } else {
      a.push(t('dg-name', n.x + 12, n.y + 23, n.name));
      (n.sub || []).forEach((s, i) => a.push(t('dg-sub', n.x + 12, n.y + 43 + i * 19, s)));
    }
    o.push(`<g class="dg-node" data-id="${n.id}">${a.join('')}</g>`);
  }
  for (const g of d.groups || []) o.push(t('dg-label', g.x + 12, g.y + 22, g.name));
  for (const e of d.edges) if (e.label) {
    if (e.at) { o.push(t('dg-note', ...e.at, e.label)); continue; }
    let m = 0, at;
    e.pts.forEach((p, i) => { if (!i) return; const q = e.pts[i - 1], l = Math.abs(p[0] - q[0]) * 1.5 + Math.abs(p[1] - q[1]); if (l > m) { m = l; at = [q, p]; } });
    const flat = at[0][1] === at[1][1], x = (at[0][0] + at[1][0]) / 2, y = (at[0][1] + at[1][1]) / 2;
    o.push(`<text class="dg-note" x="${x + (flat ? 0 : 8)}" y="${flat ? y - 7 : y + 4}"${flat ? ' text-anchor="middle"' : ''}>${esc(e.label)}</text>`);
  }
  if (d.foot) o.push(t('dg-label', 8, d.h - 10, d.foot));
  return o.join('\n');
}

const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '');
const css = read('../components/diagram.css'), tokens = read('../tokens.css');
const value = k => tokens.match(new RegExp(`${k}:\\s*([^;]+);`))[1];
const own = css.split('/* /svg */')[0].split('들어간다 */')[1].replace(/var\((--[\w-]+)\)/g, (_, k) => value(k));
const font = '@import url("https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css");';
const pages = {};
for (const d of require('./data.js')) {
  const body = draw(d), open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.w} ${d.h}" class="dg" role="img" aria-label="${esc(d.alt)}"`;
  fs.writeFileSync(path.join(root, `images/diagrams/${d.id}.svg`), `${open} width="${d.w}" height="${d.h}">\n<style>${font}${own}</style>\n<rect width="100%" height="100%" fill="${value('--color-draft')}"/>\n${body}\n</svg>\n`);
  const p = path.join(root, d.page), s = pages[p] || (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''), nl = s.includes('\r\n') ? '\r\n' : '\n';
  const at = new RegExp(`<!--diagram:${d.id}-->[\\s\\S]*?<!--/diagram-->`);
  if (!at.test(s)) { console.log('자리 없음', d.id); continue; }
  const fig = `<!--diagram:${d.id}-->\n<figure class="figure"><div class="diagram" role="region" aria-label="${esc(d.title)}" tabindex="0">${open}>\n${body}\n</svg></div><figcaption>${esc(d.title)}. <a href="../images/diagrams/${d.id}.svg">크게 보기</a></figcaption></figure>\n<!--/diagram-->`;
  pages[p] = s.replace(at, () => fig.replace(/\n/g, nl));
}
for (const p in pages) fs.writeFileSync(p, pages[p]);
