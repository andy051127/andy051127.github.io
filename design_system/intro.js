// intro 채움: 큰 이름의 글자를 하나씩 나누고, 포인터 반경 안의 글자만 잉크로 채운다.
// 반경은 글자 크기 x --fill-r. 마우스는 따라가며 바꾸고 떠나면 비운다. 터치와 펜은 누른 곳 기준으로 한 번 바꾼다.
// 스크립트가 없으면 외곽선 이름으로 보인다.
document.querySelectorAll('.intro__fill').forEach(fill => {
  const letters = [];
  fill.querySelectorAll('.intro__fill-row').forEach(row => {
    const text = row.textContent;
    row.textContent = '';
    for (const ch of text) {
      const span = document.createElement('span');
      span.textContent = ch;
      row.append(span);
      letters.push(span);
    }
  });

  const paint = (x, y) => {
    const style = getComputedStyle(fill);
    const r = parseFloat(style.fontSize) * parseFloat(style.getPropertyValue('--fill-r'));
    for (const span of letters) {
      const b = span.getBoundingClientRect();
      const d = Math.hypot(x - (b.left + b.right) / 2, y - (b.top + b.bottom) / 2);
      span.classList.toggle('is-ink', d < r);
    }
  };
  const clear = () => letters.forEach(span => span.classList.remove('is-ink'));

  let frame = 0, px = 0, py = 0;
  fill.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; paint(px, py); });
  });
  fill.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') paint(e.clientX, e.clientY); });
  fill.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') clear(); });
});
