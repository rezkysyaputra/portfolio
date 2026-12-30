const header = document.querySelector('.masthead');
const menu = header.querySelector('.menu');
const links = header.querySelectorAll('nav a, .contact-link');
const sections = [...document.querySelectorAll('main > section, footer')];

function setOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  header.classList.toggle('open', open);
}
menu.hidden = false;
menu.addEventListener('click', () => setOpen(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setOpen(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setOpen(false);
});
window.matchMedia('(max-width: 820px)').addEventListener('change', () => setOpen(false));

let active;
function updateNav() {
  const section = sections.findLast(item => item.getBoundingClientRect().top <= header.offsetHeight + 2) ?? sections[0];
  header.classList.toggle('scrolled', window.scrollY > 32);
  if (active === section) return;
  active = section;
  for (const link of links) {
    if (link.hash === '#' + section.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
updateNav();
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);

// A single wheel notch can fall short of the browser's native snap threshold.
// Step only at a chapter edge. Inside a tall chapter the browser scrolls freely.
let distance = 0;
let lastWheel = 0;
let stepStarted = -Infinity;
document.addEventListener('scrollend', () => { stepStarted = -Infinity; });
window.addEventListener('wheel', event => {
  if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX) || header.classList.contains('open') ||
      !document.body.classList.contains('moving')) return;

  const direction = Math.sign(event.deltaY);
  const now = event.timeStamp;
  if (now - lastWheel > 160 || Math.sign(distance) !== direction) distance = 0;
  lastWheel = now;
  if (now - stepStarted < 1100) {
    event.preventDefault();
    return;
  }
  const target = sections[sections.indexOf(active) + direction];
  if (!target) return;
  const rect = active.getBoundingClientRect();
  if (direction > 0 ? rect.bottom > innerHeight + 2 : rect.top < header.offsetHeight - 2) return;

  event.preventDefault();
  distance += event.deltaY;
  if (event.deltaMode === WheelEvent.DOM_DELTA_PIXEL && Math.abs(distance) < 36) return;
  distance = 0;
  stepStarted = now;
  target.scrollIntoView({ block: direction > 0 ? 'start' : 'end' });
}, { passive: false });
