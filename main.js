const $$ = (s, el = document) => el.querySelectorAll(s);
const burger = document.querySelector('.burger'), nav = document.querySelector('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  if (!open) $$('details', nav).forEach(d => d.open = false);
}
burger.onclick = () => setMenu(!nav.classList.contains('open'));
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
document.addEventListener('click', e => e.target.closest('header') || setMenu(false));
document.addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

$$('[data-filter]').forEach(bar => bar.addEventListener('click', e => {
  const k = e.target.dataset.k;
  if (!k) return;
  $$('button', bar).forEach(b => b.setAttribute('aria-pressed', b === e.target));
  $$(bar.dataset.filter + ' article').forEach(a => a.hidden = k !== 'all' && !a.dataset.k.split(' ').includes(k));
}));

document.querySelector('#q').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  let n = 0;
  $$('.chips li').forEach(li => { li.hidden = !li.textContent.toLowerCase().includes(q); n += !li.hidden; });
  document.querySelector('#none').textContent = n ? '' : 'No member matches that search.';
});

// motion
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const strip = [...$$('.chips li')].map(li => `<span>${li.textContent}</span>`).join('');
document.querySelector('.marquee div').innerHTML = strip + strip;

const canvas = document.querySelector('#bg'), ctx = canvas.getContext('2d');
const pause = document.querySelector('#pause');
let paused = still, t = 0;

// soft gold blobs drifting on the light hero
const blobs = [['#f7d147', .55], ['#f7e08a', .5], ['#efc636', .4], ['#fff3c2', .6]];
function draw() {
  const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  blobs.forEach(([color, a], i) => {
    const cx = w * (.2 + .6 * (0.5 + 0.5 * Math.sin(t * (.4 + i * .15) + i * 2)));
    const cy = h * (.35 + .4 * (0.5 + 0.5 * Math.cos(t * (.3 + i * .12) + i)));
    const r = Math.min(w, h) * (.4 + i * .08);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color); g.addColorStop(1, '#f7d14700');
    ctx.globalAlpha = a; ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  ctx.globalAlpha = 1;
}
function frame() { if (!paused) { t += .008; draw(); } requestAnimationFrame(frame); }
function setPaused(p) {
  paused = p;
  pause.setAttribute('aria-pressed', p);
  pause.textContent = p ? 'Play motion' : 'Pause motion';
  document.body.classList.toggle('paused', p);
}
pause.onclick = () => setPaused(!paused);
addEventListener('resize', draw);
setPaused(paused); draw(); frame();

if (!still) {
  const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    target.classList.add('in');
    const b = target.querySelector(':scope > b');
    const m = b && b.textContent.match(/^([\d,]+)(\+?)$/);
    if (!m) return;
    const end = +m[1].replace(/,/g, ''), start = performance.now();
    (function count(now) {
      const p = Math.min(Math.max((now - start) / 1200, 0), 1);
      b.textContent = Math.round(end * p).toLocaleString('en-US') + m[2];
      if (p < 1) requestAnimationFrame(count); else b.textContent = m[0];
    })(start);
  }));
  $$('main h2, article, .stats li').forEach(el => { el.classList.add('reveal'); seen.observe(el); });
}
