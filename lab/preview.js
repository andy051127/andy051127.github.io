// A안: 프로젝트 줄을 누르면 바로 아래에 미리보기(화면 / 구조)가 펼쳐진다. 한 번에 하나만 열린다.
// 스크롤이나 마우스 올림에는 반응하지 않고, 누를 때만 바뀐다.
(() => {
  const P = '../images/projects/', D = '../images/diagrams/';
  // 화면: [이미지들, 모양] (phone: 세로 화면 여러 장, wide: 가로 화면 한 장)
  const DATA = {
    hawe: { name: 'HA`WE', shots: [P + 'hawe/1.png', P + 'hawe/3.png', P + 'hawe/4.png'], kind: 'phone' },
    pikcha: { name: 'Pik-Cha!', shots: [P + 'pikcha/1.png'], kind: 'wide' },
    ridely: { name: 'Ridely', shots: [P + 'ridely/1.png', P + 'ridely/2.png', P + 'ridely/4.png'], kind: 'phone' },
    watchman: { name: 'Watchman', shots: [P + 'watchman/2.png'], kind: 'wide' },
    tripic: { name: 'Tripic', shots: ['tripic-map.png'], kind: 'phone' },
  };
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.querySelector('#projects .section');
  const rows = [...section.querySelectorAll('.feature, .line-item:not(.line-item--note)')];

  const items = rows.map((row, n) => {
    const link = row.querySelector('a'), href = link.getAttribute('href'), key = href.match(/(\w+)\.html/)[1], d = DATA[key];
    const id = `pv-${key}`;
    row.classList.add('pv-row');

    const toggle = el('button', 'pv-toggle', '<span class="pv-toggle__text">미리보기</span><span class="pv-toggle__sign" aria-hidden="true"></span>');
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', id);
    toggle.setAttribute('aria-label', `${d.name} 미리보기`);
    row.append(toggle);

    const shots = d.shots.map(src => `<img src="${src}" alt="" loading="lazy">`).join('');
    const panel = el('div', 'pv', `
      <div class="pv__head">
        <div class="pv__tabs" role="tablist" aria-label="${d.name} 미리보기">
          <button type="button" role="tab" id="${id}-t1" aria-controls="${id}-p1">화면</button>
          <button type="button" role="tab" id="${id}-t2" aria-controls="${id}-p2">구조</button>
        </div>
        <a class="pv__cta" href="${href}">${d.name} 자세히 보기<span aria-hidden="true">→</span></a>
      </div>
      <div class="pv__stage pv__stage--${d.kind}" role="tabpanel" id="${id}-p1" aria-labelledby="${id}-t1" aria-label="${d.name} 실제 화면">${shots}</div>
      <div class="pv__stage pv__stage--plan" role="tabpanel" id="${id}-p2" aria-labelledby="${id}-t2" hidden>
        <img src="${D}${key}-system.svg" alt="${d.name} 시스템 구성도" loading="lazy">
      </div>`);
    panel.id = id;
    row.after(panel);

    const tabs = [...panel.querySelectorAll('[role=tab]')], stages = [...panel.querySelectorAll('[role=tabpanel]')];
    const pick = i => tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; stages[j].hidden = i !== j; });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => { const j = { ArrowRight: 1, ArrowLeft: 0 }[e.key]; if (j !== undefined) { e.preventDefault(); pick(j); tabs[j].focus(); } });
    });
    pick(0);
    return { row, toggle, panel };
  });

  let cur = null;
  const open = o => {
    cur = cur === o ? null : o;
    for (const v of items) {
      const on = v === cur;
      v.row.classList.toggle('is-open', on);
      v.toggle.setAttribute('aria-expanded', on);
      if (on && v.panel.hidden && !still) v.panel.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' });
      v.panel.hidden = !on;
    }
  };
  for (const o of items) {
    o.toggle.addEventListener('click', () => open(o));
    // 줄의 빈 곳을 눌러도 열고 닫는다. 이름(링크)은 상세 페이지로 간다
    o.row.addEventListener('click', e => { if (!e.target.closest('a, button')) open(o); });
  }
  open(items[0]); // 처음에는 대표작만 펼쳐 둔다
})();
