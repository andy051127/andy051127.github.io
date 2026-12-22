// 프로젝트 배너 (README 7장, 9장). 첫 화면과 같은 방식으로 조립한 "Projects" (?focus=ax 면 "AI Workflow", focus.js). 스크롤하면 경계선이 지나가며 도면이 완성본으로 채워진다.
(() => {
  const cv = document.querySelector('.section-banner__art');
  if (!cv) return;
  const word = document.documentElement.dataset.focus === 'ax' ? 'AI Workflow' : 'Projects';
  const A = Math.PI, NAME = [...word], T = 34, L = 100, GAP = 14, D = 52, m = T / 2, r = (L - T) / 2, R = L - m;
  // 글자 폭: W, w는 U 두 개를 이은 모양이라 넓다. j는 왼쪽 빈 곳만큼 당긴다
  const J = 44, size = c => ({ W: 162, w: 162, A: 140, l: T, I: T, ' ': 40 })[c] ?? L, lo = i => NAME[i] === 'j' ? J : 0, starts = [];
  NAME.reduce((p, c) => { if (c === 'j') p -= J; starts.push(p); return p + size(c) + GAP; }, 0);
  const at = i => starts[i], w = at(NAME.length - 1) + size(NAME[NAME.length - 1]);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, box = cv.parentElement;

  // 글자: 기준선 y=0, 폭 L, h 대문자 높이, x 소문자 높이, D 기준선 아래 길이
  function letter(g, c, h, x) {
    const pen = (f, t = T) => { g.lineWidth = t; g.beginPath(); f(); g.stroke(); };
    const bowl = (a, b) => pen(() => { g.moveTo(R, a); g.lineTo(R, -x + 50); g.arc(50, -x + 50, r, 0, A, true); g.lineTo(m, -50); g.arc(50, -50, r, A, 0, true); g.lineTo(R, b); });
    if (c === 'P') {
      const b = -h * .36;
      pen(() => { g.moveTo(m, 0); g.lineTo(m, -h); });
      pen(() => { g.moveTo(m, -h + m); g.lineTo(50, -h + m); g.arc(50, -h + 50, r, -A / 2, 0); g.lineTo(R, b - 50); g.arc(50, b - 50, r, 0, A / 2); g.lineTo(m, b - m); });
    }
    if (c === 'r') {
      pen(() => { g.moveTo(m, 0); g.lineTo(m, -x); });
      pen(() => { g.moveTo(m, -x + 51); g.arc(50, -x + 50, r, A, 0); g.lineTo(R, -x + 78); });
    }
    if (c === 'o') bowl(-x / 2, -x / 2);
    if (c === 'c') bowl(-x * .64, -x * .36);
    if (c === 'e') { const y = -x * .42; bowl(y, -x * .24); pen(() => { g.moveTo(m, y - T * .4); g.lineTo(L, y - T * .4); }, T * .8); }
    if (c === 'j') { pen(() => { g.moveTo(R, -x); g.lineTo(R, D - 50); g.arc(50, D - 50, r, 0, A / 2); g.lineTo(46, D - m); }); g.fillRect(R - m, -h, T, T); }
    if (c === 't') {
      pen(() => { g.moveTo(32, -h * .94); g.lineTo(32, -50); g.arc(65, -50, r, A, A / 2, true); g.lineTo(96, -m); });
      pen(() => { g.moveTo(0, -x + T * .4); g.lineTo(92, -x + T * .4); }, T * .8);
    }
    // 사선 글자는 획을 위아래로 늘려 그린 뒤 기준선과 윗선에서 잘라 끝을 수평으로 맞춘다
    const cut = (top, f, wide = 400) => { g.save(); g.beginPath(); g.rect(0, -top, wide, top); g.clip(); g.lineJoin = 'miter'; g.miterLimit = 20; f(); g.restore(); };
    const zig = (top, xs) => pen(() => xs.forEach((v, i) => { const y = i % 2 ? 0 : -top, o = i % 2 ? 60 : -60; i ? g.lineTo(v, y) : g.moveTo(v - (xs[1] - v) * 60 / top, y - 60); if (i === xs.length - 1) g.lineTo(v + (v - xs[i - 1]) * 60 / top, y + o); }), T * .9);
    if (c === 'W') cut(h, () => zig(h, [m + 4, 50, 83, 116, 162 - m]));
    if (c === 'w') cut(x, () => zig(x, [m + 4, 50, 83, 116, 162 - m]));
    if (c === 'k') {
      pen(() => { g.moveTo(m, 0); g.lineTo(m, -h); });
      cut(x, () => { pen(() => { g.moveTo(m, -x * .28); g.lineTo(L + 40, -x - 60); }); pen(() => { g.moveTo(m + 30, -x * .52); g.lineTo(L + 30, 60); }); }, L);
    }
    if (c === 'f') {
      pen(() => { g.moveTo(m, 0); g.lineTo(m, -h + 50); g.arc(50, -h + 50, r, A, -A / 2); g.lineTo(L - 10, -h + m); });
      pen(() => { g.moveTo(0, -x + T * .4); g.lineTo(L - 24, -x + T * .4); }, T * .8);
    }
    if (c === 'A') {
      cut(h, () => pen(() => { const s = 70 / h * 60; g.moveTo(m - s, 60); g.lineTo(70, -h); g.lineTo(140 - m + s, 60); }, T * .9));
      pen(() => { g.moveTo(30, -h * .3); g.lineTo(110, -h * .3); }, T * .8);
    }
    if (c === 'I') pen(() => { g.moveTo(m, 0); g.lineTo(m, -h); });
    if (c === 'l') pen(() => { g.moveTo(m, 0); g.lineTo(m, -h); });
    if (c === 's') {
      const y = -x / 2;
      pen(() => { g.moveTo(R, -x * .7); g.lineTo(R, -x + 50); g.arc(50, -x + 50, r, 0, A, true); g.lineTo(m, y - r); g.arc(50, y - r, r, A, A / 2, true); g.arc(50, y + r, r, -A / 2, 0); g.lineTo(R, -50); g.arc(50, -50, r, 0, A); g.lineTo(m, -x * .3); });
    }
  }

  // 완성본과 도면을 미리 그려 두고, 진행 정도(0~1)에 따라 잘라 합치는 함수를 돌려준다
  function draft(W, H) {
    const d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d'), css = getComputedStyle(cv);
    const ink = css.getPropertyValue('--color-ink').trim(), len = v => parseFloat(css.getPropertyValue(v));
    cv.width = W * d; cv.height = H * d;
    // 글자는 본문 왼쪽 선에서 시작한다. 넓은 화면에서는 오른쪽을 비워 둔다
    const small = W <= 640, inner = Math.min(W, len('--layout-max')) - len('--layout-pad') * 2, left = (W - inner) / 2;
    const k = (small ? inner - 18 : inner * .68) / w, off = small ? 12 : 24;
    const h = Math.min((H - off * 3.2) / k - D, 330), x = Math.max(h * .7, 136), base = Math.round(off * 1.7 + h * k);
    const sheet = () => { const c = document.createElement('canvas'); c.width = W * d; c.height = H * d; return c.getContext('2d'); };
    const s = sheet(); s.strokeStyle = s.fillStyle = ink; s.setTransform(d * k, 0, 0, d * k, d * left, d * base);
    NAME.forEach((c, i) => { s.save(); s.translate(at(i), 0); letter(s, c, h, x); s.restore(); });
    // 외곽선: 조금 부풀린 모양에서 원래 모양을 뺀다
    const q = sheet();
    for (let i = 0; i < 16; i++) q.drawImage(s.canvas, Math.cos(i * A / 8) * 1.4 * d, Math.sin(i * A / 8) * 1.4 * d);
    q.globalCompositeOperation = 'destination-out'; q.drawImage(s.canvas, 0, 0); q.globalCompositeOperation = 'source-over';
    q.setTransform(d, 0, 0, d, 0, 0); q.strokeStyle = ink; q.lineWidth = 1;
    const px = v => Math.round(v) + .5, X = v => left + v * k, Y = v => base - v * k;
    const line = (a, b, c, e) => { q.beginPath(); q.moveTo(a, b); q.lineTo(c, e); q.stroke(); };
    // 보조선
    q.globalAlpha = .28;
    for (const y of [0, 50, x / 2, x - 50, x, h, -D]) line(0, px(Y(y)), W, px(Y(y)));
    q.setLineDash([10, 4, 2, 4]);
    NAME.forEach((c, i) => { if (c !== ' ') for (const v of [lo(i), size(c)]) line(px(X(at(i) + v)), px(Y(h) - off * 1.3), px(X(at(i) + v)), px(Y(-D) + off * .6)); });
    q.setLineDash([]);
    const centers = { P: [h - 50], r: [x - 50], o: [x - 50, 50], j: [50 - D], e: [x - 50, 50], c: [x - 50, 50], t: [], s: [x - 50, 50], k: [], f: [h - 50], l: [], W: [], w: [], A: [], I: [], ' ': [] };
        NAME.forEach((c, i) => { for (const y of centers[c]) for (const a of [50, 50 - T]) { q.beginPath(); q.arc(X(at(i) + 50), Y(y), a * k, 0, 2 * A); q.stroke(); } });
    // 치수선: 양 끝에 사선 눈금
    q.globalAlpha = 1; const t = small ? 3 : 5;
    const dim = (...p) => { const [a, b, c, e] = p.map(px); line(a, b, c, e); for (const [u, v] of [[a, b], [c, e]]) line(u - t, v + t, u + t, v - t); };
    NAME.forEach((c, i) => c !== ' ' && dim(X(at(i) + lo(i)), Y(h) - off * .8, X(at(i) + size(c)), Y(h) - off * .8));
    dim(X(w) + off * .6, Y(0), X(w) + off * .6, Y(x));
    if (!small) dim(X(w) + off * 1.4, Y(0), X(w) + off * 1.4, Y(h));

    const start = left / 2, end = X(w) + off * (small ? .3 : 2.4);
    return p => {
      const c = p > 0 ? Math.round((start + (end - start) * p) * d) : 0;
      g.clearRect(0, 0, W * d, H * d);
      if (c) g.drawImage(s.canvas, 0, 0, c, H * d, 0, 0, c, H * d);
      g.drawImage(q.canvas, c, 0, W * d - c, H * d, c, 0, W * d - c, H * d);
      if (c) { g.fillStyle = ink; g.fillRect(c - d, 0, 2 * d, H * d); }
    };
  }

  // 배너 아랫선이 화면 아래에서 올라오는 동안 채워지고, 메뉴로 이동해 멈추는 위치에서는 항상 다 채워져 있다
  const progress = () => {
    if (still) return 1;
    const b = box.getBoundingClientRect(), v = innerHeight, done = Math.max(v * .59, 110 + b.height), from = Math.max(v * .95, done + v * .2);
    return Math.max(0, Math.min(1, (from - b.bottom) / (from - done)));
  };
  let paint, raf = 0, last = -1;
  const show = () => { raf = 0; const p = progress(); if (paint && p !== last) paint(last = p); };
  new ResizeObserver(() => { const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; paint = draft(W, H); last = -1; show(); }).observe(box);
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(show); }, { passive: true });
})();
