// site.js: 모든 페이지에 쓰는 작은 인터랙션 (README 11장)
// 스크립트가 없어도 내용과 링크는 그대로 쓸 수 있다.

// 링크: 글자를 감싸 밑줄이 그어지게 하고, 화살표에 이름을 붙인다 (base.css)
document.querySelectorAll('a:not(.cta)').forEach(link => {
  const text = link.querySelector('.site-header__label, .pager__title') || link;
  const line = document.createElement('span'), wrap = document.createElement('span');
  line.className = 'link-line';
  line.append(...text.childNodes);
  wrap.append(line); // inline-flex 링크에서도 밑줄이 글자 바로 아래에 오게 한 번 더 감싼다
  text.append(wrap);
  link.classList.add('is-lined');
});
document.querySelectorAll('.cta > [aria-hidden], .pager__arrow, .site-header__back > [aria-hidden]').forEach(arrow => {
  arrow.classList.add('arrow');
  arrow.classList.toggle('arrow--prev', arrow.textContent === '←');
});

// 목차: 지금 읽는 섹션의 목차 링크에 aria-current를 붙인다 (반전으로 표시).
// 화면 위에서 30% 지점을 지난 마지막 섹션을 지금 섹션으로 본다. 페이지 끝에 닿으면 마지막 섹션.
document.querySelectorAll('.toc').forEach(toc => {
  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const items = links
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(item => item.section);
  if (!items.length) return;

  // 검은 칸을 지금 항목 자리에 둔다. 처음 자리는 움직임 없이 잡는다
  const list = toc.querySelector('.toc__list'), mark = document.createElement('li');
  mark.className = 'toc__mark';
  mark.setAttribute('aria-hidden', 'true');
  list.prepend(mark);
  const place = () => {
    if (!current) return;
    const a = current.link.getBoundingClientRect(), b = list.getBoundingClientRect(), ring = parseFloat(getComputedStyle(list).getPropertyValue('--focus-ring'));
    mark.style.width = `${a.width + ring * 2}px`;
    mark.style.height = `${a.height + ring * 2}px`;
    mark.style.transform = `translate(${a.left - b.left - ring}px, ${a.top - b.top - ring}px)`;
  };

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
    place();
  };
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  update();
  new ResizeObserver(place).observe(list); // 폭이 바뀌거나 글꼴이 늦게 들어왔을 때
  document.fonts.ready.then(place);
  setTimeout(() => mark.classList.add('is-ready'), 300);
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

// 활동 내역: 기본 스크롤 막대 대신 얇은 막대를 붙인다. 손잡이를 끌거나 빈 곳을 누르면 그 위치로 간다.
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
    // 아래에 더 읽을 내용이 남아 있으면 아래 끝을 흐리게 덮는다
    box.classList.toggle('has-more', list.scrollTop + list.clientHeight < all - 2);
  };
  // 손잡이를 잡으면 잡은 지점을 유지하고, 빈 곳을 누르면 손잡이 가운데가 그 자리로 온다
  let grab = 0;
  const drag = event => {
    const { top, height } = rule.getBoundingClientRect();
    list.scrollTop = (event.clientY - top - grab) / height * list.scrollHeight;
  };
  list.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(list);
  rule.addEventListener('pointerdown', event => {
    event.preventDefault(); // 끄는 동안 글자가 선택되지 않게
    const { top, height } = thumb.getBoundingClientRect();
    grab = thumb.contains(event.target) ? event.clientY - top : height / 2;
    rule.setPointerCapture(event.pointerId);
    drag(event);
  });
  rule.addEventListener('pointermove', event => { if (rule.hasPointerCapture(event.pointerId)) drag(event); });
  update();
});

// 복사: data-copy가 있는 링크를 누르면 메일 앱을 여는 대신 값을 복사하고,
// 링크 아래에 "복사됨"을 반전으로 1.5초 보여 준다. 스크립트가 없으면 원래 링크(mailto)로 동작한다.
document.querySelectorAll('a[data-copy]').forEach(link => {
  const status = document.createElement('span');
  status.className = 'copy-status';
  status.setAttribute('role', 'status');
  link.classList.add('has-copy');
  link.title = '눌러서 주소 복사';
  link.append(status);

  let timer = 0;
  link.addEventListener('click', async event => {
    event.preventDefault();
    let ok = true;
    try { await navigator.clipboard.writeText(link.dataset.copy); } catch { ok = false; }
    status.textContent = ok ? '복사됨' : '복사하지 못함';
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 1500);
  });
});

// 관성 스크롤: 마우스 휠을 놓아도 천천히 느려지며 미끄러지다 멈추고, 같은 페이지 안의 링크는 그 자리까지 흘러간다.
// 트랙패드, 터치, 키보드, 스크롤 막대는 브라우저에 맡긴다. 움직임을 줄인 설정이면 쓰지 않는다.
{
  const SPEED = 4.5; // 느려지는 빠르기. 작을수록 관성이 길다
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, pos = 0, goal = 0, time = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const step = now => {
    // 다른 방법으로 스크롤이 옮겨졌으면 그쪽에 맡긴다
    if (Math.abs(scrollY - pos) > 2) return stop();
    pos += (goal - pos) * (1 - Math.exp(-SPEED * Math.min(now - time, 50) / 1000));
    time = now;
    if (Math.abs(goal - pos) < .5) pos = goal;
    scrollTo({ top: pos, behavior: 'instant' });
    raf = pos === goal ? 0 : requestAnimationFrame(step);
  };
  // 활동 내역처럼 안에서 스크롤되는 칸은 끝에 닿을 때까지 그 칸이 먼저 움직인다
  const inner = (el, dy) => {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    return false;
  };
  addEventListener('wheel', e => {
    if (still.matches || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    // 마우스 휠은 한 칸이 120. 그 밖의 값은 이미 부드러운 트랙패드
    if (!raf && e.wheelDeltaY % 120) return;
    if (inner(e.target, e.deltaY)) return stop();
    e.preventDefault();
    root.style.scrollBehavior = '';
    if (!raf) { pos = goal = scrollY; time = performance.now(); }
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
    goal = Math.max(0, Math.min(root.scrollHeight - innerHeight, goal + e.deltaY * unit));
    raf ||= requestAnimationFrame(step);
  }, { passive: false });
  addEventListener('pointerdown', stop);
  addEventListener('keydown', stop);

  // 이동, 주소, 포커스는 브라우저가 하고 그동안만 부드럽게 켠다. 다른 페이지에서 들어올 때는 바로 그 자리에서 시작한다
  let timer = 0;
  const off = () => { clearTimeout(timer); root.style.scrollBehavior = ''; };
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href*="#"]');
    if (!a || still.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.href.split('#')[0] !== location.href.split('#')[0]) return;
    stop();
    root.style.scrollBehavior = 'smooth';
    clearTimeout(timer);
    timer = setTimeout(off, 2000);
  });
  addEventListener('scrollend', e => { if (e.target === document) off(); });
}
