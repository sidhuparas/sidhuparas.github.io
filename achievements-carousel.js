const carousel = document.querySelector('[data-achievements-carousel]');
const spotlight = carousel.querySelector('.spotlight');
const slideGroup = carousel.querySelector('.spotlight-slides');
const slides = [...slideGroup.querySelectorAll('.spotlight-slide')];
const controls = carousel.querySelector('.spotlight-controls');
const toggle = controls.querySelector('[data-carousel-action="toggle"]');
const dotGroup = controls.querySelector('.spotlight-dots');
const announcement = controls.querySelector('.spotlight-announcement');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const interval = 4500;

let current = 0;
let playing = !reducedMotion.matches;
let inView = false;
let timer;

function updateTimer() {
  window.clearTimeout(timer);
  if (playing && inView && !document.hidden) {
    timer = window.setTimeout(() => {
      showSlide((current + 1) % slides.length);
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

function showSlide(index) {
  if (index === current) return;
  slides[current].hidden = true;
  dots[current].removeAttribute('aria-current');
  current = index;
  slides[current].hidden = false;
  dots[current].setAttribute('aria-current', 'true');
}

const dots = slides.map((slide, index) => {
  const title = slide.querySelector('h3').textContent;
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Show achievement ${index + 1} of ${slides.length}. ${title}`);
  dot.setAttribute('aria-controls', slideGroup.id);
  dot.addEventListener('click', () => {
    setPlaying(false);
    showSlide(index);
    announcement.textContent = `${index + 1} of ${slides.length}. ${title}`;
  });
  return dot;
});

dots[current].setAttribute('aria-current', 'true');
dotGroup.append(...dots);

toggle.addEventListener('click', () => setPlaying(!playing));

spotlight.addEventListener('focusin', (event) => {
  if (event.target !== toggle) setPlaying(false);
});

document.addEventListener('visibilitychange', updateTimer);
reducedMotion.addEventListener('change', (event) => {
  if (event.matches) setPlaying(false);
});

carousel.setAttribute('aria-roledescription', 'carousel');
slideGroup.classList.add('is-ready');
setPlaying(playing);
controls.hidden = false;

const observer = new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
  updateTimer();
}, { threshold: 0.25 });
observer.observe(spotlight);
