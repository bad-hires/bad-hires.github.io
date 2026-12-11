const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Same "random" numbers on every visit, so the layout never changes between reloads.
const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const all = selector => [...document.querySelectorAll(selector)];

document.documentElement.classList.add('js');

/* Turn plain text into ransom-note letters. Screen readers get the text once, from a hidden
   copy; the letters are aria-hidden. --n orders the letters for the slap-in, --sr tilts them. */
all('[data-ransom]').forEach((el, n) => {
  const rand = random(4021 + n * 977);
  const styles = ['c', 'a', 'f', 'e', 'c', 'a', 'd', 'b'];
  const text = el.dataset.ransom;
  const words = text.split(' ');
  let i = n * 3;
  let k = 0;
  const said = document.createElement('span');
  said.className = 'sr-only';
  said.textContent = text;
  // longest word, so CSS can shrink the letters until it fits a narrow screen
  el.style.setProperty('--len', Math.max(...words.map(w => w.length)));
  el.replaceChildren(said, ...words.map(word => {
    const w = document.createElement('span');
    w.className = 'w';
    w.setAttribute('aria-hidden', 'true');
    for (const char of word) {
      const l = document.createElement('span');
      l.className = 'l ' + styles[i++ % styles.length];
      l.textContent = char;
      l.style.setProperty('--n', k++);
      l.style.setProperty('--sr', Math.round(rand() * 60 - 30));
      w.append(l);
    }
    return w;
  }));
});

/* Torn paper edge on top of each section. */
all('[data-tear]').forEach((section, n) => {
  const rand = random(1234 + n * 77);
  const points = [];
  for (let x = 0; x < 1200; x += 7 + rand() * 20) points.push([x, 14 + rand() * 11 + Math.sin(x / 85) * 5]);
  points.push([1200, 19]);
  const path = lift => `M0 40 ${points.map(([x, y]) => `L${x.toFixed(1)} ${(y + lift + rand() * 2).toFixed(1)}`).join(' ')} L1200 40Z`;
  section.insertAdjacentHTML('afterbegin',
    `<svg class="tear" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path class="fibre" d="${path(-7)}"/><path class="body" d="${path(0)}"/></svg>`);
});

/* One-shot reveals: titles and [data-reveal] blocks land once when they scroll into view.
   CSS hides them only under .js:not(.in), so without this script everything is visible. */
const targets = all('[data-reveal], .title');
if (calm) {
  targets.forEach(el => el.classList.add('in'));
} else {
  const seen = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); seen.unobserve(entry.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  targets.forEach(el => seen.observe(el));

  /* Parallax: the cover decorations, the sliding tape, and the ghost type behind each section.
     The content itself always scrolls normally. */
  const layers = all('[data-speed]');
  const ghosts = all('[data-ghost]');
  const track = document.querySelector('.track');
  let queued = false;
  const frame = () => {
    queued = false;
    const h = innerHeight;
    layers.forEach(el => el.style.translate = `0 ${scrollY * el.dataset.speed}px`);
    track.style.translate = `${-(scrollY * .35) % (track.scrollWidth / 2)}px 0`;
    for (const section of ghosts) {
      const r = section.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) continue;
      // 0 when the section is centred on screen; the ghost lags behind, at most 140px either way
      const lag = Math.max(-140, Math.min(140, (h / 2 - (r.top + r.height / 2)) * .18));
      section.style.setProperty('--gy', `${lag.toFixed(1)}px`);
    }
  };
  addEventListener('resize', () => { if (!queued) { queued = true; requestAnimationFrame(frame); } });
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
}

/* The rules poster prints on one A4 sheet (see @media print in style.css). */
const printButton = document.querySelector('[data-print]');
printButton.hidden = false;
printButton.addEventListener('click', () => print());

/* Pass it on: the phone's own share sheet where it exists, and a copy-link button everywhere. */
const url = document.querySelector('link[rel="canonical"]').href;
const status = document.querySelector('[data-copy-status]');
const shareButton = document.querySelector('[data-share]');
if (navigator.share && matchMedia('(pointer: coarse)').matches) {
  shareButton.hidden = false;
  shareButton.addEventListener('click', async () => {
    try {
      await navigator.share({ title: 'Bad Hires', text: 'Not a bad employee. A bad fit for bad decisions.', url });
    } catch { /* closed the share sheet: nothing to do */ }
  });
}
document.querySelector('[data-copy]').addEventListener('click', async e => {
  const button = e.currentTarget;
  const label = button.dataset.label ??= button.textContent;
  try {
    await navigator.clipboard.writeText(url);
    button.textContent = status.textContent = 'Link copied';
  } catch {
    button.textContent = status.textContent = 'Copy it from the address bar';
  }
  clearTimeout(button.reset);
  button.reset = setTimeout(() => { button.textContent = label; }, 2500);
});
