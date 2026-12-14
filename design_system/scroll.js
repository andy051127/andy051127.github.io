// scroll.js: 스크롤한 만큼 그려지는 선 (README 11장). 구성도 연결선, 흐름도 화살표, 소개글 하이라이트, 섹션 치수선, 활동 연도
// 글은 늘 보이고 선만 움직인다. 스크롤 위치에 묶여 있어 내리면 그려지고 올리면 지워진다. 스크립트가 없으면 다 그려진 모습이다.
(() => {
  const all = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), clamp = v => Math.max(0, Math.min(1, v));

  // at: 지금 화면에서의 위치(px). from: 그리기 시작하는 화면 높이 비율, span: 다 그려질 때까지 스크롤하는 거리 비율. set(0~1): 그리기
  const parts = [];
  let frame = 0, printing = false;
  const add = (from, span, at, set) => parts.push({ from, span, at, set, p: -1 });
  const draw = () => {
    frame = 0;
    const high = innerHeight, y = scrollY, max = root.scrollHeight - high - 2, done = still.matches || printing || max < 1;
    // 위치를 모두 잰 다음에 그린다
    const next = parts.map(o => {
      if (done) return 1;
      // 페이지 맨 위에서는 아직 그려지기 전, 맨 아래에서는 다 그려진 뒤가 되게 구간을 안으로 민다
      const long = Math.min(high * o.span, max), start = Math.max(0, Math.min(max - long, y + o.at() - high * o.from));
      return clamp((y - start) / long);
    });
    parts.forEach((o, i) => { if (next[i] !== o.p) o.set(o.p = next[i]); });
  };
  const ask = () => { frame ||= requestAnimationFrame(draw); };

  // 구성도, ERD: 연결선이 이어지고, 다 이어지면 끝 모양이 나타난다. 점선은 서서히 진해진다
  all('.diagram .dg').forEach(svg => {
    const wide = svg.viewBox.baseVal.width;
    all('.dg-link', svg).forEach(link => {
      const edge = link.querySelector('.dg-edge'), end = link.querySelector('.dg-end'), long = edge.getTotalLength();
      const a = edge.getPointAtLength(0), b = edge.getPointAtLength(long), x = Math.min(a.x, b.x) / wide, y = Math.min(a.y, b.y) / wide;
      const dash = edge.classList.contains('dg-edge--dash');
      // 같은 높이에서는 왼쪽 선부터. 그림 아래 끝이 하단 바 위로 올라오면 남은 선도 모두 완성된다
      add(.96, .2, () => {
        const r = svg.getBoundingClientRect(), bar = document.querySelector('.pager')?.offsetHeight || 0;
        return Math.min(r.top + y * r.width + x * 40, r.bottom + bar - 8 - innerHeight * .24);
      }, p => {
        const part = p < 1;
        if (dash) edge.style.opacity = part ? p : '';
        else { edge.style.strokeDasharray = part ? `${long} ${long}` : ''; edge.style.strokeDashoffset = part ? long * (1 - p) : ''; }
        end.style.opacity = part ? 0 : '';
      });
    });
  });

  // 흐름도: 화살표가 차례로 진해지고, 닿으면 다음 이름이 진해진다. 세로로 쌓이면 각자의 높이를 따른다
  all('.flow').forEach(flow => [...flow.children].forEach((step, i) => {
    if (!i) return;
    const each = .27 / (flow.children.length - 1);
    add(.87, each, () => getComputedStyle(flow).flexDirection === 'column' ? step.getBoundingClientRect().top : flow.getBoundingClientRect().top + (i - 1) * innerHeight * each, p => {
      step.style.setProperty('--drawn', `${p * 100}%`);
      step.classList.toggle('is-ahead', p < 1);
    });
  }));

  // 소개글 하이라이트
  all('.about__text mark').forEach(mark => add(.87, .27, () => mark.getBoundingClientRect().top, p => mark.style.setProperty('--drawn', `${p * 100}%`)));

  // 메인 섹션 제목 옆 치수선
  all('.section--main > .section__title').forEach(title => {
    const box = document.createElement('span'), line = document.createElement('span');
    box.className = 'section__dim';
    box.setAttribute('aria-hidden', 'true');
    box.append(line);
    title.append(box);
    add(.95, .35, () => title.getBoundingClientRect().top, p => { line.style.width = `${p * 100}%`; box.style.visibility = p ? '' : 'hidden'; });
  });

  // 활동 내역: 다음 연도가 올라오는 만큼 끝자리가 굴러간다. 원래 연도는 화면 읽기 프로그램용으로 남긴다
  all('.history').forEach(box => {
    const list = box.querySelector('.history__list'), years = all('.history__year', list);
    const roll = document.createElement('div'), head = document.createElement('span'), last = document.createElement('span');
    if (years.length < 2) return;
    roll.className = 'history__roll';
    roll.setAttribute('aria-hidden', 'true');
    head.textContent = years[0].textContent.slice(0, 3);
    last.textContent = years.map(y => y.textContent.slice(3)).join('\n');
    roll.append(head, last);
    box.prepend(roll);
    const turn = () => {
      const top = list.getBoundingClientRect().top, high = parseFloat(getComputedStyle(years[0]).lineHeight);
      const up = years.map((y, i) => i ? clamp(1 - (y.parentElement.getBoundingClientRect().top - top) / high) : 1);
      years.forEach((y, i) => y.classList.toggle('is-rolled', up[i] > 0));
      const sum = up.reduce((a, b) => a + b) - 1;
      last.style.transform = `translateY(${-(still.matches ? Math.round(sum) : sum) * high}px)`;
    };
    list.addEventListener('scroll', turn, { passive: true });
    addEventListener('resize', turn);
    document.fonts.ready.then(turn);
    turn();
  });

  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  new ResizeObserver(ask).observe(document.body); // 미리보기를 여닫거나 글꼴이 바뀌어 위치가 달라질 때
  for (const [type, on] of [['beforeprint', true], ['afterprint', false]]) addEventListener(type, () => { printing = on; draw(); });
  draw();
})();
