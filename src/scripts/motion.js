import { setSmoothScroll } from './scroll.js';

export function initMotion(onScroll) {
  const button = document.querySelector('.motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion(paused) {
    setSmoothScroll(!paused, onScroll);
    document.body.classList.toggle('paused', paused);
    document.body.classList.toggle('moving', !paused);
    button.title = paused ? 'Enable motion' : 'Pause motion';
    button.setAttribute('aria-label', button.title);
    window.dispatchEvent(new Event('motionchange'));
  }
  button.hidden = false;
  button.addEventListener('click', () => setMotion(!document.body.classList.contains('paused')));
  preference.addEventListener('change', () => setMotion(preference.matches));
  setMotion(preference.matches);

  const reveal = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (isIntersecting) target.classList.add('entered');
      else if (boundingClientRect.bottom <= 0 || boundingClientRect.top > innerHeight + 46 || !target.getAnimations().length) {
        target.classList.remove('entered');
      }
    }
  });
  document.querySelectorAll('[data-in]').forEach(el => reveal.observe(el));
}
