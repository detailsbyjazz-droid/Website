/* Homepage Tesla Model X reveal with a brief, bounded foam effect. */
(() => {
  const compare = document.querySelector('.tesla-compare');
  if (!compare) return;

  const range = compare.querySelector('.tesla-compare-range');
  const bubbles = compare.querySelector('.tesla-compare-bubbles');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastValue = Number(range.value);
  let lastBurstAt = 0;

  const describe = value => {
    if (value === 0) return 'All after';
    if (value === 100) return 'All before';
    return value + ' percent before';
  };

  const update = () => {
    const value = Number(range.value);
    compare.style.setProperty('--compare-position', value + '%');
    range.setAttribute('aria-valuetext', describe(value));

    const now = performance.now();
    if (!reducedMotion.matches && Math.abs(value - lastValue) >= 1 && now - lastBurstAt > 90) {
      lastBurstAt = now;
      for (let i = 0; i < 4; i++) {
        const bubble = document.createElement('span');
        bubble.className = 'tesla-compare-bubble';
        bubble.style.setProperty('--bubble-x', value + '%');
        bubble.style.setProperty('--bubble-y', (28 + Math.random() * 55) + '%');
        bubble.style.setProperty('--bubble-size', (9 + Math.random() * 16) + 'px');
        bubbles.appendChild(bubble);
        bubble.addEventListener('animationend', () => bubble.remove(), { once: true });
        if (bubbles.children.length > 36) bubbles.firstElementChild.remove();
      }
    }
    lastValue = value;
  };

  range.addEventListener('input', update);
  update();
})();
