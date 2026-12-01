/* Lightweight homepage scroll reveal. Progressive enhancement: content stays visible without JS. */
(() => {
  'use strict';
  if (!document.body.classList.contains('homepage')) return;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const selector = [
    '.about-jazz-intro',
    '.service-value',
    '.about-jazz-next',
    '.expectations-section .section-header',
    '.booking-step',
    '.booking-next',
    '.hybrid-services-intro',
    '.hybrid-featured-service',
    '.hybrid-service-row',
    '#west-oahu-heading',
    '.section .grid-3 > .card:not(.service-value)',
    '.section .grid-2 > .card',
    '.work-section .section-header',
    '.home-portfolio-link',
    '.work-footer',
    '.section > .container > .cta'
  ].join(',');

  const targets = Array.from(new Set(document.querySelectorAll(selector)));
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px 40px 0px' });

  targets.forEach((element, index) => {
    // Never hide content that is already on screen when the script runs.
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return;

    element.classList.add('scroll-reveal');
    // Small stagger for nearby cards, without lengthy waits on the way to a quote.
    const position = Array.from(element.parentElement.children).indexOf(element);
    element.style.setProperty('--reveal-delay', Math.min(Math.max(position, 0), 3) * 55 + 'ms');
    observer.observe(element);
  });
})();
