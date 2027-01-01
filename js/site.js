// One script for every page. Each block runs only on a page that has its section.
if (document.getElementById('gift')) {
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
  // give.html?cause=clinic opens with that cause chosen.
  const asked = new URLSearchParams(location.search).get('cause');
  if (asked in CAUSES) form.querySelector(`[name=cause][value=${asked}]`).checked = true;
  update();
}
{
  // Phone menu closes after a choice, on Escape, or on a tap anywhere else.
  const menu = document.querySelector('.menu');
  document.addEventListener('click', e => {
    if (menu.open && (e.target.closest('.menu a') || !e.target.closest('.menu'))) menu.open = false;
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
}
if (document.getElementById('offer')) {
  // Offer to serve. What is ticked and the town go into the WhatsApp message.
  const form = document.getElementById('offer'), town = document.getElementById('town'), btn = document.getElementById('offerBtn');
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  const write = () => {
    const jobs = [...form.querySelectorAll('[name=job]:checked')].map(j => j.value), at = town.value.trim();
    btn.href = 'https://wa.me/256782862777?text=' + encodeURIComponent('Hello Nissi, I would like to volunteer.'
      + (jobs.length ? ` I can help with ${list(jobs)}.` : '') + (at ? ` I live in ${at}.` : ''));
  };
  form.addEventListener('input', write);
  form.addEventListener('submit', e => { e.preventDefault(); btn.click(); });
  write();
}
// The photograph chosen on the home page grows into the opening of the page it leads to.
document.querySelector('.doors')?.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  try { sessionStorage.setItem('door', a.pathname); } catch {}
  document.querySelectorAll('.doors img').forEach(i => { i.style.viewTransitionName = a.contains(i) ? 'opening' : ''; });
});
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.doors img').forEach(i => { i.style.viewTransitionName = ''; }); });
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

    // The service being read, or pointed at, brings its photograph to the top of the pile.
    const services = [...document.querySelectorAll('.core li')];
    // Those not reached yet wait off to the side, to be dealt onto the pile.
    const show = li => { const n = services.indexOf(li); services.forEach((s, i) => { s.classList.toggle('now', i === n); s.classList.toggle('next', i > n); }); };
    const read = new IntersectionObserver(list => {
      const e = list.find(e => e.isIntersecting);
      if (e) show(e.target.parentElement);
    }, { rootMargin: '-46% 0px -46% 0px' });
    services.forEach(li => read.observe(li.firstElementChild));
    if (services.length) show(services[0]);

    // Section changes. Each sheet's shape follows the scroll with a little give, and is finished before its words are reached.
    const sheets = [...document.querySelectorAll('[data-move]')].map(el => ({ el, through: 'through' in el.dataset, t: null, u: null, p: null }));
    let moving = false, before = 0;
    const move = now => {
      const h = innerHeight, ease = 1 - Math.exp(-Math.min(now - before, 50) / 90), part = n => Math.max(0, Math.min(1, n));
      before = now;
      let more = false;
      const seen = sheets.map(s => s.el.getBoundingClientRect());
      sheets.forEach((s, i) => {
        const r = seen[i], line = s.el.classList.contains('stitch');
        const t = line ? part((h * .95 - r.top) / (h * .6)) : part((h - r.top) / (h * .5)), u = part((h * .92 - r.bottom) / (h * .6));
        // --p: how far the visitor has come through a tall section, from its top at mid-screen to its last line.
        const p = s.through ? part((h * .6 - r.top) / (r.height - h * .4)) : 0;
        const off = r.bottom < -h * .2 || r.top > h * 1.2;
        const nt = s.t === null || off ? t : s.t + (t - s.t) * ease, nu = s.u === null || off ? u : s.u + (u - s.u) * ease, np = s.p === null || off ? p : s.p + (p - s.p) * ease;
        const dt = Math.abs(t - nt) > .001 ? nt : t, du = Math.abs(u - nu) > .001 ? nu : u, dp = Math.abs(p - np) > .001 ? np : p;
        if (dt !== t || du !== u || dp !== p) more = true;
        if (dt !== s.t) s.el.style.setProperty('--t', dt.toFixed(4));
        if (du !== s.u) s.el.style.setProperty('--u', du.toFixed(4));
        if (s.through && dp !== s.p) s.el.style.setProperty('--p', dp.toFixed(4));
        s.t = dt; s.u = du; s.p = dp;
      });
      if (more) requestAnimationFrame(move); else moving = false;
    };
    const stir = () => { if (!moving) { moving = true; before = performance.now(); requestAnimationFrame(move); } };
    addEventListener('scroll', stir, { passive: true });
    new ResizeObserver(stir).observe(document.body);
    addEventListener('resize', stir);
    stir();
    // The wall passes at two thirds of the page's speed. Each piece is placed by where it is on the screen, so the pieces always match.
    const walls = [...document.querySelectorAll('.wall')], TILE = 700;
    let hung = false;
    const pass = () => {
      hung = false;
      const h = innerHeight, seen = walls.map(w => w.getBoundingClientRect());
      walls.forEach((w, i) => {
        const r = seen[i];
        if (r.bottom < 0 || r.top > h) return;
        const top = r.top > 0 ? r.top : Math.min(0, r.bottom - h);
        const y = (-scrollY * .66 - top) % TILE;
        w.firstElementChild.firstElementChild.style.transform = `translate3d(0,${(y > 0 ? y - TILE : y).toFixed(1)}px,0)`;
      });
    };
    const slip = () => { if (!hung) { hung = true; requestAnimationFrame(pass); } };
    addEventListener('scroll', slip, { passive: true });
    addEventListener('resize', slip);
    pass();

    // Statement words deepen with the scroll; photographs drift inside their frames.
    const line = document.getElementById('statement');
    const under = line?.closest('.under');
    const words = line ? line.textContent.split(' ') : [];
    line?.replaceChildren(...words.flatMap(w => {
      const s = document.createElement('span'); s.textContent = w; return [s, ' '];
    }));
    const spans = line ? [...line.children] : [], pics = [...document.querySelectorAll('[data-p]')];
    let due = false;
    const draw = () => {
      due = false;
      // The statement waits under the hero, so its words follow how far that opening has gone.
      const h = innerHeight, n = under ? (-under.getBoundingClientRect().top / h - .55) / .6 * spans.length : 0;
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
if (document.querySelector('.dome')) {
  // Photo dome. Sixteen prints on two arches; each arch is a whole wheel, so it can be turned without end.
  const dome = document.querySelector('.dome'), pin = dome.querySelector('.dome-pin'), list = dome.querySelector('.prints');
  const lead = dome.querySelector('.dome-lead'), lines = [...lead.children];
  const notes = dome.querySelector('.notes'), scraps = [...notes.children];
  const text = dome.querySelector('.dome-text'), look = document.querySelector('.look');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mod = (a, n) => ((a % n) + n) % n;
  const smooth = t => t * t * t * (t * (t * 6 - 15) + 10);
  const originals = [...list.children];
  // The second half of each wheel repeats the first, on the far side where both are never seen together.
  const copies = originals.map(li => {
    const c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.firstElementChild.tabIndex = -1;
    return c;
  });
  list.append(...copies);
  const wheel = (from, to, inner) => [...originals.slice(from, to), ...copies.slice(from, to)].map((el, i, all) => ({
    el, inner, copy: i >= to - from, slot: i * 360 / all.length, tilt: ((i * 47 + (inner ? 23 : 0)) % 17) - 8, pile: (i * 7) % all.length
  }));
  const prints = [...wheel(0, 9, false), ...wheel(9, 16, true)];
  prints.forEach(p => { p.img = p.el.querySelector('img'); });
  dome.classList.add('on');
  if (calm) dome.prepend(lead, notes); // with no pile to stand around, the words simply come first
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'thread'); svg.setAttribute('aria-hidden', 'true');
  const threads = [0, 1].map(() => {
    const t = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
    t.setAttribute('pathLength', 1); t.setAttribute('stroke-dasharray', '1 1');
    return t;
  });
  if (!calm) pin.prepend(svg);
  text.querySelector('.steps').hidden = false;

  let W, H, size;
  const measure = () => {
    W = pin.clientWidth; H = pin.clientHeight;
    const phone = W < 761, foot = Math.min(H * .1, 90);
    const cy = H - foot, w = phone ? Math.min(W * .34, H * .165, 170) : 0;
    const ry = cy - 104 - (phone ? w * .5 : Math.min(H * .1, 84));
    const rx = phone ? Math.max(W * .8, 300) : Math.min(W * .44, ry * 1.42);
    const pw = phone ? w : Math.min(Math.sqrt(rx * ry) * (H < 760 ? .275 : .31), 250);
    const ix = phone ? W * .7 : rx * .67, k = phone ? .9 : H < 760 ? .72 : .8;
    dome.style.setProperty('--w', pw + 'px');
    dome.style.setProperty('--foot', foot + (phone ? 28 : 22) + 'px');
    const room = phone ? W * .6 : (ix - pw * .5) * 1.7;
    dome.style.setProperty('--room', Math.max(W < 350 ? 200 : 230, Math.min(room, 620)) + 'px');
    dome.style.setProperty('--dh', Math.max(W < 350 ? 22 : 26, Math.min(room * .098, H * (H < 760 ? .043 : .052), 52)) + 'px');
    // The inner arch rises as far as the words beneath it need, without touching the outer one.
    const roof = text.offsetHeight + pw * k * .62 + (phone ? 40 : H < 760 ? 62 : 34);
    const iy = phone ? Math.max(ry - w * .84, Math.min(roof, ry - w * .6)) : Math.min(Math.max(ry * .65, roof), ry - pw * (H < 760 ? .6 : .7));
    size = { cy, pw, outer: [rx, ry], inner: [ix, iy], k };
    // The opening line: either side of the pile, or above and below it on a tall screen.
    const tall = phone || W < H, half = pw * 1.75 * .66, edge = Math.max(20, W * .045, (W - 1320) / 2);
    const room2 = W / 2 - half - edge, type = tall ? Math.min(W * .125, H * .062) : Math.min(room2 / 6, H * .105, 84);
    const side = tall ? W - 40 : type * 6.1;
    dome.style.setProperty('--side', side + 'px');
    dome.style.setProperty('--lead', type + 'px');
    dome.classList.toggle('tall', tall);
    const mid = cy - (ry + iy) / 4, [a, b] = lines.map(l => l.offsetHeight);
    const up = cy - ry * .5 - pw * .76, down = cy - iy * .5 + pw * .76;
    // Each line: where it rests, and which way it leaves (across, down), and when. On a tall screen the top prints rise first, so the top line goes first.
    size.lines = tall
      ? [[20, Math.max(94, up - a - pw * .36), 0, -70, .04], [20, Math.min(down + pw * .2, H - 84 - b), 0, 90, .16]]
      : [[W / 2 - half - side, mid - a / 2, -60, 70, .27], [W / 2 + half, mid - b / 2, 60, 70, .27]];
    // The notes: in the four corners around the pile; on a tablet two above and two beside it; on a phone two above.
    const top = size.lines[0][1], bottom = size.lines[1][1] + b, floor = H - (phone ? 70 : 76), middle = (up + down) / 2;
    const nw = phone ? Math.min(W * .44, 190) : tall ? Math.min((W / 2 - half) * .9, 230) : Math.min(room2 * .66, H * .3, 270), nh = nw * .482;
    dome.style.setProperty('--note', nw + 'px');
    const high = tall ? (88 + top) / 2 : (98 + mid - a / 2) / 2, low = (mid + a / 2 + floor) / 2;
    const gutter = edge + nw / 2;
    size.nw = nw; size.nh = nh;
    size.notes = phone ? [[W * .26, high - 5, -7], [W * .74, high + 7, 5]]
      : tall ? [[W * .24, high - 8, -6], [W * .76, high + 8, 5], [gutter, middle - 6, 5], [W - gutter, middle + 16, -5]]
      : [[W / 2 - half - room2 * .56, high - 6, -5], [W / 2 + half + room2 * .5, high + 6, 4], [W / 2 - half - room2 * .42, low + 4, 4], [W / 2 + half + room2 * .64, low + 3, -5]];
    const fits = !tall || top - 88 > nh * .95;
    scraps.forEach((s, i) => { s.style.display = !calm && (!size.notes[i] || (i < 2 && !fits)) ? 'none' : ''; });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    threads.forEach((t, i) => {
      const [p, q] = [size.notes[i * 2], size.notes[i * 2 + 1]];
      t.style.display = p && (i || fits) ? '' : 'none';
      if (!p) return;
      const y1 = p[1] - nh * .37, y2 = q[1] - nh * .37, sag = phone ? 10 : nh * .32;
      t.setAttribute('d', `M-10 ${y1 - sag} Q${p[0] / 2} ${y1 - sag * .2} ${p[0]} ${y1} Q${(p[0] + q[0]) / 2} ${(y1 + y2) / 2 + sag * 1.6} ${q[0]} ${y2} Q${(q[0] + W) / 2} ${y2 - sag * .2} ${W + 10} ${y2 - sag}`);
    });
  };

  let atTop = null; // the print the keyboard is on, held at the top
  let turn = 0, want = 0, open = calm ? 1 : null, come = 0, speed = 0, running = false, last = 0;
  // How far the section has arrived, how far the pile has opened (each 0 to 1), and how far past that the page has gone.
  const progress = () => {
    const r = dome.getBoundingClientRect(), h = innerHeight;
    return { r, come: Math.max(0, Math.min(1, (h * .6 - r.top) / (h * .5))), open: Math.max(0, Math.min(1, (-r.top - h * .16) / (h * .9))), past: Math.max(0, Math.min(1, (-r.top - h * 1.06) / (h * .5))) };
  };
  const place = (o, spin, come) => {
    for (const p of prints) {
      const [rx, ry] = p.inner ? size.inner : size.outer;
      const a = mod(p.slot + spin * (p.inner ? -.75 : 1) + 180, 360) - 180, far = Math.abs(a);
      // Prints nearest the top leave the pile first, so it opens like a hand fan.
      const q = smooth(Math.max(0, Math.min(1, o * 1.4 - far / 100 * .4)));
      const rad = a * q * Math.PI / 180, out = .5 + .5 * q;
      const x = Math.sin(rad) * rx * (q < 1 ? .4 + .6 * q : 1), y = size.cy - Math.cos(rad) * ry * out;
      const sink = Math.max(0, far - 78) * size.pw * .034 * q; // the outermost prints slip down behind the ground
      const rot = p.tilt * (1 - q) + a * .42 * q, scale = (p.inner ? size.k : 1) * q + 1.75 * (1 - q);
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${(y + sink - size.pw * .39).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      // Out of sight, a print keeps its place in the keyboard order; only the copies are taken out of it.
      const gone = far > 101 || (p.copy && q < .04);
      // It waits unseen at the top of the arch, so the browser never scrolls away to look for it.
      if (gone) p.el.style.transform = `translate3d(0,${(size.cy - ry - size.pw * .39).toFixed(1)}px,0)`;
      p.el.style.opacity = gone ? 0 : 1;
      p.el.style.pointerEvents = gone ? 'none' : '';
      if (p.copy) p.el.style.visibility = gone ? 'hidden' : 'visible';
      p.el.style.zIndex = q < .98 ? 10 + p.pile : p.inner ? 20 : 10;
      p.img.style.setProperty('--straight', (-rot).toFixed(1) + 'deg');
    }
    // The line gathers with the prints: up into place as they close, down and apart as they open.
    if (!calm) lines.forEach((l, i) => {
      const [x, y, dx, dy, from] = size.lines[i];
      const near = smooth(Math.max(0, Math.min(1, come * 1.25 - i * .25))), stay = 1 - smooth(Math.max(0, Math.min(1, (o - from) / .2)));
      l.style.transform = `translate3d(${(x + (1 - stay) * dx).toFixed(1)}px,${(y + (1 - near) * 90 + (1 - stay) * dy).toFixed(1)}px,0)`;
      l.style.opacity = (near * stay).toFixed(3);
    });
    if (!calm) {
      const tall = dome.classList.contains('tall');
      size.notes.forEach(([x, y, lean], i) => {
        const from = tall && i < 2 ? .02 : .2 + (i > 1 ? .05 : 0), side = i % 2 ? 1 : -1;
        const near = smooth(Math.max(0, Math.min(1, come * 1.5 - .3 - i * .06))), stay = 1 - smooth(Math.max(0, Math.min(1, (o - from) / .2)));
        const g = near * stay;
        scraps[i].style.transform = `translate3d(${(x - size.nw / 2 + side * (1 - g) * 130).toFixed(1)}px,${(y - size.nh / 2 + (1 - near) * 70 - (1 - stay) * (i < 2 ? 50 : -50)).toFixed(1)}px,0) rotate(${(lean + side * (1 - g) * 16).toFixed(2)}deg)`;
        scraps[i].style.opacity = g.toFixed(3);
      });
      // The thread is drawn across as the notes arrive, and pulled on through as they go.
      threads.forEach((t, i) => {
        const from = tall && !i ? .02 : .2, inn = smooth(Math.max(0, Math.min(1, come * 1.4 - .4))), out = smooth(Math.max(0, Math.min(1, (o - from) / .22)));
        t.setAttribute('stroke-dashoffset', (1 - inn - out).toFixed(4));
        t.style.opacity = inn < .01 || out > .99 ? 0 : 1;
      });
    }
    const t = smooth(Math.max(0, Math.min(1, (o - (W < 761 ? .7 : .55)) / .3)));
    text.style.opacity = t.toFixed(3);
    text.style.transform = `translateY(${((1 - t) * 40).toFixed(1)}px)`;
    text.style.visibility = t ? 'visible' : 'hidden';
  };
  const tick = now => {
    const dt = Math.min(now - last, 100); last = now;
    const at = progress(), ease = 1 - Math.exp(-dt / 150);
    const away = at.r.bottom < -50 || at.r.top > innerHeight + 50;
    const goal = calm ? 1 : at.open;
    open = open === null || away ? goal : open + (goal - open) * ease;
    come = away ? at.come : come + (at.come - come) * ease;
    if (!held) { want += speed * dt; speed *= Math.exp(-dt / 320); if (Math.abs(speed) < .002) speed = 0; }
    let aim = want - (calm ? 0 : at.past * 26);
    if (atTop) {
      const f = atTop.inner ? -.75 : 1, off = (mod(atTop.slot + aim * f + 180, 360) - 180) / f;
      want -= off; aim -= off;
    }
    turn = calm || away ? aim : turn + (aim - turn) * (held ? .5 : ease);
    if (!away) place(open, turn, come);
    if (!away && (held || speed || Math.abs(goal - open) > .0004 || Math.abs(at.come - come) > .0004 || Math.abs(aim - turn) > .02)) requestAnimationFrame(tick);
    else running = false;
  };
  const go = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };

  // Dragging: sideways turns the dome, up and down still scrolls the page.
  let held = null, moved = 0;
  pin.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.steps')) return;
    held = { id: e.pointerId, x: e.clientX, t: performance.now() }; moved = 0; speed = 0; atTop = null;
  });
  addEventListener('pointermove', e => {
    if (!held || e.pointerId !== held.id) return;
    const d = e.clientX - held.x, now = performance.now(), deg = d / size.outer[0] * 57.3;
    moved += Math.abs(d);
    if (moved > 6) dome.classList.add('held');
    if (d) speed = speed * .6 + deg / Math.max(8, now - held.t) * .4;
    want += deg; held.x = e.clientX; held.t = now; go();
  });
  const drop = e => {
    if (!held || e.pointerId !== held.id) return;
    if (performance.now() - held.t > 90 || calm) speed = 0;
    held = null; dome.classList.remove('held'); go();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  text.querySelector('.steps').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { speed = 0; atTop = null; want += b.dataset.turn * 40; go(); }
  });

  // A print reached by keyboard comes round to the top.
  list.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    const p = prints.find(q => q.el.contains(e.target));
    if (!calm && progress().open < 1) scrollTo({ top: scrollY + dome.getBoundingClientRect().top + innerHeight * 1.08 });
    speed = 0; atTop = p; go();
  });

  list.addEventListener('focusout', () => { atTop = null; });

  // Opening a print: it grows from its place in the dome and goes back there.
  const big = look.querySelector('img'), words = look.querySelector('figcaption');
  let from = null;
  const change = (before, after, act) => {
    if (calm || !document.startViewTransition) return act();
    before.style.viewTransitionName = 'print';
    const v = document.startViewTransition(() => { before.style.viewTransitionName = ''; act(); after.style.viewTransitionName = 'print'; });
    v.finished.finally(() => { after.style.viewTransitionName = ''; });
  };
  list.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || moved > 6) return;
    from = b.firstElementChild;
    big.width = b.dataset.w; big.height = b.dataset.h; big.alt = from.alt; words.textContent = from.alt;
    // The small print stands in, stretched behind, until the large one has arrived.
    big.style.background = `#fff url(${from.currentSrc || from.src}) 50%/cover`;
    big.src = from.src.replace('.webp', '-large.webp');
    change(from, big, () => look.showModal());
  });
  const shut = () => change(big, from, () => look.close());
  look.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  look.addEventListener('click', e => { if (!e.target.closest('figure')) { e.preventDefault(); shut(); } });
  look.addEventListener('close', () => { big.removeAttribute('src'); from?.parentElement.focus({ preventScroll: true }); });

  const fresh = () => { measure(); go(); };
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', fresh);
  document.fonts?.ready.then(fresh); // the words' height decides where the inner arch sits
  measure(); open = calm ? 1 : progress().open; come = progress().come; place(open, 0, come); go();
}
