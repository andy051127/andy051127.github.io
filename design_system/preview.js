// 프로젝트 미리보기 (README 7장, 9장 preview). 대표작은 늘 펼쳐 두고, 나머지는 줄 끝 "미리보기 +"로 줄마다 따로 연다.
// 미리보기는 한 칸: 아래에 간소화한 구조도, 위에 원통에 붙어 천천히 도는 실제 화면. 세로선을 옮겨 둘을 견준다.
// 스크롤 때문에 마우스 밑으로 칸이 지나가는 것에는 반응하지 않는다.
(() => {
  const P = new URL('../images/projects/', document.currentScript.src).href; // 페이지 위치와 상관없이 이 파일 기준
  // shots: 실제 화면 (원통 둘레에 붙어 천천히 돈다), kind: phone(세로) / wide(가로), cols: 간소화한 구조 (왼쪽에서 오른쪽으로 단계)
  const DATA = {
    hawe: { name: 'HA`WE', kind: 'phone', shots: [1, 2, 3, 4, 5].map(n => `${P}hawe/${n}.png`), cols: [['모바일 앱'], ['Spring Boot'], ['MySQL', 'S3', 'Lambda', 'Bedrock']] },
    pikcha: { name: 'Pik-Cha!', kind: 'wide', shots: [1, 2, 3, 4, 5].map(n => `${P}pikcha/${n}.png`), cols: [['손님 폰', '부스 PC', '워커'], ['API Gateway'], ['Lambda'], ['DynamoDB', 'S3']] },
    ridely: { name: 'Ridely', kind: 'phone', shots: [1, 2, 3, 4, 5].map(n => `${P}ridely/${n}.png`), cols: [['Android 앱'], ['CloudFront'], ['Spring Boot'], ['PostGIS', 'LLM', '공공 API']] },
    watchman: { name: 'Watchman', kind: 'wide', shots: [1, 2, 3, 4, 5, 6].map(n => `${P}watchman/${n}.png`), cols: [['MediaPipe', '웹 화면', 'WebRTC'], ['Spring Boot'], ['MySQL']] },
    tripic: { name: 'Tripic', kind: 'phone', shots: [`${P}tripic/1.png`], cols: [['Flutter 앱'], ['Auth', 'Firestore', 'Storage', 'Maps']] },
  };
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 스크롤로 요소가 마우스 밑을 지나간 것과 사람이 마우스를 움직인 것을 구분한다
  let sx = NaN, sy = NaN, moved = false;
  addEventListener('pointermove', e => { moved = !isNaN(sx) && (e.screenX !== sx || e.screenY !== sy); sx = e.screenX; sy = e.screenY; }, true);

  // 값 하나를 목표로 부드럽게 옮긴다
  const glide = (set, v) => {
    let x = v, to = v, raf = 0;
    const tick = () => { raf = 0; x = still || Math.abs(to - x) < .05 ? to : x + (to - x) * .16; set(x); if (x !== to) raf = requestAnimationFrame(tick); };
    set(v);
    return n => { to = n; raf ||= requestAnimationFrame(tick); };
  };

  // 간소화한 구조도: 단계마다 상자를 나란히 두고, 앞 단계의 모든 상자와 꺾은선으로 잇는다.
  // 처음 보일 때 선이 그려지고, 세로선이 지나가는 상자는 반전되며 그 상자에 이어진 선만 남는다.
  // 넓은 화면은 왼쪽에서 오른쪽으로(960x400), 좁은 화면은 위에서 아래로(420x520) 흐른다
  const plan = (cols, vert) => {
    const W = vert ? 420 : 960, H = vert ? 520 : 400, h = vert ? 44 : 52, k = cols.length;
    const box = [];
    if (!vert) {
      const gap = 64, w = Math.min(160, (W - 80 - gap * (k - 1)) / k), x0 = (W - (w * k + gap * (k - 1))) / 2;
      cols.forEach((c, n) => {
        const step = Math.min(84, (H - 64 - h) / Math.max(c.length - 1, 1));
        box.push(c.map((t, j) => ({ t, w, x: x0 + n * (w + gap), y: H / 2 + (j - (c.length - 1) / 2) * step - h / 2 })));
      });
    } else {
      const step = Math.min(132, (H - 48 - h) / Math.max(k - 1, 1)), y0 = (H - (step * (k - 1) + h)) / 2;
      cols.forEach((c, n) => {
        const g = 12, w = Math.min(150, (W - 32 - g * (c.length - 1)) / c.length), x0 = (W - (w * c.length + g * (c.length - 1))) / 2;
        box.push(c.map((t, j) => ({ t, w, x: x0 + j * (w + g), y: y0 + n * step })));
      });
    }
    // 선마다 앞뒤 상자 번호(data-a, data-b)를 달고, 그 위로 작은 점(요청)이 앞 단계에서 뒤 단계로 흐른다
    let lines = '', dots = '', boxes = '', k2 = 0;
    box.forEach((c, n) => {
      if (n) box[n - 1].forEach((a, i) => c.forEach((b, j) => {
        const d = !vert ? (m => `M${a.x + a.w} ${a.y + h / 2}H${m}V${b.y + h / 2}H${b.x}`)((a.x + a.w + b.x) / 2)
          : (m => `M${a.x + a.w / 2} ${a.y + h}V${m}H${b.x + b.w / 2}V${b.y}`)((a.y + h + b.y) / 2);
        lines += `<path d="${d}" pathLength="1" style="--n:${n}" data-a="${n - 1}-${i}" data-b="${n}-${j}"/>`;
        if (!still) dots += `<circle r="3.5" data-a="${n - 1}-${i}" data-b="${n}-${j}"><animateMotion dur="2.4s" begin="${-(k2++ * .55) % 2.4}s" repeatCount="indefinite" path="${d}"/></circle>`;
      }));
      c.forEach((b, j) => { boxes += `<g data-id="${n}-${j}" style="--n:${n}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${h}"/><text x="${b.x + b.w / 2}" y="${b.y + h / 2 + 5}">${b.t}</text></g>`; });
    });
    return `<svg class="preview__plan preview__plan--${vert ? 'v' : 'h'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${lines}<g class="preview__dots">${dots}</g>${boxes}</svg>`;
  };

  // 화면 원통: 화면들을 세로 원통의 바깥 둘레에 붙이고 천천히 돌린다. 앞쪽은 원래 크기, 옆으로 갈수록
  // 뒤로 휘어 작아지고 흐려진다. 원통 지름은 칸 폭쯤이 되도록 장 수를 반복해 맞춘다
  const rings = [];
  const SPEED = 36; // 앞면이 1초에 움직이는 거리(px). 오른쪽으로
  const cylinder = (shot, srcs, kind) => {
    const ring = el('div', 'preview__ring'), count = el('span', 'preview__count');
    count.setAttribute('aria-hidden', 'true');
    const stage = el('div', 'preview__stage'); stage.append(ring);
    shot.prepend(stage); shot.append(count);
    const o = { ring, count, len: srcs.length, cards: [], a: 0, r: 0, step: 0, on: false, front: -1 };
    const build = () => {
      const pad = parseFloat(getComputedStyle(shot).paddingTop) || 0, W = shot.clientWidth, H = shot.clientHeight - pad * 2;
      if (!W || H <= 0) return;
      const w = H * (kind === 'phone' ? .46 : 1.6), gap = w * .18;
      let n = Math.max(srcs.length, Math.ceil(Math.PI * W * 1.1 / (w + gap)));
      if (n < 6) n = 6;
      o.r = n * (w + gap) / (2 * Math.PI); o.step = 2 * Math.PI / n;
      ring.replaceChildren(...Array.from({ length: n }, (_, i) => {
        const img = el('img'); img.src = srcs[(n - i) % n % srcs.length]; // 오른쪽으로 돌 때 01, 02, 03 순서로 앞에 온다 img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        img.style.cssText = `width:${w}px;height:${H}px;margin-left:${-w / 2}px;top:${pad}px`;
        return img;
      }));
      o.cards = [...ring.children];
      ring.style.transform = `translateZ(${-o.r}px)`;
      draw(o);
    };
    new ResizeObserver(build).observe(shot);
    new IntersectionObserver(([e]) => { o.on = e.isIntersecting; if (o.on) wake(); }).observe(shot);
    rings.push(o);
  };
  const draw = o => {
    const n = o.cards.length, front = ((Math.round(-o.a / o.step) % n) + n) % n;
    o.cards.forEach((c, i) => {
      const t = i * o.step + o.a, cos = Math.cos(t);
      c.style.transform = `rotateY(${t}rad) translateZ(${o.r}px)`;
      // 옆으로 돌아갈수록 어두워지며 흐려지고, 뒤쪽은 보이지 않는다
      c.style.opacity = clamp((cos - .05) / .5, 0, 1);
      c.style.filter = `brightness(${(.6 + .4 * clamp(cos, 0, 1) ** 2).toFixed(3)})`;
    });
    // 가장 앞의 화면: 잉크 테두리, 아래에 몇 번째 화면인지 (앞 화면을 따라 바뀐다)
    if (front !== o.front) {
      o.cards[o.front]?.classList.remove('is-front'); o.cards[front].classList.add('is-front'); o.front = front;
      o.count.textContent = `${String((n - front) % n % o.len + 1).padStart(2, '0')} / ${String(o.len).padStart(2, '0')}`;
    }
  };
  // 평소에는 천천히 돌고(SPEED), 스크롤하면 그만큼 밀렸다가 1초쯤에 걸쳐 원래 속도로 돌아온다
  let last = 0, raf = 0, kick = 0, lastY = scrollY;
  addEventListener('scroll', () => { kick = clamp(kick + (scrollY - lastY) * 6, -1600, 1600); lastY = scrollY; wake(); }, { passive: true });
  const spin = now => {
    raf = 0;
    const dt = Math.min((now - (last || now)) / 1000, .1); last = now;
    kick *= Math.exp(-dt / .35);
    let busy = false;
    for (const o of rings) if (o.on && o.cards.length && o.ring.offsetParent) { o.a += (SPEED + Math.abs(kick)) / o.r * dt; draw(o); busy = true; }
    if (busy) raf = requestAnimationFrame(spin); else last = 0;
  };
  const wake = () => { if (!still) raf ||= requestAnimationFrame(spin); };

  const section = document.querySelector('#projects .section');
  const rows = [...section.querySelectorAll('.feature, .line-item:not(.line-item--note)')];

  const items = [];
  rows.forEach(row => {
    const link = row.querySelector('a'), href = link.getAttribute('href'), key = href.match(/(\w+)\.html/)[1], d = DATA[key];
    const id = `preview-${key}`;
    const panel = el('div', 'preview', `
      <div class="preview__head">
        <a class="preview__cta" href="${href}">${d.name} 자세히 보기<span aria-hidden="true">→</span></a>
      </div>
      <div class="preview__sheet" tabindex="0" role="slider" aria-label="${d.name} 화면과 구조 비교. 왼쪽은 실제 화면, 오른쪽은 구조" aria-valuemin="0" aria-valuemax="100">
        ${plan(d.cols, false)}${plan(d.cols, true)}
        <span class="preview__tag preview__tag--plan" aria-hidden="true">구조</span>
        <div class="preview__shot preview__shot--${d.kind}"><span class="preview__tag preview__tag--shot" aria-hidden="true">화면</span></div>
        <div class="preview__line" aria-hidden="true"></div>
      </div>`);
    panel.id = id;
    row.after(panel);
    cylinder(panel.querySelector('.preview__shot'), d.shots, d.kind);

    // 대표작이 아닌 줄: 끝에 "미리보기 +" 버튼, 처음에는 닫혀 있다
    if (!row.classList.contains('feature')) {
      row.classList.add('preview-row');
      const toggle = el('button', 'preview-toggle', '<span class="preview-toggle__text">미리보기</span><span class="preview-toggle__sign" aria-hidden="true"></span>');
      toggle.type = 'button';
      toggle.setAttribute('aria-controls', id);
      toggle.setAttribute('aria-expanded', false);
      toggle.setAttribute('aria-label', `${d.name} 미리보기`);
      row.append(toggle);
      panel.hidden = true;
      items.push({ row, toggle, panel });
    }

    // 선 위치(%)를 옮긴다. 화면은 선 왼쪽까지만 보인다
    const sheet = panel.querySelector('.preview__sheet');
    let cut = 50;
    // 세로선이 지나가는 상자를 찾아 반전하고, 그 상자에 이어진 선만 진하게 남긴다
    const scan = v => {
      const svg = [...sheet.querySelectorAll('.preview__plan')].find(g => g.getBoundingClientRect().width);
      if (!svg) return;
      const b = sheet.getBoundingClientRect(), x = b.left + b.width * v / 100, on = new Set();
      for (const g of svg.querySelectorAll('g[data-id]')) {
        const r = g.getBoundingClientRect(), hit = r.left <= x && x <= r.right;
        g.classList.toggle('is-on', hit); if (hit) on.add(g.dataset.id);
      }
      for (const p of svg.querySelectorAll('[data-a]')) p.classList.toggle('is-on', on.has(p.dataset.a) || on.has(p.dataset.b));
      svg.classList.toggle('is-focus', on.size > 0);
    };
    const set = v => { cut = v; sheet.style.setProperty('--cut', `${v}%`); sheet.setAttribute('aria-valuenow', Math.round(v)); scan(v); };
    // 처음 보일 때 구조도를 그린다 (선이 그려지고 상자가 단계 순서로 나타난다)
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { sheet.classList.add('is-drawn'); io.disconnect(); } }, { threshold: .3 }).observe(sheet);
    new ResizeObserver(() => scan(cut)).observe(sheet);
    const move = glide(set, 50);
    const at = e => { const b = sheet.getBoundingClientRect(); return clamp((e.clientX - b.left) / b.width * 100, 0, 100); };
    sheet.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' ? !moved : !sheet.hasPointerCapture(e.pointerId)) return;
      move(at(e));
    });
    // 터치: 칸을 누른 채 옆으로 끌면 선이 따라온다 (세로 스크롤은 그대로)
    sheet.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { sheet.setPointerCapture(e.pointerId); move(at(e)); } });
    sheet.addEventListener('keydown', e => {
      const d = { ArrowLeft: -10, ArrowRight: 10, Home: -100, End: 100 }[e.key];
      if (d === undefined) return;
      e.preventDefault(); move(clamp(cut + d, 0, 100));
    });
  });

  // 줄마다 따로 열고 닫는다
  const open = o => {
    const on = o.panel.hidden;
    o.row.classList.toggle('is-open', on);
    o.toggle.setAttribute('aria-expanded', on);
    o.panel.hidden = !on;
    if (on) wake();
  };
  for (const o of items) {
    o.toggle.addEventListener('click', () => open(o));
    // 줄의 빈 곳을 눌러도 열고 닫는다. 이름(링크)은 상세 페이지로 간다
    o.row.addEventListener('click', e => { if (!e.target.closest('a, button')) open(o); });
  }
})();
