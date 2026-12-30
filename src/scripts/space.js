const button = document.querySelector('.motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
function setMotion(paused) {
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

// The same place and time as on the profile, even for visitors abroad.
const local = document.querySelector('.local');
const time = local.querySelector('time');
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit',
});
function updateClock() {
  time.textContent = clock.format(new Date());
}
local.hidden = false;
updateClock();
setInterval(updateClock, 15000);

const reveal = new IntersectionObserver(entries => {
  for (const { target, isIntersecting, boundingClientRect } of entries) {
    if (isIntersecting) target.classList.add('entered');
    else if (boundingClientRect.bottom <= 0 || boundingClientRect.top > innerHeight + 46 || !target.getAnimations().length) {
      target.classList.remove('entered');
    }
  }
});
document.querySelectorAll('[data-in]').forEach(el => reveal.observe(el));

const statement = document.querySelector('.statement');
const starCanvas = document.querySelector('#stars');
const ctx = starCanvas.getContext('2d');
const stars = Array.from({length: 116}, () => ({
  x: Math.random(), y: Math.random(), size: .4 + Math.random() ** 4 * 1.4,
  phase: Math.random() * 6.28, speed: .5 + Math.random(),
}));
let visible = false, frame, last = 0, seconds = 0;
let pointerX = 0, pointerY = 0, x = 0, y = 0;

function updateSky(now) {
  frame = requestAnimationFrame(updateSky);
  if (now - last < 1000/30) return;
  seconds += Math.min(.07, (now - last) / 1000);
  last = now;
  const w = starCanvas.width, h = starCanvas.height;
  x += (pointerX - x) * .05;
  y += (pointerY - y) * .05;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle = '#f9fbff';
  for (const star of stars) {
    const px = (star.x * w + seconds * star.size * 1.9) % w + x * star.size;
    const py = star.y * h + y * star.size;
    ctx.globalAlpha = .54 + .42 * Math.cos(star.phase + seconds * star.speed);
    ctx.beginPath();
    ctx.arc(px,py,star.size,0,Math.PI * 2);
    ctx.fill();
  }
  // One brief meteor every nine seconds. Keep the rest of the sky quiet.
  const sweep = (seconds + 7.7) % 9;
  if (sweep < 1.25) {
    const head = w * (.76 - sweep * .57), level = h * (.07 + sweep * .39);
    const tail = ctx.createLinearGradient(head,level,head+w*.16,level-h*.11);
    tail.addColorStop(0,'#fff');
    tail.addColorStop(1,'transparent');
    ctx.globalAlpha = Math.sin(sweep / 1.25 * Math.PI) * .7;
    ctx.strokeStyle = tail;
    ctx.beginPath();
    ctx.moveTo(head,level);
    ctx.lineTo(head+w*.16,level-h*.11);
    ctx.stroke();
  }
}
function syncSky() {
  cancelAnimationFrame(frame);
  if (ctx && visible && !document.hidden && document.body.classList.contains('moving')) {
    last = performance.now();
    frame = requestAnimationFrame(updateSky);
  }
}
new ResizeObserver(() => {
  starCanvas.width = starCanvas.clientWidth;
  starCanvas.height = starCanvas.clientHeight;
}).observe(starCanvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncSky();
}).observe(starCanvas);
document.querySelector('.hero').addEventListener('pointermove', event => {
  pointerX = (event.clientX / innerWidth - .5) * 25;
  pointerY = (event.clientY / innerHeight - .5) * 25;
});
document.addEventListener('visibilitychange', syncSky);
window.addEventListener('motionchange', syncSky);

function readPosition() {
  const box = statement.getBoundingClientRect();
  const value = (innerHeight * .88 - box.top) / (innerHeight * .45 + box.height / 2);
  statement.style.setProperty('--read', Math.max(0, Math.min(1,value)));
}
window.addEventListener('scroll', readPosition, {passive:true});
window.addEventListener('resize', readPosition);
readPosition();
