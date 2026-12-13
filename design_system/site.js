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

// 상단 메뉴: 첫 화면이 메뉴 뒤에 있는 동안은 도면지, 지나가면 종이색.
const header = document.querySelector('.site-header'), banner = document.querySelector('.banner');
if (header && banner) {
  const update = () => header.classList.toggle('is-draft', banner.getBoundingClientRect().bottom > header.getBoundingClientRect().bottom);
  addEventListener('scroll', update, { passive: true });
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

// 복사: data-copy가 있는 요소 뒤에 "복사" 버튼을 붙인다. 누르면 값을 복사하고
// 버튼 옆에 결과("복사됨")를 1.5초 동안 반전으로 보여 준다.
document.querySelectorAll('[data-copy]').forEach(el => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy';
  button.textContent = '복사';
  button.setAttribute('aria-label', `${el.dataset.copy} 복사`);
  const status = document.createElement('span');
  status.className = 'copy__status';
  status.setAttribute('role', 'status');
  el.after(' ', button, status);

  let timer = 0;
  button.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(el.dataset.copy); } catch { ok = false; }
    status.textContent = ok ? '복사됨' : '복사하지 못함';
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 1500);
  });
});
