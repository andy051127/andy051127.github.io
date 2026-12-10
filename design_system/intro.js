// intro 렌즈: 마우스 위치를 따라 선명한 동그라미를 옮긴다.
// 터치와 펜에서는 움직이지 않고 기본 위치(CSS)에 머문다. 스크립트가 없어도 기본 위치로 보인다.
document.querySelectorAll('.intro__lens').forEach(lens => {
  lens.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = lens.getBoundingClientRect();
    lens.style.setProperty('--lens-x', (e.clientX - r.left) + 'px');
    lens.style.setProperty('--lens-y', (e.clientY - r.top) + 'px');
  });
});
