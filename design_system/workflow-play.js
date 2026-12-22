// workflow-play.js: ?focus=ax 의 개발 워크플로 (workflow-play.css). 글을 키우고, 흐름을 누르면
// 상세 페이지의 작업 순서 그림(handoff.js)으로 바뀌어 첫 단계부터 끝까지 한 번 이어서 보여 준다.
// handoff.js보다 먼저 실행해 그림 자리(.handoff)를 만들어 둔다. 누르기 전에는 숨겨 두어 폭이 0이라 그리지 않는다.
(() => {
  if (document.documentElement.dataset.focus !== 'ax') return;
  const flow = document.querySelector('#workflow .flow');
  if (!flow) return;
  flow.closest('.section').classList.add('workflow-focus');

  const box = document.createElement('div');
  box.className = 'handoff workflow-handoff';
  box.hidden = true;
  flow.after(box);
  flow.classList.add('workflow-trigger');
  flow.setAttribute('role', 'button');
  flow.setAttribute('tabindex', '0');
  flow.setAttribute('aria-label', '작업 과정 보기: Developer, Claude Code, .agent, Codex');
  const hint = document.createElement('p');
  hint.className = 't-meta workflow-hint';
  hint.innerHTML = '눌러서 작업 과정 보기 <span aria-hidden="true">→</span>';
  flow.after(hint);

  const GAP = 2400; // 한 단계를 보여 주는 시간(ms). 문서가 옮겨 가는 0.65초 + 읽는 시간
  let timer = 0;
  const halt = () => { clearInterval(timer); timer = 0; };
  const open = () => {
    flow.remove();
    hint.remove();
    box.hidden = false;
    box.querySelector('.handoff__sheet')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    // 그림이 폭을 얻어 그려진 다음에 첫 단계부터 문서를 옮긴다. 사람이 단계를 고르면 멈춘다
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const steps = [...box.querySelectorAll('.handoff__step')];
      if (!steps.length) return;
      let i = 0;
      steps[0].click();
      timer = setInterval(() => (++i < steps.length ? steps[i].click() : halt()), GAP);
      box.addEventListener('pointerdown', halt, { once: true });
      box.addEventListener('keydown', halt, { once: true });
    }));
  };
  flow.addEventListener('click', open);
  flow.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
})();
