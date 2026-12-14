// 첫 화면 배너 (README 7장, 9장). 경계선 왼쪽은 완성된 이름, 오른쪽은 조립 도면과 치수선.
// 배너는 화면에 붙어 있고, 스크롤하는 동안 경계선이 왼쪽에서 오른쪽 끝까지 지나간 뒤에 아래로 내려간다.
(() => {
  const A = Math.PI, NAME = [...'Chanhee'], T = 34, L = 100, GAP = 14, w = 7 * L + 6 * GAP, m = T / 2, r = (L - T) / 2, R = L - m;
  const INFO = ['김찬희', 'Backend Developer', 'Cloud Engineer', 'AI/AX Engineer'], FONT = s => `700 ${s}px "SUIT Variable"`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pen = (g, t, f) => { g.lineWidth = t; g.beginPath(); f(); g.stroke(); };
  // 글자: 기준선 y=0, 폭 L, h 대문자 높이, x 소문자 높이
  function letter(g, c, h, x) {
    const stem = (X, H) => pen(g, T, () => { g.moveTo(X, 0); g.lineTo(X, -H); });
    const bowl = (top, from, to) => pen(g, T, () => { g.moveTo(R, from); g.lineTo(R, -top + 50); g.arc(50, -top + 50, r, 0, A, true); g.lineTo(m, -50); g.arc(50, -50, r, A, 0, true); g.lineTo(R, to); });
    const arch = () => pen(g, T, () => { g.moveTo(m, -x + 51); g.arc(50, -x + 50, r, A, 0); g.lineTo(R, 0); });
    if (c === 'C') bowl(h, -h * .68, -h * .32);
    if (c === 'h') { stem(m, h); arch(); }
    if (c === 'n') { stem(m, x); arch(); }
    if (c === 'a') { bowl(x, -x / 2, -x / 2); stem(R, x); }
    if (c === 'e') { const y = -x * .42; bowl(x, y, -x * .24); pen(g, T * .8, () => { g.moveTo(m, y - T * .4); g.lineTo(L, y - T * .4); }); }
  }
  function draft(cv, W, H) {
    const d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d'); cv.width = W * d; cv.height = H * d;
    const small = W <= 640, css = getComputedStyle(cv), ink = css.getPropertyValue('--color-ink').trim(), len = v => parseFloat(css.getPropertyValue(v));
    // 폭은 본문 틀(.container)과 같다. 오른쪽 치수선 간격 side는 남는 여백에 맞춘다
    const wide = Math.min(W, len('--layout-max')) - len('--layout-pad') * 2, k = wide / w, left = Math.round((W - wide) / 2), off = small ? 14 : 30, side = Math.min(off, left / 2 - 3);
    // 아래 글자: 넓으면 한 줄로 이름 양 끝에 맞추고, 좁으면 왼쪽에 맞춰 네 줄로 쌓는다
    g.font = FONT(100); const size = small ? wide * .042 : wide / (INFO.reduce((n, v) => n + g.measureText(v).width, 0) / 100 + 4.8);
    g.font = FONT(size); const wid = INFO.map(v => g.measureText(v).width), gap = (wide - wid.reduce((a, b) => a + b)) / 3, lead = size * 1.7;
    const drop = small ? 44 : 36 + size, below = off + drop + (small ? lead * 3 : 0);
    const h = Math.min((H - below - off * 2) * (small ? .55 : .8) / k, small ? 560 : 460), x = h * .7, base = Math.round((H + h * k + off - below) / 2);
    const first = base + off + drop, info = INFO.map((v, i) => ({ v, w: wid[i], x: small ? left : left + wid.slice(0, i).reduce((a, b) => a + b, 0) + gap * i, y: Math.round(first + (small ? lead * i : 0)) }));
    const sheet = () => { const c = document.createElement('canvas'); c.width = W * d; c.height = H * d; return c.getContext('2d'); };
    const s = sheet(); s.strokeStyle = ink; s.setTransform(d * k, 0, 0, d * k, d * left, d * base);
    for (const c of NAME) { letter(s, c, h, x); s.translate(L + GAP, 0); }
    // 외곽선: 조금 부풀린 모양에서 원래 모양을 뺀다
    const outline = (src, o) => { const c = sheet(); for (let i = 0; i < 16; i++) c.drawImage(src, Math.cos(i * A / 8) * o * d, Math.sin(i * A / 8) * o * d); c.globalCompositeOperation = 'destination-out'; c.drawImage(src, 0, 0); return c.canvas; };
    const solid = s.canvas, n = sheet(); n.setTransform(d, 0, 0, d, 0, 0); n.fillStyle = ink; n.font = FONT(size);
    for (const t of info) n.fillText(t.v, t.x, t.y);
    const q = sheet(); q.drawImage(outline(solid, 1.4), 0, 0); q.drawImage(outline(n.canvas, .8), 0, 0);
    s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(n.canvas, 0, 0);
    q.setTransform(d, 0, 0, d, 0, 0); q.strokeStyle = ink; q.lineWidth = 1;
    const px = v => Math.round(v) + .5, X = v => left + v * k, Y = v => base - v * k;
    const line = (a, b, c, e) => { q.beginPath(); q.moveTo(a, b); q.lineTo(c, e); q.stroke(); };
    // 보조선
    q.globalAlpha = .28;
    for (const y of [0, 50, x * .42, x - 50, x, h]) line(0, px(Y(y)), W, px(Y(y)));
    for (const y of new Set(info.map(t => t.y))) for (const v of [0, size * .72]) line(0, px(y - v), W, px(y - v));
    q.setLineDash([10, 4, 2, 4]);
    NAME.forEach((c, i) => { for (const v of [0, L]) line(px(X(i * (L + GAP) + v)), px(Y(h) - off * 1.6), px(X(i * (L + GAP) + v)), px(Y(0) + off * 1.5)); });
    for (const t of info) for (const v of small ? [] : [t.x, t.x + t.w]) line(px(v), px(t.y - size * 1.25), px(v), px(t.y + size * .7));
    q.setLineDash([]);
    NAME.forEach((c, i) => { for (const y of [(c === 'C' ? h : x) - 50, ...('Cae'.includes(c) ? [50] : [])]) for (const rad of [50, 50 - T]) { q.beginPath(); q.arc(X(i * (L + GAP) + 50), Y(y), rad * k, 0, 2 * A); q.stroke(); } });
    // 치수선: 양 끝에 사선 눈금
    q.globalAlpha = 1; const t = small ? 3 : 5;
    const dim = (a, b, c, e) => { a = px(a); b = px(b); c = px(c); e = px(e); line(a, b, c, e); for (const [u, v] of [[a, b], [c, e]]) line(u - t, v + t, u + t, v - t); };
    NAME.forEach((c, i) => dim(X(i * (L + GAP)), Y(h) - off, X(i * (L + GAP) + L), Y(h) - off));
    dim(X(0), Y(0) + off, X(w), Y(0) + off);
    dim(X(w) + side, Y(0), X(w) + side, Y(x)); dim(X(w) + side * 2, Y(0), X(w) + side * 2, Y(h));
    const plan = q.canvas;
    const show = at => {
      const c = Math.round(Math.max(0, Math.min(W, at)) * d);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W * d, H * d);
      if (c > 0) g.drawImage(solid, 0, 0, c, H * d, 0, 0, c, H * d);
      if (c < W * d) g.drawImage(plan, c, 0, W * d - c, H * d, c, 0, W * d - c, H * d);
      g.fillStyle = ink; g.fillRect(c - d, 0, 2 * d, H * d);
    };
    // 진행 정도(0~1): 0이면 경계선이 왼쪽 여백 가운데, 1이면 오른쪽 여백 가운데
    return p => show(left / 2 + (W - left) * p);
  }
  document.fonts.load(FONT(28), INFO.join('')).finally(() => document.querySelectorAll('.banner__art').forEach(cv => {
    const box = cv.parentElement; let paint, raf = 0, last = -1;
    // 캔버스가 붙어 있는 동안(배너 높이 - 캔버스 높이) 스크롤한 만큼 진행한다
    const progress = () => {
      if (still) return 1;
      const top = parseFloat(getComputedStyle(cv).top) || 0, run = box.offsetHeight - cv.offsetHeight;
      return run > 0 ? Math.max(0, Math.min(1, (top - box.getBoundingClientRect().top) / run)) : 1;
    };
    const show = () => { raf = 0; const p = progress(); if (paint && p !== last) paint(last = p); };
    new ResizeObserver(() => { const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; paint = draft(cv, W, H); last = -1; show(); }).observe(cv);
    addEventListener('scroll', () => { raf ||= requestAnimationFrame(show); }, { passive: true });
  }));
})();
