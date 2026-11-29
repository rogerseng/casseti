// Casseti's website: two small niceties. Everything works without this file.
document.documentElement.classList.add('js');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Things come up into place as they are scrolled to.
const seen = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) { entry.target.classList.add('seen'); seen.unobserve(entry.target); }
  }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => seen.observe(el));

// Questions ease open and shut instead of snapping.
document.querySelectorAll('details').forEach((item) => {
  const summary = item.querySelector('summary');
  const answer = document.createElement('div');
  answer.className = 'answer';
  while (summary.nextSibling) answer.appendChild(summary.nextSibling);
  item.appendChild(answer);
  item.classList.add('eased');
  if (item.open) item.classList.add('open');
  let moving = null;
  summary.addEventListener('click', (event) => {
    if (still) { item.classList.toggle('open', !item.open); return; }
    event.preventDefault();
    if (moving) moving.cancel();
    if (item.classList.contains('open')) {
      item.classList.remove('open');
      moving = answer.animate({ height: [answer.offsetHeight + 'px', '0px'], opacity: [1, 0] },
                              { duration: 260, easing: 'ease' });
      moving.onfinish = () => { item.open = false; moving = null; };
    } else {
      item.open = true;
      item.classList.add('open');
      moving = answer.animate({ height: ['0px', answer.offsetHeight + 'px'], opacity: [0, 1] },
                              { duration: 300, easing: 'ease' });
      moving.onfinish = () => { moving = null; };
    }
  });
});

// The clip of the deck is the point of the page, so make sure it runs even
// where a browser has held it back.
document.querySelectorAll('video').forEach((clip) => {
  clip.muted = true;
  const go = () => clip.play().catch(() => {});
  go();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  document.addEventListener('touchstart', go, { once: true, passive: true });
});

// The gallery: arrows step through it, dots show where you are.
document.querySelectorAll('.gallery-box').forEach((box) => {
  const strip = box.querySelector('.gallery');
  const shots = [...strip.querySelectorAll('.shot')];
  const prev = box.querySelector('.gal-btn.prev');
  const next = box.querySelector('.gal-btn.next');
  const dots = box.querySelector('.gal-dots');
  shots.forEach(() => dots.appendChild(document.createElement('i')));
  const step = () => (shots[1] ? shots[1].offsetLeft - shots[0].offsetLeft : 260);
  const update = () => {
    const max = strip.scrollWidth - strip.clientWidth;
    const at = strip.scrollLeft;
    prev.hidden = at < 10;
    next.hidden = at > max - 10;
    box.classList.toggle('at-end', at > max - 10);
    if (at > 10) box.classList.add('moved');
    const index = at > max - 10 ? shots.length - 1 : Math.round(at / step());
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === Math.min(index, shots.length - 1)));
  };
  const go = (dir) => {
    const max = strip.scrollWidth - strip.clientWidth;
    const target = Math.max(0, Math.min(max, strip.scrollLeft + dir * step() * 2));
    strip.scrollTo({ left: target, behavior: still ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  strip.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
});
