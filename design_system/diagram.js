// diagram.js: 상세 페이지 그림에서 상자를 누르면 이어진 선과 상자가 드러난다 (README 9장 diagram).
// 연결은 build.js가 남긴 data-id, data-from, data-to를 그대로 쓴다. 스크립트가 없으면 그림만 보인다.
document.querySelectorAll('.figure').forEach(figure => {
  const svg = figure.querySelector('.dg'), caption = figure.querySelector('figcaption');
  if (!svg || !caption) return;
  const links = [...svg.querySelectorAll('.dg-link')], boxes = new Map([...svg.querySelectorAll('.dg-node')].map(n => [n.dataset.id, n]));
  const name = n => n.querySelector('.dg-name').textContent;
  const near = new Map([...boxes.keys()].map(id => [id, new Set()]));
  for (const { dataset: { from, to } } of links) if (from !== to) { near.get(from).add(to); near.get(to).add(from); }
  const nodes = [...boxes].filter(([id]) => near.get(id).size).map(([, n]) => n); // 이어진 선이 없는 상자는 누를 수 없다
  const word = svg.querySelector('.dg-rule') ? '테이블' : '상자';

  const note = document.createElement('span'), read = document.createElement('span');
  note.className = 'diagram__note';
  read.className = 'diagram__read';
  read.setAttribute('role', 'status');
  caption.append(note, read);
  caption.classList.add('has-note');
  svg.setAttribute('role', 'group');
  svg.classList.add('is-live');

  let picked = null;
  const pick = node => {
    picked = node === picked ? null : node;
    const id = picked?.dataset.id, on = id ? near.get(id) : new Set();
    svg.classList.toggle('is-picked', !!picked);
    links.forEach(l => l.classList.toggle('is-on', !!id && (l.dataset.from === id || l.dataset.to === id)));
    boxes.forEach((n, key) => n.classList.toggle('is-on', on.has(key)));
    nodes.forEach(n => n.setAttribute('aria-pressed', n === picked));
    note.textContent = picked ? `${name(picked)}에 연결된 ${word} ${on.size}개` : `${word === '상자' ? '상자를' : '테이블을'} 누르면 연결 관계가 표시됩니다.`;
    read.textContent = picked ? [...on].map(key => name(boxes.get(key))).join(', ') : '';
  };

  // Tab은 그림마다 한 번만 멈추고, 그 안에서는 화살표로 가까운 상자에 옮겨 간다
  const stop = node => nodes.forEach(n => n.setAttribute('tabindex', n === node ? 0 : -1));
  const DIR = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  const mid = n => { const b = n.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  nodes.forEach(node => {
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', name(node));
    node.addEventListener('click', () => { stop(node); pick(node); });
    node.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(node); return; }
      const d = DIR[e.key];
      if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const [x, y] = mid(node);
      let best = null, least = Infinity;
      for (const n of nodes) {
        const [X, Y] = mid(n), along = (X - x) * d[0] + (Y - y) * d[1], off = Math.abs((X - x) * d[1]) + Math.abs((Y - y) * d[0]);
        if (along > 4 && along + off * 2 < least) { least = along + off * 2; best = n; }
      }
      if (best) { stop(best); best.focus(); }
    });
  });
  svg.addEventListener('click', e => { if (picked && !e.target.closest('[role=button]')) pick(null); });
  figure.addEventListener('keydown', e => { if (e.key === 'Escape' && picked) pick(null); });
  stop(nodes[0]);
  pick(null);
});
