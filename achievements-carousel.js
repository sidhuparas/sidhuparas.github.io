const carousel = document.querySelector('[data-achievements-carousel]');
const spotlight = carousel.querySelector('.spotlight');
const slideGroup = carousel.querySelector('.spotlight-slides');
const slides = [...slideGroup.querySelectorAll('.spotlight-slide')];
const controls = carousel.querySelector('.spotlight-controls');
const toggle = controls.querySelector('[data-carousel-action="toggle"]');
const previous = controls.querySelector('[data-carousel-action="previous"]');
const next = controls.querySelector('[data-carousel-action="next"]');
const position = controls.querySelector('.spotlight-position');
const announcement = controls.querySelector('.spotlight-announcement');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const interval = 4500;

let current = 0;
let playing = !reducedMotion.matches;
let inView = false;
let pointerOver = spotlight.matches(':hover');
let timer;

function updateTimer() {
  window.clearTimeout(timer);
  if (playing && inView && !pointerOver && !document.hidden) {
    timer = window.setTimeout(() => {
      showSlide(1);
      updateTimer();
    }, interval);
  }
}

function setPlaying(value) {
  playing = value;
  toggle.textContent = playing ? 'Pause' : 'Play';
  toggle.setAttribute('aria-label', playing ? 'Pause achievement rotation' : 'Play achievement rotation');
  updateTimer();
}

function updatePosition() {
  position.textContent = `${current + 1} of ${slides.length}`;
}

function showSlide(direction) {
  slides[current].hidden = true;
  current = (current + direction + slides.length) % slides.length;
  slides[current].hidden = false;
  updatePosition();
}

function selectSlide(direction) {
  setPlaying(false);
  showSlide(direction);
  announcement.textContent = `${position.textContent}. ${slides[current].querySelector('h3').textContent}`;
}

toggle.addEventListener('click', () => setPlaying(!playing));
previous.addEventListener('click', () => selectSlide(-1));
next.addEventListener('click', () => selectSlide(1));

spotlight.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'touch') return;
  pointerOver = true;
  updateTimer();
});

spotlight.addEventListener('pointerleave', () => {
  pointerOver = false;
  updateTimer();
});

spotlight.addEventListener('focusin', (event) => {
  if (event.target !== toggle) setPlaying(false);
});

document.addEventListener('visibilitychange', updateTimer);
reducedMotion.addEventListener('change', (event) => {
  if (event.matches) setPlaying(false);
});

carousel.setAttribute('aria-roledescription', 'carousel');
slideGroup.classList.add('is-ready');
updatePosition();
setPlaying(playing);
controls.hidden = false;

const observer = new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
  updateTimer();
}, { threshold: 0.25 });
observer.observe(spotlight);
