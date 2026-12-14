// site.js: 모든 페이지에 쓰는 작은 인터랙션 (README 11장)
// 스크립트가 없어도 내용과 링크는 그대로 쓸 수 있다.

// 목차: 지금 읽는 섹션의 목차 링크에 aria-current를 붙인다 (반전으로 표시).
// 화면 위에서 30% 지점을 지난 마지막 섹션을 지금 섹션으로 본다. 페이지 끝에 닿으면 마지막 섹션.
document.querySelectorAll('.toc').forEach(toc => {
  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const items = links
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(item => item.section);
  if (!items.length) return;

  let current = null, frame = 0;
  const update = () => {
    frame = 0;
    const line = innerHeight * 0.3;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    let next = items[0];
    for (const item of items) if (item.section.getBoundingClientRect().top <= line) next = item;
    if (atEnd) next = items[items.length - 1];
    if (next === current) return;
    if (current) current.link.removeAttribute('aria-current');
    next.link.setAttribute('aria-current', 'location');
    current = next;
  };
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  update();
});

// 상단 메뉴: 메뉴 아래 끝에 걸친 바탕을 따라간다. 도면지(첫 화면, 프로젝트 배너)면 도면지,
// 띠 섹션이면 띠 색, 그 밖에는 종이색.
const header = document.querySelector('.site-header');
if (header) {
  const drafts = [...document.querySelectorAll('.banner, .section-banner')];
  const bands = [...document.querySelectorAll('.section--band')];
  const covers = (el, y) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; };
  let frame = 0;
  const update = () => {
    frame = 0;
    const y = header.getBoundingClientRect().bottom;
    const draft = drafts.some(el => covers(el, y));
    header.classList.toggle('is-draft', draft);
    header.classList.toggle('is-band', !draft && bands.some(el => covers(el, y)));
  };
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  update();
}

// 활동 내역: 기본 스크롤 막대 대신 치수선 모양 막대를 붙인다. 누르거나 끌면 그 위치로 간다.
document.querySelectorAll('.history').forEach(box => {
  const list = box.querySelector('.history__list');
  const rule = document.createElement('div'), thumb = document.createElement('div');
  rule.className = 'history__rule';
  thumb.className = 'history__thumb';
  rule.setAttribute('aria-hidden', 'true');
  rule.append(thumb);
  box.append(rule);
  box.classList.add('has-rule');

  const update = () => {
    const all = list.scrollHeight;
    rule.hidden = all <= list.clientHeight;
    thumb.style.height = `${list.clientHeight / all * 100}%`;
    thumb.style.top = `${list.scrollTop / all * 100}%`;
    // 위아래에 더 읽을 내용이 남아 있으면 그쪽 끝을 흐리게 덮는다
    box.classList.toggle('has-less', list.scrollTop > 2);
    box.classList.toggle('has-more', list.scrollTop + list.clientHeight < all - 2);
  };
  const jump = event => {
    const { top, height } = rule.getBoundingClientRect();
    list.scrollTop = (event.clientY - top) / height * list.scrollHeight - list.clientHeight / 2;
  };
  list.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(list);
  rule.addEventListener('pointerdown', event => { rule.setPointerCapture(event.pointerId); jump(event); });
  rule.addEventListener('pointermove', event => { if (rule.hasPointerCapture(event.pointerId)) jump(event); });
  update();
});
