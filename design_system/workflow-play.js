// workflow-play.js: ?focus=ax 의 개발 워크플로 (workflow-play.css). 재생 버튼을 누르면 작업 루프를 한 단계씩 보여 준다.
// 요구사항 → 설계 → plan.md → 구현 → report.md → 리뷰 → review.md → 재검증 → 승인. 문서 칩이 단계 사이를 옮겨 다닌다.
(() => {
  if (document.documentElement.dataset.focus !== 'ax') return;
  const flow = document.querySelector('#workflow .flow');
  if (!flow) return;
  flow.closest('.section').classList.add('workflow-focus');

  // [흐름의 몇 번째 단계, 칩, 설명] (workflow.html의 아키텍처, 핵심 설계)
  const STEPS = [
    [0, '요구사항', 'Developer가 요구사항을 정한다.'],
    [1, '탐색, 설계', 'Claude Code가 코드를 탐색하고 계획을 세운다.'],
    [2, 'plan.md', '계획을 .agent/plan.md에 쓰고, ORCA로 "plan.md를 읽어라" 한 줄만 보낸다.'],
    [3, '구현, 테스트', 'Codex가 plan.md대로 구현하고 테스트한다.'],
    [2, 'report.md', '결과를 .agent/report.md에 남긴다.'],
    [1, '리뷰', 'Claude Code가 AI의 주장이 아닌 git diff와 테스트 결과로 리뷰한다.'],
    [2, 'review.md', '리뷰를 P0, P1, P2로 나눠 .agent/review.md에 쓴다.'],
    [3, '재검증', 'Codex는 리뷰를 그대로 따르지 않고 코드로 재검증한다.'],
    [0, '승인', '병합은 사람이 결정한다.'],
  ];
  const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const items = [...flow.children];

  const stage = el('div', 'flow-stage'), chip = el('span', 'flow-chip');
  chip.setAttribute('aria-hidden', 'true');
  flow.before(stage);
  stage.append(flow, chip);

  const bar = el('div', 'flow-play'), button = el('button', 'flow-play__button'), caption = el('p', 'flow-play__caption');
  button.type = 'button';
  caption.setAttribute('aria-live', 'polite');
  stage.after(bar);
  bar.append(button, caption);
  const label = (arrow, text) => { button.innerHTML = `<span aria-hidden="true">${arrow}</span>${text}`; };
  label('▶', '전체 과정 재생');

  let at = -1, timer = 0;
  const place = () => {
    if (at < 0) return;
    const name = items[STEPS[at][0]].querySelector('.flow__name'), a = name.getBoundingClientRect(), b = stage.getBoundingClientRect();
    chip.style.setProperty('--x', `${a.left - b.left + a.width / 2}px`);
  };
  const show = i => {
    at = i;
    const [step, file, text] = STEPS[i];
    items.forEach((li, n) => li.classList.toggle('is-on', n === step));
    chip.textContent = file;
    place();
    caption.innerHTML = '';
    caption.append(el('span', 'flow-play__count', `${i + 1} / ${STEPS.length}`), text);
  };
  const stop = done => {
    clearInterval(timer); timer = 0;
    label(done ? '↻' : '▶', done ? '다시 재생' : '이어서 재생');
  };
  button.addEventListener('click', () => {
    if (timer) return stop(false);
    if (at === STEPS.length - 1 || at < 0) at = -1;
    stage.classList.add('is-playing');
    label('■', '정지');
    show(at + 1);
    timer = setInterval(() => (at < STEPS.length - 1 ? show(at + 1) : stop(true)), 1800);
  });
  addEventListener('resize', place);
})();
