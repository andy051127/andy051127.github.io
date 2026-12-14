// 시안 7가지. 주소의 ?on=1,4,5 로 켤 번호를 고른다 (없으면 모두 켬)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seen = (node, run, ratio = .4) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); run(); } }, { threshold: ratio }); o.observe(node); };
// 값 하나를 목표로 부드럽게 옮긴다
const glide = (set, v = 0) => { let x = v, to = v, raf = 0; const tick = () => { raf = 0; x = still || Math.abs(to - x) < .05 ? to : x + (to - x) * .16; set(x); if (x !== to) raf = requestAnimationFrame(tick); }; set(v); return n => { to = n; raf ||= requestAnimationFrame(tick); }; };

const LIST = [
  [1, '사진 전환', '#about', '사진에 올리면 둥근 렌즈 안에 원본이 보이고, 누르면 전체가 전환됩니다.'],
  [3, '배선도', '#stack', '기술이나 프로젝트를 누르면 연결이 보입니다. 다시 누르거나 빈 곳을 누르면 지워집니다.'],
  [4, '프로젝트 투시', '#projects', '아래에서 A와 B를 바꿔 가며 스크롤해 보세요.'],
  [5, '공정표', '#history', '연도나 눈금자를 누르면 그 시기로 이동합니다.'],
  [6, '조립 순서', '#workflow', '단계를 눌러 보세요. 문서는 움직이지 않고 내용만 바뀝니다.'],
  [8, '스택과 활동 나란히', '#stack', '기술 스택을 줄여 왼쪽에, 활동 내역을 오른쪽에 둡니다. 켜면 3번 배선도는 들어갈 자리가 없어 꺼집니다.'],
];
// 스크롤 때문에 요소가 마우스 밑으로 지나간 것과, 사람이 마우스를 움직인 것을 구분한다
let sx = NaN, sy = NaN, moved = false;
addEventListener('pointermove', e => { moved = !isNaN(sx) && (e.screenX !== sx || e.screenY !== sy); sx = e.screenX; sy = e.screenY; }, true);
const q = new URLSearchParams(location.search), on = new Set(q.has('on') ? q.get('on').split(',').filter(Boolean).map(Number).filter(n => LIST.some(v => v[0] === n)) : LIST.map(v => v[0]));
const four = q.get('four') === 'b' ? 'b' : 'a';
if (on.has(8)) on.delete(3); // 3번 배선도와 8번은 같은 자리를 쓴다
for (const n of on) document.body.classList.add(`on-${n}`);

const run = {
  // 8. 기술 스택을 줄여 왼쪽, 활동 내역을 오른쪽에 둔다. 자격증은 스택 아래로
  8() {
    const stack = $('#stack'), records = $('.records'), wrap = el('div', 'section p8'), left = el('div', 'p8__left');
    stack.before(wrap); stack.classList.remove('section');
    left.append(stack, $('#certifications')); wrap.append(left, $('#history')); records.remove();
  },

  // 1. 지금 사진과 원본 사진. 올리면 렌즈, 누르면 누른 자리부터 점으로 번지며 전환
  1() {
    const img = $('.about__photo'), box = el('button', 'p1'), cv = el('canvas'), ctx = cv.getContext('2d'), color = new Image();
    box.type = 'button'; box.setAttribute('aria-label', '원본 사진으로 전환'); box.setAttribute('aria-pressed', 'false');
    img.before(box); box.append(img, cv); color.src = 'profile-color.jpg';
    const CELL = 3, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // 4x4 Bayer 순서
    let W = 0, H = 0, full = false, wave = null, p = [0, 0], r = 0, want = 0, armed = true, raf = 0;
    const paint = () => {
      const d = devicePixelRatio, far = Math.hypot(W, H);
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
      if (full && !wave && r < 1) { cover(); return; }
      if (!full && !wave && r < 1) return;
      ctx.save(); ctx.beginPath();
      const w = wave ? wave.t * (far + 70) : 0;
      for (let y = 0, j = 0; y < H; y += CELL, j++) for (let x = 0, i = 0; x < W; x += CELL, i++) {
        const n = B[(j & 3) * 4 + (i & 3)] / 16; let c = full;
        if (wave) { const D = Math.hypot(x - wave.x, y - wave.y); c = D + n * 70 < w ? full : !full; }
        else if (Math.hypot(x - p[0], y - p[1]) + n * 14 < r) c = !c;
        if (c) ctx.rect(x, y, CELL, CELL);
      }
      ctx.clip(); cover(); ctx.restore();
    };
    const cover = () => { const s = Math.max(W / 596, H / 745), w = 596 * s, h = 745 * s; ctx.drawImage(color, (W - w) / 2, (H - h) / 2, w, h); };
    const tick = () => {
      raf = 0; r = still || Math.abs(want - r) < .5 ? want : r + (want - r) * .22;
      if (wave && (wave.t = (performance.now() - wave.at) / 520) >= 1) wave = null;
      paint(); if (wave || r !== want) kick();
    };
    const kick = () => raf ||= requestAnimationFrame(tick);
    const at = e => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !armed || !moved && !want) return; p = at(e); want = W * .25; kick(); });
    box.addEventListener('pointerleave', () => { want = 0; armed = true; kick(); });
    box.addEventListener('click', e => {
      const [x, y] = e.detail ? at(e) : [W / 2, H / 2];
      full = !full; box.setAttribute('aria-pressed', full); want = r = 0; armed = false; // 전환한 직후에는 렌즈를 다시 열지 않는다
      wave = still ? null : { x, y, t: 0, at: performance.now() }; kick();
    });
    new ResizeObserver(() => { W = box.clientWidth; H = box.clientHeight; cv.width = W * devicePixelRatio; cv.height = H * devicePixelRatio; paint(); }).observe(box);
    color.onload = paint;
  },

  // 3. 기술에서 프로젝트로 이어지는 배선
  3() {
    const P = { hawe: ['HA`WE', '2026.09 ~ 2026.12'], pikcha: ['Pik-Cha!', '2026.08 ~ 2026.11'], ridely: ['Ridely', '2026.07'], watchman: ['Watchman', '2026.03 ~ 2026.07'], workflow: ['개발 워크플로', '에이전트 협업'] };
    const USE = {
      hawe: 'Java,Spring Boot,Spring Security,JWT,MyBatis,Python,FastAPI,AWS Lambda,S3,EC2,RDS,MySQL,MariaDB,Flyway,LLM API,Tool use,CLIP,ONNX Runtime,TFLite,GitHub Actions,Docker',
      pikcha: 'Python,FastAPI,AWS Lambda,API Gateway,S3,DynamoDB', ridely: 'Java,Spring Boot,MyBatis,EC2,RDS,CloudFront,Terraform,PostgreSQL,PostGIS,Flyway,LLM API,Spring AI,GitHub Actions,Testcontainers',
      watchman: 'Java,Spring Boot,JdbcTemplate,WebSocket/STOMP,EC2,RDS,MySQL,MediaPipe', workflow: 'Claude Code,Codex,ORCA' };
    const body = $('#stack .section__body'), left = el('div');
    left.append(...body.childNodes); body.append(left); body.classList.add('p3');
    const ends = el('ul', 'p3__ends', Object.entries(P).map(([k, [n, d]]) => `<li><button type="button" data-k="${k}">${n}<small>${d}</small></button></li>`).join(''));
    const wire = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wire.setAttribute('class', 'p3__wire'); wire.setAttribute('aria-hidden', 'true');
    body.append(ends, wire); body.prepend(el('p', 'p3__hint t-meta', '기술이나 프로젝트를 누르면 어디에 썼는지 이어서 보여 줍니다.'));
    const tech = $$('.tech__names li', left).map(li => { const t = li.textContent; li.innerHTML = `<button type="button" data-t="${t}">${t}</button>`; return li.firstChild; });
    const end = $$('button', ends), use = Object.fromEntries(Object.entries(USE).map(([k, v]) => [k, new Set(v.split(','))]));
    let pin = null;
    const show = b => {
      [...tech, ...end].forEach(e => e.classList.remove('is-hit')); wire.innerHTML = ''; body.classList.toggle('is-live', !!b);
      if (!b) return;
      const pairs = b.dataset.k ? tech.filter(t => use[b.dataset.k].has(t.dataset.t)).map(t => [t, b]) : end.filter(e => use[e.dataset.k].has(b.dataset.t)).map(e => [b, e]);
      b.classList.add('is-hit'); pairs.flat().forEach(e => e.classList.add('is-hit'));
      const o = body.getBoundingClientRect(), trunk = end[0].getBoundingClientRect().left - o.left - 40;
      wire.innerHTML = pairs.map(([t, e]) => {
        const a = t.getBoundingClientRect(), c = e.getBoundingClientRect(), x = a.left - o.left, y = Math.round(a.bottom - o.top) + 5.5, Y = Math.round(c.top - o.top + c.height / 2) + .5;
        return `<path pathLength="1" d="M${x} ${y}H${trunk}V${Y}H${c.left - o.left}"/><circle cx="${c.left - o.left}" cy="${Y}" r="3.5"/>`;
      }).join('') ;
    };
    const pick = b => { pin?.setAttribute('aria-pressed', 'false'); pin = b; b?.setAttribute('aria-pressed', 'true'); show(b); };
    for (const b of [...tech, ...end]) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => pick(pin === b ? null : b));
    }
    document.addEventListener('click', e => pin && !e.target.closest('.p3 button, .lab') && pick(null));
    addEventListener('keydown', e => e.key === 'Escape' && pin && pick(null));
    addEventListener('resize', () => show(pin));
  },

  // 4. 줄에 올리면 구조도가 그려지고 실제 화면으로 채워진다
  4() {
    const I = '../images/projects/';
    const DATA = {
      hawe: ['HA`WE 구조', [['모바일 앱'], ['Spring Boot'], ['MySQL', 'S3', 'Lambda', 'Bedrock']], I + 'hawe/2.png'],
      pikcha: ['Pik-Cha! 구조', [['손님 폰', '부스 PC', '워커'], ['Gateway'], ['Lambda'], ['Dynamo', 'S3']], I + 'pikcha/1.png'],
      ridely: ['Ridely 구조', [['앱'], ['CloudFront'], ['Spring'], ['PostGIS', 'LLM', '공공 API']], I + 'ridely/4.png'],
      watchman: ['Watchman 구조', [['MediaPipe', '화면', 'WebRTC'], ['Spring Boot'], ['MySQL']], I + 'watchman/2.png'],
      tripic: ['Tripic 구조', [['Flutter 앱'], ['Auth', 'Firestore', 'Storage', 'Maps']], 'tripic-map.png'],
    };
    const plan = (cap, cols) => {
      const W = 440, H = 520, gap = cols.length > 3 ? 26 : 44, w = Math.min(120, (W - 40 - gap * (cols.length - 1)) / cols.length), h = 52, all = w * cols.length + gap * (cols.length - 1), x0 = (W - all) / 2;
      let i = 0, boxes = '', lines = ''; const pos = cols.map((c, n) => c.map((_, j) => [x0 + n * (w + gap), H / 2 + (j - (c.length - 1) / 2) * 96 - h / 2]));
      cols.forEach((c, n) => {
        if (n) for (const a of pos[n - 1]) for (const b of pos[n]) { const m = (a[0] + w + b[0]) / 2; lines += `<path pathLength="1" style="--i:${i}" d="M${a[0] + w} ${a[1] + h / 2}H${m}V${b[1] + h / 2}H${b[0]}"/>`; }
        c.forEach((t, j) => { const [x, y] = pos[n][j]; boxes += `<rect pathLength="1" style="--i:${i}" x="${x}" y="${y}" width="${w}" height="${h}"/><text style="--i:${i}" x="${x + w / 2}" y="${y + h / 2 + 5}">${t}</text>`; i++; });
      });
      return `<svg class="p4__plan" viewBox="0 0 ${W} ${H}" aria-hidden="true"><text class="cap" style="--i:0" x="420" y="34">${cap}</text>${lines}${boxes}</svg>`;
    };
    const box = $('#projects .section'), left = el('div'), side = el('div', 'p4__side'), stage = el('div', 'p4__stage');
    left.append(...box.childNodes); const inner = el('div', `p4 p4--${four}`); inner.append(left, side); side.append(stage); box.append(inner);
    const wide = matchMedia('(min-width: 1025px)');
    const rows = $$('.feature, .line-item:not(.line-item--note)', left).map(r => {
      const a = $('a', r), k = a.getAttribute('href').match(/(\w+)\.html/)[1], [cap, cols, src] = DATA[k];
      r.classList.add('p4__row');
      const sheet = el('div', 'p4__sheet', `${plan(cap, cols)}<div class="p4__shot"><img src="${src}" alt="${a.textContent} 실제 화면"></div><div class="p4__line"></div>`);
      const set = v => sheet.style.setProperty('--cut', `${v}%`); let move = glide(set, 50);
      const btn = el('button', 'p4__btn', '도면 보기'); btn.type = 'button'; btn.setAttribute('aria-label', `${a.textContent} 도면 보기`);
      ($('.line-item__date', r) || r).append(btn);
      sheet.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !moved) return; const b = sheet.getBoundingClientRect(); move(clamp((e.clientX - b.left) / b.width * 100, 0, 100)); });
      return { r, sheet, btn, rest: () => { move = glide(set, 50); }, sweep: () => { move = glide(set, still ? 50 : 0); move(50); } };
    });
    let cur = null, timer = 0;
    const open = (o, play) => {
      if (cur === o) return; cur = o;
      for (const v of rows) { const is = v === o; v.r.classList.toggle('is-on', is); v.sheet.classList.toggle('is-on', is); v.btn.setAttribute('aria-pressed', is); }
      if (o) play ? o.sweep() : o.rest();
    };
    for (const o of rows) {
      o.r.addEventListener('click', e => { if (e.target.closest('a')) return; if (cur === o && !wide.matches) open(null); else open(o, true); });
      if (four === 'b') { // 마우스를 직접 움직여 0.25초 머물렀을 때만
        o.r.addEventListener('pointermove', e => { if (!wide.matches || e.pointerType !== 'mouse' || !moved) return; clearTimeout(timer); timer = setTimeout(() => open(o, true), 250); });
        o.r.addEventListener('pointerleave', () => clearTimeout(timer));
      }
    }
    addEventListener('scroll', () => clearTimeout(timer), { passive: true });
    const place = () => { for (const o of rows) wide.matches ? stage.append(o.sheet) : o.r.after(o.sheet); if (!cur) open(rows[0], false); };
    wide.addEventListener('change', place); place();
  },

  // 5. 실제 달 간격의 눈금자. 지금 보이는 활동의 눈금이 길어진다
  5() {
    const box = $('.history'), list = $('.history__list'), items = $$('.dated-list__item', list).map(li => ({ li, y: +$('.history__year', li.closest('.history__group')).textContent, m: parseInt($('.dated-list__date', li).textContent) }));
    const rule = el('div', 'p5'); box.append(rule);
    const top = 2026 * 12 + 12, low = 2024 * 12 + 1, small = matchMedia('(max-width: 640px)').matches, X = small ? 14 : 24;
    let H = 0, evs = [];
    const at = v => (top - v) / (top - low) * (H - 16) + 8;
    const build = () => {
      H = list.clientHeight; let s = `<line x1="${X}" x2="${X}" y1="8" y2="${H - 8}"/>`;
      for (let v = low; v <= top; v++) if (v % 12 === 1) s += `<line x1="${X}" x2="${X + 20}" y1="${at(v)}" y2="${at(v)}"/>`; else s += `<line class="mon" x1="${X}" x2="${X + 7}" y1="${at(v)}" y2="${at(v)}"/>`;
      s += items.map(i => `<line class="ev" x1="${X}" x2="${X + 13}" y1="${at(i.y * 12 + i.m)}" y2="${at(i.y * 12 + i.m)}"/>`).join('');
      rule.innerHTML = `<svg aria-hidden="true">${s}</svg>` + [2026, 2025, 2024].map(y => `<button type="button" data-y="${y}" style="top:${at(y * 12 + 6.5)}px">${y}</button>`).join('');
      rule.style.height = `${H}px`; evs = $$('.ev', rule);
      $$('button', rule).forEach(b => b.addEventListener('click', () => { const g = items.find(i => i.y === +b.dataset.y).li.closest('.history__group'); list.scrollTo({ top: g.offsetTop, behavior: still ? 'auto' : 'smooth' }); }));
      update();
    };
    const update = () => {
      const b = list.getBoundingClientRect(), v = items.filter(i => { const r = i.li.getBoundingClientRect(), mid = r.top + Math.min(r.height, 40) / 2; return mid > b.top && mid < b.bottom; });
      items.forEach((i, n) => evs[n]?.classList.toggle('is-hot', v.includes(i)));
      if (!v.length ) return;
      const now = [2026, 2025, 2024].map(y => [v.filter(i => i.y === y).length, y]).sort((a, b) => b[0] - a[0])[0][1]; // 가장 많이 보이는 해
      $$('button', rule).forEach(e => e.toggleAttribute('aria-current', +e.dataset.y === now));
    };
    const jump = e => { const y = e.clientY - rule.getBoundingClientRect().top, t = top - (y - 8) / (H - 16) * (top - low), n = items.reduce((p, i) => Math.abs(i.y * 12 + i.m - t) < Math.abs(p.y * 12 + p.m - t) ? i : p); list.scrollTop += n.li.getBoundingClientRect().top - list.getBoundingClientRect().top - 4; };
    rule.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; rule.setPointerCapture(e.pointerId); jump(e); });
    rule.addEventListener('pointermove', e => rule.hasPointerCapture(e.pointerId) && jump(e));
    list.addEventListener('scroll', update, { passive: true }); new ResizeObserver(build).observe(list);
  },

  // 6. 문서는 두 상자 사이에 놓여 있고, 단계를 바꾸면 내용만 바뀐다
  6() {
    const N = [['Developer', '요구사항, 승인'], ['Claude Code', '설계, 리뷰'], ['.agent/', '주고받는 파일'], ['Codex', '구현, 테스트']], w = 152, gap = 44, X = i => i * (w + gap), W = X(3) + w;
    // 이름, 보내는 곳, 받는 곳, 문서, 설명
    const S = [
      ['요구사항', 0, 1, '요구사항', '<b>Developer가 Claude Code에게.</b> 만들 것을 전하면, Claude Code가 코드를 탐색하고 설계합니다.'],
      ['계획', 1, 3, 'plan.md', '<b>Claude Code가 Codex에게.</b> 세션끼리 대화가 공유되지 않으므로, 상세한 내용은 모두 이 파일에 적습니다.'],
      ['구현', 3, 1, 'report.md', '<b>Codex가 Claude Code에게.</b> 구현하고 테스트한 결과를 적어 돌려줍니다.'],
      ['리뷰', 1, 3, 'review.md', '<b>Claude Code가 Codex에게.</b> 실제 git diff를 보고 문제를 P0, P1, P2로 나눕니다. Codex는 그대로 따르지 않고 코드로 다시 확인합니다.'],
      ['승인', 1, 0, 'git diff', '<b>다시 Developer에게.</b> 완료 기준은 AI의 말이 아니라 git diff와 테스트 결과입니다. 병합은 사람이 결정합니다.'],
    ];
    const box = el('div', 'p6', `<svg viewBox="-2 -2 ${W + 4} 176" role="img" aria-label="Developer, Claude Code, .agent 폴더, Codex가 문서를 주고받는 순서">
      <path class="rail" d="M${w / 2} 76V144H${X(3) + w / 2}V76M${X(1) + w / 2} 76V144M${X(2) + w / 2} 76V144"/><path class="go"/>
      ${N.map(([a, b], i) => `<rect class="box" x="${X(i)}" y="0" width="${w}" height="76"/><text x="${X(i) + w / 2}" y="34">${a}</text><text class="sub" x="${X(i) + w / 2}" y="57">${b}</text>`).join('')}
      <g class="doc"><path d="M-46 127H36L46 137V161H-46Z"/><text y="149"></text></g></svg>
      <ol class="p6__steps">${S.map((s, i) => `<li><button type="button" data-i="${i}">${i + 1}. ${s[0]}</button></li>`).join('')}</ol><p class="p6__note" aria-live="polite"></p>`);
    $('#workflow .flow').after(box);
    const doc = $('.doc', box), label = $('text', doc), btn = $$('button', box), C = i => X(i) + w / 2;
    const go = (i, play) => {
      const [, a, b, name, note] = S[i];
      btn.forEach((e, n) => { e.setAttribute('aria-pressed', n === i); e.tabIndex = n === i ? 0 : -1; });
      $$('.box', box).forEach((e, n) => e.classList.toggle('is-on', n === a || n === b || (n === 2 && Math.abs(a - b) === 2)));
      $('.go', box).setAttribute('d', `M${C(a)} 76V144H${C(b)}V80M${C(b) - 6} 88L${C(b)} 78L${C(b) + 6} 88`);
      label.textContent = name; $('.p6__note', box).innerHTML = note; doc.style.translate = `${(C(a) + C(b)) / 2}px 0`;
      if (play && !still) for (const e of [doc, $('.go', box), $('.p6__note', box)]) e.animate({ opacity: [0, 1] }, { duration: 180, easing: 'ease-out' });
    };
    btn.forEach((b, i) => { b.addEventListener('click', () => go(i, true)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && btn[i + d]) { e.preventDefault(); btn[i + d].focus(); go(i + d, true); } }); });
    go(0);
  },


};
for (const n of [...on].sort((a, b) => (b === 8) - (a === 8))) { try { run[n](); } catch (e) { console.error(`시안 ${n}`, e); throw e; } }

// 패널
const panel = el('details', 'lab', `<summary>시안 고르기 (${on.size}/${LIST.length})</summary><ul>${LIST.map(([n, t, to]) => `<li><input type="checkbox" id="l${n}" value="${n}"${on.has(n) ? ' checked' : ''}><label for="l${n}">${n}. ${t}</label><button type="button" data-to="${to}" data-n="${n}">보기</button></li>`).join('')}</ul><fieldset><legend>4번 여는 방식</legend><label><input type="radio" name="four" value="a"${four === 'a' ? ' checked' : ''}> A 누르면</label><label><input type="radio" name="four" value="b"${four === 'b' ? ' checked' : ''}> B 머무르면</label></fieldset><p>보기를 누르면 그 자리로 이동합니다. 체크를 끄면 지금 사이트 모습으로 돌아갑니다.</p><div class="lab__all"><button type="button" data-all="${LIST.map(v => v[0]).join(',')}">모두 켜기</button><button type="button" data-all="">모두 끄기</button></div>`);
panel.open = innerWidth > 640; document.body.append(panel);
const reload = v => { sessionStorage.y = scrollY; location.search = `?on=${v}&four=${$('[name=four]:checked', panel).value}`; };
panel.addEventListener('change', e => { const x = { l3: 'l8', l8: 'l3' }[e.target.id]; if (x && e.target.checked) $('#' + x, panel).checked = false; });
panel.addEventListener('change', () => reload($$('[type=checkbox]:checked', panel).map(i => i.value).join(',')));
panel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('all' in b.dataset) return reload(b.dataset.all);
  $('p', panel).textContent = LIST.find(v => v[0] === +b.dataset.n)[3];
  if (b.dataset.to === 'top') scrollTo(0, 0); else $(b.dataset.to).scrollIntoView();
});
if (sessionStorage.y) { scrollTo(0, +sessionStorage.y); sessionStorage.removeItem('y'); }
