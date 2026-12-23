// handoff.js: 워크플로 상세의 작업 순서 (README 9장 handoff). 단계를 누르면 문서가 보낸 쪽에서 받는 쪽으로 선을 따라 옮겨 간다.
// 스크립트가 없으면 페이지에 있는 가로 흐름(flow)이 그대로 보인다.
document.querySelectorAll('.handoff').forEach(box => {
  const NODES = [['Developer', '요구사항, 최종 결정'], ['Claude Code', '탐색, 설계, 리뷰'], ['.agent/', 'plan, report, review'], ['Codex', '구현, 테스트, 수정']];
  // 단계 이름, 보내는 곳, 받는 곳, 문서, 설명
  const STEPS = [
    ['요구사항', 0, 1, '요구사항', 'Developer가 Claude Code에게', '요구사항을 전달하면 Claude Code가 코드를 탐색하고 설계한다.'],
    ['계획', 1, 3, 'plan.md', 'Claude Code가 Codex에게', '두 AI는 서로의 대화를 볼 수 없어 계획을 이 파일에 남긴다. ORCA로는 "이 파일을 읽어라"는 신호만 보낸다.'],
    ['구현', 3, 1, 'report.md', 'Codex가 Claude Code에게', '계획을 코드로 옮기고 테스트한 결과를 남긴다.'],
    ['리뷰', 1, 3, 'review.md', 'Claude Code가 Codex에게', '코드를 작성하지 않은 AI가 리뷰해 놓친 오류를 다른 관점에서 찾는다. Codex는 리뷰 의견을 실제 코드로 다시 확인하고 수정한다.'],
    ['승인', 1, 0, 'git diff', 'Claude Code가 Developer에게', 'AI가 "완료"라고 해도 실제 변경 내용과 테스트 결과를 확인한 뒤 완료로 판단한다. 커밋과 병합은 사람이 결정한다.'],
  ];
  const TIME = 650, DOC = [96, 34]; // 문서가 옮겨 가는 시간(ms), 문서 크기
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  box.innerHTML = `<div class="handoff__sheet"><svg role="img" aria-label="Developer, Claude Code, .agent 폴더, Codex가 문서를 주고받는 순서"></svg></div>
    <div class="handoff__nav"><button class="handoff__btn" type="button" aria-label="이전 단계"><span aria-hidden="true">←</span></button>
    <ol class="handoff__steps">${STEPS.map(([name], i) => `<li><button class="handoff__step" type="button">${i + 1}. ${name}</button></li>`).join('')}</ol>
    <button class="handoff__btn" type="button" aria-label="다음 단계"><span aria-hidden="true">→</span></button></div>
    <div class="handoff__notes" aria-live="polite">${STEPS.map(([, , , , who, text]) => `<p class="handoff__note"><strong>${who}</strong> ${text}</p>`).join('')}</div>`;
  const svg = box.querySelector('svg'), steps = [...box.querySelectorAll('.handoff__step')], notes = [...box.querySelectorAll('.handoff__note')], [prev, next] = box.querySelectorAll('.handoff__btn');
  let now = 0, raf = 0, width = 0, center, port, rail, wide;

  // 칸 폭에 맞춰 그린다. 넓으면 상자가 가로로, 좁으면 세로로 놓이고 문서는 상자 옆 길을 따라 움직인다
  const build = () => {
    const W = width;
    wide = W >= 600;
    const gap = wide ? 40 : 20, w = wide ? (W - gap * 3) / 4 : Math.min(176, W - DOC[0] - 36), h = wide ? 80 : 68;
    const left = wide ? 0 : (W - w - 32 - DOC[0]) / 2; // 세로 배치는 칸 가운데로
    const at = i => wide ? [i * (w + gap), 0] : [left, i * (h + gap)];
    center = i => wide ? at(i)[0] + w / 2 : at(i)[1] + h / 2;
    port = wide ? h : left + w;
    rail = wide ? h + 68 : left + w + 32 + DOC[0] / 2;
    const H = wide ? rail + DOC[1] / 2 + 2 : h * 4 + gap * 3;
    svg.setAttribute('viewBox', `-1 -1 ${W + 2} ${H + 2}`);
    const line = (from, to) => wide ? `M${center(from)} ${port}V${rail}H${center(to)}V${port}` : `M${port} ${center(from)}H${rail}V${center(to)}H${port}`;
    const [dw, dh] = DOC, x = -dw / 2, y = -dh / 2;
    svg.innerHTML = `<path class="handoff__rail" d="${line(0, 3)}${line(1, 2)}"/><path class="handoff__line"/><path class="handoff__head"/>
      ${NODES.map(([a, b], i) => { const [bx, by] = at(i); return `<g class="handoff__node"><rect x="${bx}" y="${by}" width="${w}" height="${h}"/><text x="${bx + w / 2}" y="${by + h / 2 - 5}">${a}</text><text class="handoff__sub" x="${bx + w / 2}" y="${by + h / 2 + 18}">${b}</text></g>`; }).join('')}
      <g class="handoff__doc"><path d="M${x} ${y}H${-x - 10}L${-x} ${y + 10}V${-y}H${x}Z"/><text y="5"></text></g>`;
    svg.line = line;
  };

  // p: 0이면 보낸 쪽, 1이면 받은 쪽
  const draw = p => {
    const [, from, to] = STEPS[now], path = svg.querySelector('.handoff__line'), head = svg.querySelector('.handoff__head');
    const total = path.getTotalLength(), tip = path.getPointAtLength(total * p), along = wide ? tip.x : tip.y;
    path.style.strokeDasharray = `${total * p} ${total}`;
    svg.querySelector('.handoff__doc').setAttribute('transform', wide ? `translate(${along} ${rail})` : `translate(${rail} ${along})`);
    head.style.visibility = p === 1 ? '' : 'hidden';
    const passed = (center(2) - center(from)) * (center(2) - along) <= 0 || p === 1;
    svg.querySelectorAll('.handoff__node').forEach((n, i) => n.classList.toggle('is-on', i === from || (i === to && p === 1) || (i === 2 && Math.abs(from - to) === 2 && passed)));
  };

  const show = (i, play) => {
    const [, from, to, name] = STEPS[i];
    cancelAnimationFrame(raf);
    now = i;
    steps.forEach((b, n) => { if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    notes.forEach((p, n) => p.classList.toggle('is-on', n === i));
    prev.setAttribute('aria-disabled', i === 0);
    next.setAttribute('aria-disabled', i === STEPS.length - 1);
    svg.querySelector('.handoff__line').setAttribute('d', svg.line(from, to));
    const c = center(to);
    svg.querySelector('.handoff__head').setAttribute('d', wide ? `M${c - 6} ${port + 11}L${c} ${port + 1}L${c + 6} ${port + 11}` : `M${port + 11} ${c - 6}L${port + 1} ${c}L${port + 11} ${c + 6}`);
    svg.querySelector('.handoff__doc text').textContent = name;
    if (!play || still.matches) return draw(1);
    let start = 0;
    const tick = t => {
      start ||= t;
      const k = Math.min(1, (t - start) / TIME);
      draw(k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    draw(0);
    raf = requestAnimationFrame(tick);
  };

  steps.forEach((b, i) => b.addEventListener('click', () => show(i, true)));
  const turn = d => { if (steps[now + d]) show(now + d, true); };
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  // ←→: 그림이 화면에 보이면 먼저 누르지 않아도 된다. 다른 링크나 버튼에 포커스가 있으면 건드리지 않는다
  addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], inBox = box.contains(document.activeElement);
    if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !(inBox || document.activeElement === document.body)) return;
    const r = svg.getBoundingClientRect(), mid = r.top + r.height / 2;
    if (!inBox && (mid < 0 || mid > innerHeight)) return;
    e.preventDefault();
    turn(d);
    if (steps.includes(document.activeElement)) steps[now].focus();
  });
  const fit = () => {
    const w = Math.floor(svg.getBoundingClientRect().width);
    if (!w || w === width) return;
    width = w;
    build();
    show(now, false);
  };
  fit();
  new ResizeObserver(fit).observe(svg.parentNode);
});
