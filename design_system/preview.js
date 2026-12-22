// 프로젝트 미리보기 (README 7장, 9장 preview). 대표작은 늘 펼쳐 두고, 나머지는 줄 끝 "미리보기 +"로 줄마다 따로 연다.
// 미리보기는 한 칸: 아래에 간소화한 구조도, 위에 실제 화면 한 장. 세로선을 옮겨 둘을 견준다.
// 화면은 칸 오른쪽 끝(화면 쪽)의 목록에 마우스를 올리거나 눌러서 넘긴다.
// 스크롤 때문에 마우스 밑으로 칸이 지나가는 것에는 반응하지 않는다.
(() => {
  const P = new URL('../images/projects/', document.currentScript.src).href; // 페이지 위치와 상관없이 이 파일 기준
  // shots: 실제 화면을 사용자 흐름 순서로 [파일, 설명], kind: phone(세로) / wide(가로), cols: 간소화한 구조 (왼쪽에서 오른쪽으로 단계)
  const DATA = {
    hawe: { name: 'HA`WE', kind: 'phone', shots: [['flow-1', '그룹 생성'], ['flow-2', '오늘의 미션'], ['flow-3', '잠긴 답'], ['flow-4', '미션 수행'], ['flow-5', '답 열람'], ['flow-6', '반응과 댓글']], cols: [['모바일 앱'], ['Spring Boot'], ['MySQL', 'S3', 'Lambda', 'Bedrock']] },
    pikcha: { name: 'Pik-Cha!', kind: 'wide', shots: [[4, '웨이팅 관리'], [1, '촬영 시작'], [2, '사진 촬영'], [5, '인화 관리']], cols: [['고객 단말', '부스 PC', '워커'], ['API Gateway'], ['Lambda'], ['DynamoDB', 'S3']] },
    ridely: { name: 'Ridely', kind: 'phone', shots: [[1, '주변 시설 검색'], [2, '관광지 보기'], [3, '코스 조건 입력'], [4, 'AI 코스 추천'], [5, '경유지 확인']], cols: [['Android 앱'], ['CloudFront'], ['Spring Boot'], ['PostGIS', 'LLM', '공공 API']] },
    watchman: { name: 'Watchman', kind: 'wide', shots: [[2, '공부 시작'], [3, '집중도 측정'], [4, '공부 통계 확인']], cols: [['MediaPipe', '웹 화면', 'WebRTC'], ['Spring Boot'], ['MySQL']] },
    tripic: { name: 'Tripic', kind: 'phone', shots: [[1, '여행 기록 확인']], cols: [['Flutter 앱'], ['Auth', 'Firestore', 'Storage', 'Maps']] },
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
    let lines = '', boxes = '';
    box.forEach((c, n) => {
      if (n) for (const a of box[n - 1]) for (const b of c) {
        if (!vert) { const m = (a.x + a.w + b.x) / 2; lines += `<path d="M${a.x + a.w} ${a.y + h / 2}H${m}V${b.y + h / 2}H${b.x}"/>`; }
        else { const m = (a.y + h + b.y) / 2; lines += `<path d="M${a.x + a.w / 2} ${a.y + h}V${m}H${b.x + b.w / 2}V${b.y}"/>`; }
      }
      for (const b of c) boxes += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${h}"/><text x="${b.x + b.w / 2}" y="${b.y + h / 2 + 5}">${b.t}</text>`;
    });
    return `<svg class="preview__plan preview__plan--${vert ? 'v' : 'h'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${lines}${boxes}</svg>`;
  };

  // ?focus=ax 에서는 #projects 자체가 섹션이다 (focus.js)
  const section = document.querySelector('#projects .section') || document.getElementById('projects');
  const rows = [...section.querySelectorAll('.feature, .line-item:not(.line-item--note)')];

  const items = [];
  rows.forEach(row => {
    const link = row.querySelector('a'), href = link.getAttribute('href'), key = href.match(/(\w+)\.html/)[1], d = DATA[key];
    const id = `preview-${key}`;
    const panel = el('div', 'preview', `
      <div class="preview__head">
        <a class="cta" href="${href}">${d.name} 자세히 보기<span aria-hidden="true">→</span></a>
      </div>
      <div class="preview__sheet preview__sheet--${d.kind}">
        ${plan(d.cols, false)}${plan(d.cols, true)}
        <span class="preview__tag preview__tag--plan" aria-hidden="true">구조</span>
        <div class="preview__shot"><div class="preview__stage"><div class="preview__screen preview__screen--${d.kind}">${d.shots.map(([file]) => `<img src="${P}${key}/${file}.png" alt="" loading="lazy" draggable="false">`).join('')}</div>
          <ol class="preview__steps">${d.shots.map(([, text], n) => `<li><button class="preview__step" type="button">${d.shots.length > 1 ? `${n + 1}. ` : ''}${text}</button></li>`).join('')}</ol></div><span class="preview__tag preview__tag--shot" aria-hidden="true">화면</span></div>
        <div class="preview__line" tabindex="0" role="slider" aria-label="${d.name} 화면과 구조 비교. 왼쪽은 실제 화면, 오른쪽은 구조" aria-valuemin="0" aria-valuemax="100"></div>
      </div>`);
    panel.id = id;
    row.after(panel);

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
    const line = sheet.querySelector('.preview__line'), list = sheet.querySelector('.preview__steps');
    // 자리(%)는 preview.css에 있다. --start: 처음 (앱 화면만 다 보임), --open: 목록까지 다 드러남 (맨 오른쪽)
    const spot = name => parseFloat(getComputedStyle(sheet).getPropertyValue(name));
    const inside = (el, e) => { const b = el.getBoundingClientRect(); return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom; };
    let cut = 0;
    const set = v => { cut = v; sheet.style.setProperty('--cut', `${v}%`); line.setAttribute('aria-valuenow', Math.round(v)); };
    const move = glide(set, spot('--start'));
    const at = e => { const b = sheet.getBoundingClientRect(); return clamp((e.clientX - b.left) / b.width * 100, 0, 100); };
    sheet.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' ? !moved : !sheet.hasPointerCapture(e.pointerId)) return;
      // 목록 자리에 들어오면 선이 맨 오른쪽까지 가서 목록을 드러낸다. 가리킨 화면으로 넘어간다
      if (e.pointerType === 'mouse' && inside(list, e)) {
        const n = steps.findIndex(b => inside(b, e));
        reveal();
        aim(n);
        return;
      }
      aim(-1);
      move(at(e));
    });
    // 터치: 칸을 누른 채 옆으로 끌면 선이 따라온다 (세로 스크롤은 그대로)
    sheet.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !e.target.closest('.preview__steps')) { sheet.setPointerCapture(e.pointerId); move(at(e)); } });
    line.addEventListener('keydown', e => {
      const d = { ArrowLeft: -10, ArrowRight: 10, Home: -100, End: 100 }[e.key];
      if (d === undefined) return;
      e.preventDefault(); move(clamp(cut + d, 0, 100));
    });

    // 목록: 고른 화면으로 제자리에서 바뀐다. 세로선은 맨 오른쪽으로 비켜 준다
    const shots = [...panel.querySelectorAll('.preview__screen img')], steps = [...panel.querySelectorAll('.preview__step')];
    let now = -1;
    const show = n => {
      if (n !== now) {
        now = n;
        shots.forEach((img, i) => { img.classList.toggle('is-on', i === n); });
        steps.forEach((b, i) => { if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      }
    };
    const reveal = () => move(spot('--open'));
    const pick = n => { aim(-1); show(n); reveal(); };
    // 마우스는 한 항목에 0.12초 머물고 세로선도 멈춘 다음에 바꾼다. 훑고 지나가면 바뀌지 않는다
    let aimed = -1, timer = 0;
    const settle = () => { if (Math.abs(cut - spot('--open')) > .5) timer = setTimeout(settle, 40); else show(aimed); };
    const aim = n => {
      if (n === aimed) return;
      aimed = n;
      clearTimeout(timer);
      if (n >= 0) timer = setTimeout(settle, 120);
    };
    sheet.addEventListener('pointerleave', () => aim(-1));
    steps.forEach((b, n) => {
      b.addEventListener('focus', reveal);
      b.addEventListener('click', () => pick(n));
    });
    show(0);
  });

  // 줄마다 따로 열고 닫는다. 높이가 펼쳐지고 접히며, 도중에 다시 누르면 그 자리에서 이어진다
  const zero = { height: 0, marginTop: 0, marginBottom: 0 };
  const size = p => { const c = getComputedStyle(p); return { height: c.height, marginTop: c.marginTop, marginBottom: c.marginBottom }; };
  const open = o => {
    const p = o.panel, on = o.toggle.getAttribute('aria-expanded') !== 'true', from = p.hidden ? zero : size(p);
    o.row.classList.toggle('is-open', on);
    o.toggle.setAttribute('aria-expanded', on);
    o.anim?.cancel();
    p.hidden = false;
    p.style.overflow = 'clip';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 시간과 곡선은 tokens.css의 --motion-open과 같다
    o.anim = p.animate([from, on ? size(p) : zero], { duration: still ? 0 : 250, easing: 'cubic-bezier(.3, 0, .2, 1)' });
    o.anim.onfinish = () => { o.anim = null; p.style.overflow = ''; p.hidden = !on; };
  };
  for (const o of items) {
    o.toggle.addEventListener('click', () => open(o));
    // 줄의 빈 곳을 눌러도 열고 닫는다. 이름(링크)은 상세 페이지로 간다
    o.row.addEventListener('click', e => { if (!e.target.closest('a, button')) open(o); });
  }
})();
