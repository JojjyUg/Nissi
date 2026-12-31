{
  // Giving panel. The chosen cause, amount, currency and rhythm all reach the button and the message.
  const AMOUNTS = { UGX: [40000, 100000, 200000, 400000], USD: [10, 25, 50, 100] };
  const CAUSES = {
    camp: {
      to: 'the next camp',
      does: ['Covers malaria medicine.', 'Helps buy medicine and test kits.', 'Helps buy medicine and test kits, and get them to the camp.', 'Supports a mobile clinic day.'],
      any: 'Goes to medicine, test kits and transport.'
    },
    clinic: { to: 'the Mukono clinic', any: 'Goes towards building the Mukono health centre.' },
    medicine: {
      to: 'medicine',
      does: ['Covers malaria medicine.', 'Helps pay for malaria tests and treatment.', 'Helps pay for malaria treatment and prenatal checks.', 'Helps pay for malaria treatment, prenatal checks and child wellness.'],
      any: 'Goes to malaria treatment, prenatal checks and child wellness.'
    },
    school: { to: 'school visits', any: 'Goes towards teaching girls in more schools to make reusable pads.' }
  };
  const $ = id => document.getElementById(id);
  const form = $('gift'), other = $('other'), btn = $('giveBtn');
  const amounts = [...form.querySelectorAll('[name=amt]')];
  const picked = name => form.querySelector(`[name=${name}]:checked`)?.value;
  const link = key => /^https:\/\//.test(form.dataset[key]) ? form.dataset[key] : '';
  const typed = () => Math.round(parseFloat(other.value.replace(/[^\d.]/g, ''))) || 0;

  const update = () => {
    const cur = picked('cur'), cause = CAUSES[picked('cause')], monthly = picked('often') === 'monthly';
    // Typing an amount takes over from the tiles; clearing it hands back to them.
    const own = typed();
    if (own) amounts.forEach(a => { a.checked = false; });
    else if (!picked('amt')) amounts[1].checked = true;
    const i = picked('amt');
    const sum = own || AMOUNTS[cur][i];
    const shown = (cur === 'USD' ? '$' : 'UGX ') + sum.toLocaleString('en');

    amounts.forEach((a, n) => { a.nextElementSibling.textContent = (cur === 'USD' ? '$' : '') + AMOUNTS[cur][n].toLocaleString('en'); });
    $('unit').textContent = cur;
    other.parentElement.classList.toggle('on', own > 0);
    $('covers').textContent = own || !cause.does ? cause.any : cause.does[i];
    btn.textContent = 'Give ' + shown + (monthly ? ' a month' : '');

    const whatsapp = 'https://wa.me/256782862777?text=' + encodeURIComponent(
      `Hello Nissi, I would like to give ${cur} ${sum.toLocaleString('en')}${monthly ? ' every month' : ''} for ${cause.to}.`);
    // A Pesapal link takes single gifts. Monthly gifts are still set up in person.
    const pesapal = !monthly && link('pesapal');
    btn.href = pesapal || whatsapp;
    $('orWhatsApp').hidden = !pesapal;
    $('orWhatsApp').firstElementChild.href = whatsapp;
    $('how').textContent = pesapal ? `Opens our Pesapal page. Enter ${shown} there.`
      : monthly ? 'Opens WhatsApp with your message ready. The team will set up your monthly gift with you.'
      : 'Opens WhatsApp with your message ready. The team will help you complete your gift.';
    $('payPesapal').hidden = !pesapal;
    $('payWorldremit').hidden = !link('worldremit');
    form.querySelector('.pay').hidden = !pesapal && !link('worldremit');
  };
  if (link('worldremit')) $('payWorldremit').querySelector('a').href = link('worldremit');

  form.addEventListener('change', e => {
    // A tile or a new currency replaces whatever was typed.
    if (e.target.name === 'amt' || e.target.name === 'cur') other.value = '';
    if (e.target === other && typed()) other.value = typed().toLocaleString('en');
    update();
  });
  other.addEventListener('input', update);
  form.addEventListener('submit', e => { e.preventDefault(); btn.click(); });
  // "Help build the clinic" and the other needs arrive with their cause already chosen.
  document.addEventListener('click', e => {
    const cause = e.target.closest('[data-cause]')?.dataset.cause;
    if (cause) { form.querySelector(`[name=cause][value=${cause}]`).checked = true; update(); }
  });
  update();

  // Phone menu closes after a choice, on Escape, or on a tap anywhere else.
  const menu = document.querySelector('.menu');
  document.addEventListener('click', e => {
    if (menu.open && (e.target.closest('.menu a') || !e.target.closest('.menu'))) menu.open = false;
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
}
{
  // Walking through the village: the buttons move by one drawing and rest at either end.
  const walk = document.querySelector('.walk'), steps = document.querySelector('.steps');
  const [back, on] = steps.querySelectorAll('button');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const rest = () => {
    const end = walk.scrollWidth - walk.clientWidth;
    steps.hidden = end < 4;
    back.disabled = walk.scrollLeft < 4;
    on.disabled = walk.scrollLeft > end - 4;
  };
  steps.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) walk.scrollBy({ left: b.dataset.step * walk.querySelector('li').offsetWidth, behavior: calm.matches ? 'auto' : 'smooth' });
  });
  walk.addEventListener('scroll', rest, { passive: true });
  addEventListener('resize', rest);
  rest();
}
{
  // Motion. Runs only when the visitor has not asked for less of it.
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');

    // Panels and pictures settle into place once, starting as their first edge arrives.
    const arrive = new IntersectionObserver(list => {
      for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); arrive.unobserve(e.target); }
    }, { rootMargin: '0px 0px 4% 0px' });
    document.querySelectorAll('[data-r]').forEach(el => arrive.observe(el));

    // The village drawings move each time they come into view.
    const village = new IntersectionObserver(list => {
      for (const e of list) e.target.classList.toggle('live', e.isIntersecting);
    }, { threshold: .35 });
    document.querySelectorAll('[data-live] li').forEach(el => village.observe(el));

    // Statement words deepen with the scroll; photographs drift inside their frames.
    const line = document.getElementById('statement');
    const under = line.closest('.under');
    const words = line.textContent.split(' ');
    line.replaceChildren(...words.flatMap(w => {
      const s = document.createElement('span'); s.textContent = w; return [s, ' '];
    }));
    const spans = [...line.children], pics = [...document.querySelectorAll('[data-p]')];
    let due = false;
    const draw = () => {
      due = false;
      // The statement waits under the hero, so its words follow how far that opening has gone.
      const h = innerHeight, n = (-under.getBoundingClientRect().top / h - .55) / .6 * spans.length;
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

    // Layers glide after the scroll and settle slowly.
    // data-drift: how far a layer travels as its stage crosses the screen.
    // data-rise: how far below its place a layer starts; it arrives as the section above has cleared it.
    // Both are a share of the screen height.
    const layers = [...document.querySelectorAll('[data-drift],[data-rise],[data-peel]')].map(el => {
      const peel = 'peel' in el.dataset, rise = peel || 'rise' in el.dataset;
      const stage = peel ? (el.closest('.under') || document.querySelector('.impact-stage')) : el.closest(rise ? '.under' : '[data-stage]');
      return { el, peel, rise, fade: 'fade' in el.dataset, stage, by: +(el.dataset.rise || el.dataset.drift || 0), at: null };
    });
    let running = false, last = 0;
    const glide = now => {
      const h = innerHeight, ease = 1 - Math.exp(-Math.min(now - last, 50) / 170);
      last = now;
      let moving = false;
      for (const l of layers) {
        const r = l.stage.getBoundingClientRect();
        // -1 as the stage enters from below, 0 when it fills the screen, 1 as it leaves.
        const part = l.rise ? 1 - Math.max(0, Math.min(1, -r.top / h)) : Math.max(-1, Math.min(1, r.top > 0 ? -r.top / h : -r.top / r.height));
        // data-peel: the white core stays tucked in while the halves are closed and slides out as they part.
        const to = l.peel ? -Math.max(0, 1 - (1 - part) / .12) * .3 * l.el.offsetHeight : part * l.by * h;
        // Words stay out of the gap until it is wide enough to read them in.
        if (l.fade) l.el.style.opacity = Math.max(0, Math.min(1, (.9 - part) / .25)).toFixed(3);
        const hidden = r.bottom < 0 || r.top > h;
        l.at = l.at === null || hidden ? to : l.at + (to - l.at) * ease;
        // On a very fast scroll, never trail so far that bare ground shows above the photograph.
        if (l.rise && l.by > 0) l.at = Math.min(l.at, (part + .05) * h);
        if (Math.abs(to - l.at) > .2) moving = true; else l.at = to;
        l.el.style.transform = `translate3d(0,${l.at.toFixed(2)}px,0)`;
      }
      if (moving) requestAnimationFrame(glide); else running = false;
    };
    const go = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(glide); } };
    addEventListener('scroll', go, { passive: true });
    addEventListener('resize', go);
    go();

    // A link reached by keyboard inside a section that is still covered opens that section first.
    document.addEventListener('focusin', e => {
      const stage = e.target.closest('.under');
      if (stage && stage.getBoundingClientRect().top > -innerHeight + 2) stage.querySelector('.stop')?.scrollIntoView();
    });
  }
}
