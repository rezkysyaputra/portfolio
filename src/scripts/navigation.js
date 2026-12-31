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
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const mark = Math.max(header.offsetHeight + 2, innerHeight * .25);
  const section = atEnd ? sections.at(-1) : sections.findLast(item => item.getBoundingClientRect().top <= mark) ?? sections[0];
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

const copy = document.querySelector('.copy');
const feedback = document.querySelector('.feedback');
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  let clearMessage;
  copy.addEventListener('click', async () => {
    const link = document.querySelector('.email');
    try {
      await navigator.clipboard.writeText(link.textContent.trim());
      feedback.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(link);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = 'Select Copy to save the address';
    }
    clearTimeout(clearMessage);
    clearMessage = setTimeout(() => { feedback.textContent = ''; }, 2500);
  });
}
