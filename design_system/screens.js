// 상세 페이지 맨 위의 화면 넘겨 보기 (README 9장 screens). 끝없이 이어지고, 놓으면 가장 가까운 화면이 가운데에 멈춘다.
// 끌기, 화살표 버튼, 좌우 키, 옆 화면 누르기로만 움직인다. 저절로 움직이지 않는다.
// 스크립트가 없으면 옆으로 미는 한 줄로 보인다.
document.querySelectorAll('.screens').forEach(box => {
  const list = box.querySelector('.screens__list'), items = [...list.children], n = items.length;
  if (n < 2) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const names = items.map(item => item.querySelector('.screens__name').textContent);
  const mod = v => ((v % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const button = (dir, text, label) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `screens__btn screens__btn--${dir}`;
    b.setAttribute('aria-label', label);
    b.innerHTML = `<span aria-hidden="true">${text}</span>`;
    return b;
  };
  const prev = button('prev', '←', '이전 화면'), next = button('next', '→', '다음 화면');
  const status = document.createElement('p');
  status.className = 'screens__status';
  status.setAttribute('aria-live', 'polite');
  box.append(prev, next, status);
  box.classList.add('is-ready');
  list.tabIndex = 0;
  list.setAttribute('aria-label', '좌우 화살표 키로 화면 넘기기');

  // x: 가운데에 있는 화면 번호 (소수, 끝없이 늘거나 줄어든다). 한 칸은 step px
  let x = 0, v = 0, to = 0, raf = 0, last = 0, width = 0, step = 1, half = 1;
  const measure = () => {
    width = items[0].offsetWidth;
    step = width * .91 + 32; // 옆 화면(0.82배)과의 사이가 32px
    half = Math.min(n / 2, (list.clientWidth / 2 + width / 2) / step);
    paint();
  };
  const paint = () => {
    items.forEach((item, i) => {
      let d = mod(i - x);
      if (d > n / 2) d -= n;
      const a = Math.abs(d);
      const scale = 1 - .18 * Math.min(a, 1) - .06 * clamp(a - 1, 0, 2);
      // 순환할 때 반대편으로 옮겨 가는 순간이 보이지 않게, 끝에 닿기 전에 사라진다
      const fade = clamp((n / 2 - a) * 4, 0, 1);
      item.style.transform = `translateX(${d * step}px)`;
      item.style.visibility = a > half || !fade ? 'hidden' : '';
      item.style.zIndex = a < .5 ? 1 : 0;
      item.firstElementChild.style.transform = `scale(${scale})`;
      item.firstElementChild.style.opacity = (1 - .35 * Math.min(a, 1) - .2 * clamp(a - 1, 0, 1)) * fade;
      item.lastElementChild.style.opacity = clamp(1 - a * 2.5, 0, 1);
    });
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; v = 0; };
  // 목표까지 용수철처럼 미끄러진다. 던진 속도(v, 칸/초)를 이어받고 튀지 않는다
  const tick = now => {
    const dt = Math.min((now - last) / 1000, .032), k = 9;
    last = now;
    v += (k * k * (to - x) - 2 * k * v) * dt;
    x += v * dt;
    if (Math.abs(to - x) < .001 && Math.abs(v) < .01) { x = to = mod(Math.round(to)); raf = 0; v = 0; paint(); return; }
    paint();
    raf = requestAnimationFrame(tick);
  };
  const go = target => {
    to = target;
    status.textContent = names[mod(to)];
    if (still.matches) { stop(); x = to = mod(to); paint(); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };
  const move = d => go(Math.round(raf ? to : x) + d);

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  list.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); move(d); }
  });

  // 끌기: 잡은 만큼 따라오고, 놓으면 속도만큼 더 미끄러진 자리에서 가장 가까운 화면에 멈춘다
  let drag = null;
  list.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    stop();
    drag = { id: e.pointerId, from: e.clientX, x, moved: false, log: [[e.timeStamp, e.clientX]], item: e.target.closest('.screens__item') };
    list.setPointerCapture(e.pointerId);
  });
  list.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.from;
    if (!drag.moved && Math.abs(dx) < 4) return;
    drag.moved = true;
    list.classList.add('is-dragging');
    drag.log.push([e.timeStamp, e.clientX]);
    while (drag.log.length > 2 && e.timeStamp - drag.log[0][0] > 80) drag.log.shift();
    x = drag.x - dx / step;
    paint();
  });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved, log, item } = drag, [t0, x0] = log[0], [t1, x1] = log[log.length - 1];
    drag = null;
    list.classList.remove('is-dragging');
    if (!moved) {
      // 옆 화면을 누르면 그 화면으로, 가운데를 누르면 제자리
      let d = item && e.type === 'pointerup' ? mod(items.indexOf(item) - Math.round(x)) : 0;
      if (d > n / 2) d -= n;
      return go(Math.round(x) + d);
    }
    const held = e.timeStamp - t1 > 60; // 멈췄다가 놓으면 던진 것이 아니다
    v = held || t1 === t0 ? 0 : clamp(-(x1 - x0) / (t1 - t0) * 1000 / step, -12, 12);
    go(Math.round(x + v * .22));
  };
  list.addEventListener('pointerup', release);
  list.addEventListener('pointercancel', release);

  new ResizeObserver(measure).observe(list);
  measure();
});
