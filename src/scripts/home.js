import { initMotion } from './motion.js';

const hero = document.querySelector('.hero');
let heroHeight = hero.offsetHeight;
let travel = 0;

// Use the displayed position, including native touch and keyboard scrolling.
function updateDepth() {
  const progress = Math.max(0, Math.min(1, window.scrollY / heroHeight));
  if (progress === travel) return;
  travel = progress;
  hero.style.setProperty('--travel', progress);
}
new ResizeObserver(() => {
  heroHeight = hero.offsetHeight;
  updateDepth();
}).observe(hero);

initMotion(updateDepth);

// The same place and time as on the profile, even for visitors abroad.
const local = document.querySelector('.local');
const time = local.querySelector('time');
const heroTime = document.querySelector('.location time');
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
function updateClock() {
  const reading = clock.format(new Date());
  const [h, m, s] = reading.split(':').map(Number);
  const minute = reading.slice(0, 5);
  if (heroTime.dateTime !== minute) {
    time.textContent = minute;
    heroTime.textContent = minute + ' WIB';
    heroTime.dateTime = minute;
  }
  local.querySelector('#hours').setAttribute('transform', `rotate(${h * 30 + m / 2})`);
  local.querySelector('#minutes').setAttribute('transform', `rotate(${m * 6})`);
  local.querySelector('#seconds').setAttribute('transform', `rotate(${s * 6})`);
}
local.hidden = false;
const visibleClocks = new Set();
let timer;
const clockObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visibleClocks.add(entry.target);
    else visibleClocks.delete(entry.target);
  }
  clearInterval(timer);
  if (visibleClocks.size) {
    updateClock();
    timer = setInterval(updateClock, 1000);
  }
});
clockObserver.observe(local);
clockObserver.observe(heroTime);

const rack = hero.querySelector('.rack');
const canvas = rack.querySelector('canvas');
let draw, requested = false;
let frame, last, visible = false, elapsed = 0;
let pointerX = 0, pointerY = 0, x = 0, y = 0;

async function loadRack() {
  requested = true;
  try {
    const { createRack } = await import('./rack.js');
    draw = createRack(canvas);
  } catch (error) {
    console.warn('Using the still rack render.', error);
  }
  syncRack();
}

function animate(now) {
  frame = requestAnimationFrame(animate);
  if (now - last < 1000 / 30 - 1) return;
  elapsed += Math.min(.07, (now - last) / 1000);
  last = now;
  if (Math.abs(pointerX - x) + Math.abs(pointerY - y) > .002) {
    x += (pointerX - x) * .12;
    y += (pointerY - y) * .12;
    hero.style.setProperty('--pan-x', x);
    hero.style.setProperty('--pan-y', y);
  }
  draw(elapsed, x, y, travel);
  if (!rack.classList.contains('live')) rack.classList.add('live');
}

function syncRack() {
  cancelAnimationFrame(frame);
  if (!visible || document.hidden || !document.body.classList.contains('moving')) {
    rack.classList.remove('live');
    return;
  }
  if (!requested) loadRack();
  if (draw) {
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }
}

canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  draw = undefined;
  rack.classList.remove('live');
  cancelAnimationFrame(frame);
});
canvas.addEventListener('webglcontextrestored', () => {
  requested = false;
  syncRack();
});
new ResizeObserver(() => {
  const pixelRatio = Math.max(1.25, Math.min(devicePixelRatio, 1.6));
  const width = Math.min(1500, Math.round(canvas.clientWidth * pixelRatio));
  if (canvas.width === width) return;
  rack.classList.remove('live');
  canvas.width = width;
  canvas.height = Math.round(width * .8);
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncRack();
}).observe(hero);
hero.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') return;
  pointerX = event.clientX / innerWidth * 2 - 1;
  pointerY = event.clientY / innerHeight * 2 - 1;
});
hero.addEventListener('pointerleave', () => {
  pointerX = pointerY = 0;
});
document.addEventListener('visibilitychange', syncRack);
window.addEventListener('motionchange', syncRack);
