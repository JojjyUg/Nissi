{
  // Giving panel: the button and message follow the chosen amount.
  const covers = document.getElementById('covers');
  const btn = document.getElementById('giveBtn');
  const update = r => {
    covers.textContent = r.dataset.c;
    btn.textContent = 'Give UGX ' + r.value;
    btn.href = 'https://wa.me/256782862777?text=' +
      encodeURIComponent('Hello Nissi, I would like to give UGX ' + r.value + '.');
  };
  document.getElementById('gift').addEventListener('change', e => update(e.target));
  update(document.querySelector('input[name=amt]:checked'));

  // Phone menu closes after a choice or on Escape.
  const menu = document.querySelector('.menu');
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
}
{
  // Motion. Runs only when the visitor has not asked for less of it.
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');

    // Panels and pictures settle into place once, as they arrive.
    const arrive = new IntersectionObserver(list => {
      for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); arrive.unobserve(e.target); }
    }, { threshold: .08 });
    document.querySelectorAll('[data-r]').forEach(el => arrive.observe(el));

    // The village drawings move each time they come into view.
    const village = new IntersectionObserver(list => {
      for (const e of list) e.target.classList.toggle('live', e.isIntersecting);
    }, { threshold: .35 });
    document.querySelectorAll('[data-live] li').forEach(el => village.observe(el));

    // Statement words deepen with the scroll; photographs drift inside their frames.
    const line = document.getElementById('statement');
    const words = line.textContent.split(' ');
    line.replaceChildren(...words.flatMap(w => {
      const s = document.createElement('span'); s.textContent = w; return [s, ' '];
    }));
    const spans = [...line.children], pics = [...document.querySelectorAll('[data-p]')];
    let due = false;
    const draw = () => {
      due = false;
      const h = innerHeight, b = line.getBoundingClientRect();
      const n = (h * .88 - b.top) / (b.height + h * .3) * spans.length;
      spans.forEach((s, i) => { s.style.opacity = i < n ? 1 : .3; });
      for (const p of pics) {
        const r = p.parentElement.getBoundingClientRect();
        if (r.bottom < -80 || r.top > h + 80) continue;
        const k = (r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2);
        p.style.setProperty('--y', (k * -5).toFixed(2) + '%');
      }
    };
    const ask = () => { if (!due) { due = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  }
}
