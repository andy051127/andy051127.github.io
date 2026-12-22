// workflow-play.js: ?focus=ax 의 개발 워크플로 (workflow-play.css). 글을 키우고, 흐름 대신 상세 페이지의
// 작업 순서 그림(handoff.js)을 둔다. handoff.js보다 먼저 실행해 그림 자리(.handoff)를 만들어 둔다.
(() => {
  if (document.documentElement.dataset.focus !== 'ax') return;
  const flow = document.querySelector('#workflow .flow');
  if (!flow) return;
  flow.closest('.section').classList.add('workflow-focus');

  // 처음부터 작업 순서 그림을 흐름 자리에 둔다. 그림을 누르면 1단계부터 끝까지 이어서 재생하고, 단계를 직접 고르면 멈춘다
  const box = document.createElement('div');
  box.className = 'handoff workflow-handoff';
  flow.replaceWith(box);

  const GAP = 2400; // 한 단계를 보여 주는 시간(ms). 문서가 옮겨 가는 0.65초 + 읽는 시간
  let timer = 0;
  const halt = () => { clearInterval(timer); timer = 0; };
  const play = () => {
    const steps = [...box.querySelectorAll('.handoff__step')];
    if (!steps.length) return;
    halt();
    let i = 0;
    steps[0].click();
    timer = setInterval(() => (++i < steps.length ? steps[i].click() : halt()), GAP);
  };
  box.addEventListener('click', e => { if (e.isTrusted && e.target.closest('.handoff__sheet')) play(); else if (e.isTrusted) halt(); });
  box.addEventListener('keydown', halt);
})();
