// focus.js: ?focus=ax 로 열면 내용은 그대로 두고 순서만 바꿔 개발 워크플로를 앞세운다.
// 워크플로 섹션을 첫 화면 바로 아래로, 메뉴의 Workflow를 맨 앞으로, 기술 스택의 AI 묶음을 맨 앞으로.
// 프로젝트 페이지에 다녀와도 유지되게 탭이 열려 있는 동안 기억한다. 다른 스크립트보다 먼저 실행한다.
(() => {
  const value = new URLSearchParams(location.search).get('focus');
  if (value) sessionStorage.setItem('focus', value);
  if ((value || sessionStorage.getItem('focus')) !== 'ax') return;

  const workflow = document.getElementById('workflow'), about = document.getElementById('about');
  if (workflow && about) about.before(workflow);

  const nav = document.querySelector('.site-header__nav'), link = nav?.querySelector('a[href="#workflow"]');
  if (link) nav.prepend(link);

  const ai = [...document.querySelectorAll('#stack .tech__group')].find(g => g.querySelector('.tech__label')?.textContent.trim() === 'AI');
  if (ai) ai.parentElement.prepend(ai);
})();
