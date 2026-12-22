// focus.js: ?focus=ax 로 열면 글은 그대로 두고 배치만 바꿔 개발 워크플로를 앞세운다.
// 프로젝트 배너를 "Workflow" 배너로 쓰고 그 아래에 워크플로를 둔다. 프로젝트는 제목과 치수선이 있는 보통 섹션이 된다.
// 소개 아래 섹션은 흰 바탕과 띠가 번갈아 오게 한다. 메뉴는 About, Workflow, Projects, Contact, 기술 스택은 AI가 맨 앞.
// 프로젝트 페이지에 다녀와도 유지되게 탭이 열려 있는 동안 기억한다. 다른 스크립트보다 먼저 실행한다 (section-banner.js가 글자를 고른다).
(() => {
  const value = new URLSearchParams(location.search).get('focus');
  if (value) sessionStorage.setItem('focus', value);
  if ((value || sessionStorage.getItem('focus')) !== 'ax') return;
  document.documentElement.dataset.focus = 'ax';

  const block = document.getElementById('projects'), workflow = document.getElementById('workflow');
  const banner = block?.querySelector('.section-banner'), list = block?.querySelector(':scope > .section.container');
  if (block && workflow && banner && list) {
    const contact = workflow.parentElement.querySelector('#contact');
    // 워크플로: 제목은 배너가 맡는다
    workflow.querySelector('.section__title')?.remove();
    workflow.removeAttribute('id');
    workflow.removeAttribute('aria-labelledby');
    const title = banner.querySelector('h2');
    title.id = 'workflow-title';
    title.textContent = '개발 워크플로';
    block.id = 'workflow';
    block.setAttribute('aria-labelledby', 'workflow-title');
    banner.style.marginBottom = '0'; // 띠가 배너 바로 아래에서 시작한다
    const wrap = document.createElement('div');
    wrap.className = 'container';
    wrap.append(workflow);
    list.replaceWith(wrap);

    // 프로젝트: 다른 메인 섹션처럼 제목 + 치수선
    const section = document.createElement('section'), head = document.createElement('h2'), body = document.createElement('div'), box = document.createElement('div');
    section.className = 'section section--main';
    section.style.paddingTop = 'var(--layout-section)'; // 워크플로 띠가 상자 끝이라 아래 여백이 없어진다(:last-child). 위 여백으로 띄운다
    section.id = 'projects';
    section.setAttribute('aria-labelledby', 'projects-title');
    head.className = 'section__title';
    head.id = 'projects-title';
    head.textContent = '프로젝트';
    body.className = 'section__body';
    body.append(...list.children);
    section.append(head, body);
    box.className = 'container';
    box.append(section);
    block.after(box);

    contact?.classList.add('section--band'); // 프로젝트(흰) 다음은 띠
  }

  const nav = document.querySelector('.site-header__nav');
  const link = nav?.querySelector('a[href="#workflow"]'), projects = nav?.querySelector('a[href="#projects"]');
  if (link && projects) projects.before(link);

  const ai = [...document.querySelectorAll('#stack .tech__group')].find(g => g.querySelector('.tech__label')?.textContent.trim() === 'AI');
  if (ai) ai.parentElement.prepend(ai);
})();
