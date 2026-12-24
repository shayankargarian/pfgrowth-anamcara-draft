// Partners for Growth mockup: page behaviour. No dependencies.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const params = new URLSearchParams(location.search);
  /* Safari throws if the address changes too often, so a missed update is fine */
  const setUrl = u => { try { history.replaceState(null, '', u); } catch {} };
  const setQuery = o => {
    const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v)).toString();
    setUrl(location.pathname + (q ? '?' + q : '') + location.hash);
  };
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', on(b)));
  const team = window.PFG_TEAM || [];
  const mate = (m, note, about = '') => `<a class="mate" href="team.html${esc(about)}#p-${m.slug}"><img src="assets/team-thumb/${m.slug}.webp" alt="" width="52" height="64" loading="lazy"><span><b>${esc(m.name)}</b><span>${esc(note || m.title)}</span></span></a>`;

  /* where scroll bars take up room, their width is kept as padding while a dialog or the menu locks the page */
  const bar = () => { const h = document.documentElement; if (getComputedStyle(h).overflowY !== 'hidden') h.style.setProperty('--bar', innerWidth - h.clientWidth + 'px'); };
  bar(); addEventListener('resize', bar); addEventListener('load', bar);

  /* header and phone menu */
  const hdr = $('.hdr'), menu = $('.menu'), burger = $('.burger');
  const stick = () => hdr.classList.toggle('stuck', scrollY > 8);
  addEventListener('scroll', stick, { passive: true }); stick();
  const toggleMenu = open => {
    document.documentElement.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.inert = !open;
    $$('main, .ftr, .toc').forEach(x => x.inert = open);
  };
  toggleMenu(false);
  $('.skip')?.addEventListener('click', e => {
    toggleMenu(false);
    /* on the 404 page a base address would turn this link into a trip to the home page */
    if (document.querySelector('base')) { e.preventDefault(); const m = $('#main'); m.tabIndex = -1; m.focus(); }
  });
  burger.addEventListener('click', () => toggleMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => e.target.closest('a') && toggleMenu(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { toggleMenu(false); burger.focus(); }
  });
  matchMedia('(min-width:1024px)').addEventListener('change', () => toggleMenu(false));

  /* long pages: a small menu that follows the reader, built from the page's own "on this page" links */
  const jump = $('.jump');
  if (jump) {
    const links = $$('a', jump), secs = links.map(a => $(a.hash)), label = links.map(a => a.dataset.t || a.textContent), ftr = $('.ftr');
    const toc = document.createElement('details');
    toc.className = 'toc'; toc.hidden = true;
    toc.innerHTML = `<summary><span class="vh">On this page: </span><b></b><small></small></summary><nav aria-label="Sections of this page"><ol>${links.map((a, i) => `<li><a href="${a.hash}">${esc(label[i])}</a></li>`).join('')}</ol></nav>`;
    $('main').before(toc);
    const items = $$('a', toc), name = $('b', toc), num = $('small', toc);
    let cur = -1, queued = false, was = scrollY;
    const spy = () => {
      queued = false;
      /* on a touch screen it steps aside while the reader moves down, and comes back on the way up or after a jump */
      const d = scrollY - was; was = scrollY;
      if (d > 2 && d < innerHeight * .5 && !toc.open) toc.classList.add('away'); else if (d < -2 || d) toc.classList.remove('away');
      const line = hdr.offsetHeight + innerHeight * .3;
      let i = -1;
      secs.forEach((s, j) => { if (s && s.getBoundingClientRect().top <= line) i = j; });
      /* above the first section and beside the footer it steps aside */
      const off = i < 0 || ftr.getBoundingClientRect().top < innerHeight - 24;
      if (off && toc.open) toc.open = false;
      toc.hidden = off;
      if (i < 0 || i === cur) return;
      cur = i;
      items.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
      name.textContent = label[i]; num.textContent = `${i + 1} of ${links.length}`;
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(spy); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); spy();
    toc.addEventListener('click', e => { if (e.target.closest('a')) toc.open = false; });
    addEventListener('click', e => { if (toc.open && !toc.contains(e.target)) toc.open = false; });
    toc.addEventListener('keydown', e => { if (e.key === 'Escape' && toc.open) { toc.open = false; $('summary', toc).focus(); } });
  }

  /* hero film: the still paints first, the film loads after, and it can be paused */
  const hero = $('.hero'), film = hero && $('video', hero);
  if (film) {
    const pause = $('.pause', hero);
    const net = navigator.connection;
    if (calm || net?.saveData || /2g|3g/.test(net?.effectiveType || '')) film.remove();
    else {
      const icon = () => {
        pause.setAttribute('aria-label', film.paused ? 'Play background film' : 'Pause background film');
        pause.innerHTML = film.paused ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1l11 7-11 7z"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h3.5v14H3zM9.5 1H13v14H9.5z"/></svg>';
      };
      film.addEventListener('playing', () => { hero.classList.add('playing'); pause.hidden = false; icon(); });
      film.addEventListener('pause', icon);
      const mem = v => { try { return v === undefined ? sessionStorage.getItem('pfg-film') : v ? sessionStorage.setItem('pfg-film', v) : sessionStorage.removeItem('pfg-film'); } catch { return null; } };
      const add = () => {
        const p = matchMedia('(max-aspect-ratio:3/5)').matches ? 'P' : '';  /* phones get the part of the frame they show */
        [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(([k, type]) => film.append(Object.assign(document.createElement('source'), { src: film.dataset[k + p], type })));
        film.load();
      };
      pause.addEventListener('click', () => {
        if (!film.children.length) add();
        if (film.paused) { mem(''); film.play().catch(() => {}); } else { mem('off'); film.pause(); }
      });
      /* someone who paused the film earlier in this visit gets the still, with the button ready */
      let seen = true, held = false;
      const hold = () => {
        const away = !seen || document.hidden;
        if (away && !film.paused) { held = true; film.pause(); }
        else if (!away && held) { held = false; film.play().catch(() => {}); }
      };
      const start = () => { if (mem() === 'off') { pause.hidden = false; icon(); } else { add(); held = true; hold(); } };
      matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => { if (e.matches) { held = false; film.pause(); hero.classList.remove('playing'); pause.hidden = true; } });
      document.readyState === 'complete' ? start() : addEventListener('load', start, { once: true });
      /* off screen or in a background tab the film rests, and picks up again when it is back in view */
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; hold(); }).observe(hero);
      document.addEventListener('visibilitychange', hold);
    }
  }

  /* repayment shapes: share of a 36-month loan outstanding */
  const shape = $('.shape');
  if (shape) {
    const N = 36;
    const S = {
      even: { name: 'Even repayments', f: m => 100 * (1 - m / N) },
      io: { name: 'Interest-only start', f: m => m <= 6 ? 100 : 100 * (1 - (m - 6) / 30) },
      bullet: { name: 'Bullet', f: m => m < N ? 100 : 0 },
      tranche: { name: 'Tranches', f: m => m < 9 ? 50 : 100 * (1 - (m - 9) / 27) }
    };
    const L = 44, R = 10, T = 12, B = 44;
    let W = 720, H = 400;
    const x = m => L + m / N * (W - L - R), y = v => T + (1 - v / 100) * (H - T - B);
    const path = k => {
      const p = [];
      for (let m = 0; m <= N; m++) {
        if (k === 'bullet' && m === N) p.push([x(m), y(100)]);
        if (k === 'tranche' && m === 9) p.push([x(m), y(50)]);
        p.push([x(m), y(S[k].f(m))]);
      }
      return 'M' + p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L');
    };
    const plot = $('.plot', shape), picks = $$('.pick', shape), tip = $('.tip', shape), scrub = $('.scrub', shape);
    let cur = 'even', at = 18;
    const svg = $('svg', plot);
    const draw = () => {
      svg.innerHTML = [0, 50, 100].map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}%</text>`).join('')
        + [0, 12, 24, 36].map(m => `<text x="${x(m)}" y="${H - 16}" text-anchor="${m === 36 ? 'end' : m ? 'middle' : 'start'}">${m ? (W < 380 ? m + ' mo' : 'Month ' + m) : 'Closing'}</text>`).join('')
        + `<path class="areaf" d="${path(cur)}L${x(N)} ${y(0)}L${x(0)} ${y(0)}Z"/>`
        + Object.keys(S).filter(k => k !== cur).map(k => `<path class="ghost" d="${path(k)}"/>`).join('')
        + `<path class="main" d="${path(cur)}"/><g class="hover" hidden></g>`;
      picks.forEach(p => p.setAttribute('aria-pressed', p.dataset.k === cur));
      svg.setAttribute('aria-label', `Line chart of the share of the loan outstanding from closing to month ${N}. ${S[cur].name} is highlighted. The table below has the figures for every six months.`);
      say();
    };
    /* what a screen reader hears for the month the range input is on */
    const say = () => scrub.setAttribute('aria-valuetext', `${at ? 'Month ' + at : 'Closing'}: ${[cur, ...Object.keys(S).filter(k => k !== cur)].map(k => `${S[k].name} ${Math.round(S[k].f(at))}%`).join(', ')} outstanding`);
    const show = m => {
      at = Math.max(0, Math.min(N, m)); scrub.value = at; say();
      const g = $('.hover', svg), v = S[cur].f(at);
      g.removeAttribute('hidden');
      g.innerHTML = `<line class="cross" x1="${x(at)}" x2="${x(at)}" y1="${T}" y2="${y(0)}"/><circle class="dot" r="6" cx="${x(at)}" cy="${y(v)}"/>`;
      tip.hidden = false;
      tip.innerHTML = `<div class="on"><span>${at ? 'Month ' + at : 'Closing'}</span></div>` + Object.entries(S).map(([k, s]) => `<div class="${k === cur ? 'on' : ''}"><span>${s.name}</span><b>${Math.round(s.f(at))}%</b></div>`).join('');
      /* beside the point where there is room; on a phone above the chart, or below it, so it never covers the point */
      const px = x(at) / W * plot.clientWidth, w = tip.offsetWidth, th = tip.offsetHeight;
      const side = px + w + 20 <= plot.clientWidth ? px + 16 : px - w - 16;
      tip.style.left = Math.max(0, Math.min(plot.clientWidth - w, side < 0 ? px - w / 2 : side)) + 'px';
      tip.style.top = (side >= 0 ? 0 : plot.getBoundingClientRect().top - hdr.offsetHeight > th + 12 ? -th - 8 : svg.clientHeight + 8) + 'px';
    };
    const hide = () => { tip.hidden = true; $('.hover', svg)?.setAttribute('hidden', ''); };
    picks.forEach(p => p.addEventListener('click', () => { cur = p.dataset.k; draw(); hide(); }));
    const read = e => { const r = svg.getBoundingClientRect(); show(Math.round(((e.clientX - r.left) / r.width * W - L) / (W - L - R) * N)); };
    svg.addEventListener('pointermove', read); svg.addEventListener('pointerdown', read);
    /* a finger lifting off keeps the reading; a tap elsewhere clears it */
    svg.addEventListener('pointerleave', e => e.pointerType === 'mouse' && hide());
    addEventListener('pointerdown', e => e.target.closest('.plot') || hide());
    /* keys: the range input brings arrows, Home, End and the page keys; Escape puts the reading away */
    scrub.addEventListener('input', () => show(+scrub.value));
    scrub.addEventListener('focus', () => scrub.matches(':focus-visible') && show(at));
    scrub.addEventListener('blur', hide);
    scrub.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    /* drawn at its real size, so the labels stay readable on a phone */
    const fit = () => {
      const w = Math.round(plot.clientWidth);
      if (!w || w === W && svg.hasChildNodes()) return;
      W = w; H = Math.round(Math.min(Math.max(250, Math.min(420, w * .56)), Math.max(220, innerHeight - hdr.offsetHeight - 24)));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
      draw(); hide();
    };
    fit();
    new ResizeObserver(() => requestAnimationFrame(fit)).observe(plot);
  }

  /* office map */
  const map = $('.office-map');
  if (map) {
    const here = { tiburon: [], boston: ['Boston'], miami: ['Miami'], saopaulo: [], dubai: ['Dubai'], sydney: ['Sydney'] };
    const pins = $$('.pin', map), cards = $$('.citycard', map);
    cards.forEach(c => {
      const who = team.filter(m => here[c.dataset.city].some(n => m.region.includes(n)));
      if (who.length) $('.who', c).innerHTML = '<h4>People based here</h4><div class="mates">' + who.map(m => mate(m)).join('') + '</div>';
    });
    const pick = city => { press(pins, p => p.dataset.city === city); cards.forEach(c => c.hidden = c.dataset.city !== city); };
    const centre = (city, behavior) => { const p = pins.find(p => p.dataset.city === city), box = $('.mapscroll', map); box.scrollTo({ left: p.offsetLeft - box.clientWidth / 2, behavior }); };
    pins.forEach(p => p.addEventListener('click', () => {
      pick(p.dataset.city); centre(p.dataset.city, calm ? 'auto' : 'smooth');
      $('#citysay').textContent = $('span', p).textContent + ' selected';
      const c = cards.find(c => !c.hidden);
      if (c.getBoundingClientRect().top > innerHeight - 160) c.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    }));
    pick('sydney'); centre('sydney', 'auto');
  }

  /* a strip that scrolls sideways is a tab stop with a name; one that fits is neither. Rows of pills fade at an edge with more to come */
  const strips = $$('.track, .mapscroll'), rows = $$('.pills, .jump');
  const edges = () => {
    strips.forEach(b => {
      if (b.scrollWidth > b.clientWidth + 1) { b.tabIndex = 0; b.setAttribute('role', 'region'); b.setAttribute('aria-label', b.dataset.label); }
      else ['tabindex', 'role', 'aria-label'].forEach(a => b.removeAttribute(a));
    });
    rows.forEach(b => {
      b.classList.toggle('more-l', b.scrollLeft > 4);
      b.classList.toggle('more-r', b.scrollLeft + b.clientWidth < b.scrollWidth - 4);
    });
  };
  if (strips.length || rows.length) {
    rows.forEach(b => b.addEventListener('scroll', edges, { passive: true }));
    addEventListener('resize', edges); addEventListener('load', edges); edges();
  }

  /* open a story straight from a link such as portfolio.html#tabby */
  const openStory = () => { const d = document.getElementById(location.hash.slice(1)); if (d?.matches('.stories details')) { d.open = true; d.scrollIntoView({ block: 'start', behavior: 'instant' }); } };
  addEventListener('hashchange', openStory); openStory();
  /* opening one story closes another, so the row that was pressed is put back where the reader pressed it */
  $$('.stories summary').forEach(s => s.addEventListener('click', e => {
    const d = s.parentElement;
    if (d.open) return;
    e.preventDefault();
    const y = s.getBoundingClientRect().top;
    d.open = true;
    scrollBy({ top: s.getBoundingClientRect().top - y, behavior: 'instant' });
    /* pressed low on the screen, its text would open out of sight, so the page then moves up to it */
    if (y > innerHeight * .6) d.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }));

  /* directory: search, region and sector, all kept in the address bar */
  const dir = $('.dir');
  if (dir) {
    /* letters and digits only, so chef'd, St Bernard and act on all find their company */
    const plain = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
    const rows = $$('li', dir).map(el => ({ el, name: plain($('b', el).textContent), r: el.dataset.r.split('|'), s: el.dataset.s.split('|') }));
    const q = $('#dq'), regs = $$('#freg .fbar'), secs = $$('#fsec .fbar'), count = $('#count'), more = $('#more'), clear = $('#clear'), none = $('#none');
    const st = { region: params.get('region') || '', sector: params.get('sector') || '', q: params.get('q') || '' };
    if (!regs.some(b => b.dataset.v === st.region)) st.region = '';
    if (!secs.some(b => b.dataset.v === st.sector)) st.sector = '';
    /* beside the list on a wide screen; folded away above it on a narrow one, so results stay in view */
    const fold = $('.filters'), sum = $('summary', fold), wide = matchMedia('(min-width:1000px)');
    const lay = () => fold.open = wide.matches;
    wide.addEventListener('change', lay); lay();
    let all = false, said = $('#count').textContent, wait;
    const speak = s => { clearTimeout(wait); wait = setTimeout(() => { if (s !== said) $('#dsay').textContent = said = s; }, 450); };
    q.value = st.q;
    const run = () => {
      const t = plain(st.q);
      const hit = (x, skip) => (!t || x.name.includes(t)) && (skip === 'r' || !st.region || x.r.includes(st.region)) && (skip === 's' || !st.sector || x.s.includes(st.sector));
      const on = rows.filter(x => hit(x));
      dir.replaceChildren(...on.map(x => x.el));
      const active = st.region || st.sector || st.q.trim();
      const picked = [st.region, st.sector].filter(Boolean);
      sum.textContent = picked.length ? 'Filters: ' + picked.join(', ') : 'Filter by region or sector';
      const short = !all && on.length > 48;
      dir.classList.toggle('short', short);
      more.hidden = !short; more.textContent = `Show all ${on.length} companies`;
      clear.hidden = !active; none.hidden = on.length > 0;
      count.textContent = on.length === 1 ? '1 company' : `${on.length} companies`;
      speak(on.length ? count.textContent : none.textContent);
      press(regs, b => b.dataset.v === st.region); press(secs, b => b.dataset.v === st.sector);
      /* each filter doubles as a bar: how many companies it would leave, given the other filter and the search */
      const tally = (list, k) => {
        const n = list.map(b => rows.filter(x => hit(x, k) && x[k].includes(b.dataset.v)).length), top = Math.max(1, ...n);
        list.forEach((b, i) => { $('small', b).textContent = n[i]; b.style.setProperty('--p', (n[i] / top).toFixed(3)); b.classList.toggle('zero', !n[i]); });
        list[0].parentElement.classList.toggle('picked', list.some(b => b.getAttribute('aria-pressed') === 'true'));
      };
      tally(regs, 'r'); tally(secs, 's');
      setQuery(st);
    };
    regs.forEach(b => b.addEventListener('click', () => { st.region = st.region === b.dataset.v ? '' : b.dataset.v; all = false; run(); }));
    secs.forEach(b => b.addEventListener('click', () => { st.sector = st.sector === b.dataset.v ? '' : b.dataset.v; all = false; run(); }));
    q.addEventListener('input', () => { st.q = q.value; all = false; run(); });
    /* Enter, or the Search key on a phone keyboard: focus moves to the count, which puts the keyboard away and reads the result */
    q.form.addEventListener('submit', () => { count.tabIndex = -1; count.focus({ preventScroll: true }); });
    more.addEventListener('click', () => { all = true; run(); const next = $$('li', dir)[40]; next.tabIndex = -1; next.focus({ preventScroll: true }); });
    clear.addEventListener('click', () => { st.region = st.sector = st.q = q.value = ''; all = false; run(); q.focus(); });
    run();
  }

  /* team: filters, photo toggle, profiles */
  const grid = $('.team');
  if (grid) {
    const people = $$('.person', grid), by = Object.fromEntries(team.map(m => [m.slug, m]));
    const tabs = $$('#fteam .pill'), num = $('#tcount');
    const match = { all: () => true, deal: m => m.deal, ops: m => !m.deal };
    let shown = people;
    tabs.forEach(b => {
      const f = match[b.dataset.v] || (m => m.deal && m.lend.includes(b.dataset.v));
      $('small', b).textContent = team.filter(f).length;
      b.addEventListener('click', () => {
        shown = people.filter(p => { const ok = f(by[p.dataset.slug]); p.parentElement.hidden = !ok; return ok; });
        press(tabs, t => t === b);
        num.textContent = shown.length === 1 ? '1 person shown' : `${shown.length} people shown`;
      });
    });
    const photo = $('#photos');
    const src = slug => `assets/${photo.getAttribute('aria-pressed') === 'true' ? 'team' : 'team-illustrated'}/${slug}.webp`;
    photo.addEventListener('click', () => {
      photo.setAttribute('aria-pressed', photo.getAttribute('aria-pressed') !== 'true');
      people.forEach(p => $('img', p).src = src(p.dataset.slug));
    });
    const dlg = $('#profile'), body = $('#pf-body');
    let slug, opener;
    /* the region and need chosen earlier come along; otherwise a region only when the person covers just one */
    const about = m => { const o = new URLSearchParams(), r = params.get('region') || (m.lend.length === 1 ? m.lend[0] : ''), n = params.get('need'); if (r) o.set('region', r); if (n) o.set('need', n); return o.size ? '?' + o : ''; };
    const fill = s => {
      slug = s; const m = by[s];
      body.innerHTML = `<div class="pf-head"><div class="oval"><img src="${src(s)}" alt="" width="360" height="360"></div><div><h2 class="t2" id="pf-name">${esc(m.name)}</h2>${m.title || m.region ? `<p>${[m.title, m.region].filter(Boolean).map(esc).join('<br>')}</p>` : ''}</div></div>`
        + (m.bio ? `<p>${esc(m.bio)}</p>` : '<p>Bio to come.</p>')
        + (m.focus.length ? `<h3 class="t4">Focus</h3><ul class="chips">${m.focus.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '')
        + (m.prior.length ? `<h3 class="t4">Before PFG</h3><p>${m.prior.map(esc).join('; ')}</p>` : '')
        + `<div class="btns"><a class="btn solid" href="connect.html${esc(about(m))}">Contact PFG</a></div>`;
      setUrl('#p-' + s);
      dlg.scrollTop = 0;
    };
    const tell = () => { const l = shown.map(p => p.dataset.slug), i = l.indexOf(slug); $('#pf-say').textContent = `${by[slug].name}${i < 0 ? '' : `, ${i + 1} of ${l.length}`}`; };
    const open = (s, from) => { if (!Object.hasOwn(by, s)) return; opener = from; fill(s); dlg.showModal(); dlg.focus({ preventScroll: true }); };
    const step = d => { const l = shown.map(p => p.dataset.slug), had = body.contains(document.activeElement); fill(l[(l.indexOf(slug) + d + l.length) % l.length]); tell(); if (had) dlg.focus({ preventScroll: true }); };
    people.forEach(p => p.addEventListener('click', () => open(p.dataset.slug, p)));
    $('#pf-prev').addEventListener('click', () => step(-1));
    $('#pf-next').addEventListener('click', () => step(1));
    $('#pf-close').addEventListener('click', () => dlg.close());
    /* a press that starts and ends outside closes it; the second half of a double-click, or a text selection let go outside, does not */
    let down;
    dlg.addEventListener('pointerdown', e => down = e.target);
    dlg.addEventListener('click', e => e.target === dlg && down === dlg && e.detail < 2 && dlg.close());
    dlg.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
    dlg.addEventListener('close', () => {
      setUrl(location.pathname + location.search); $('#pf-say').textContent = '';
      if (opener) { opener.focus({ preventScroll: true }); opener.scrollIntoView({ block: 'nearest' }); }
    });
    const h = location.hash.match(/^#p-(.+)$/);
    if (h) open(h[1], people.find(p => p.dataset.slug === h[1]));
  }

  /* who to talk to: people whose public bio covers the region, fintech specialists first for asset-backed needs */
  const suggest = (region, abl, need) => {
    const about = '?' + new URLSearchParams({ region, ...need && { need } });
    const deal = team.filter(m => m.deal), local = deal.filter(m => m.lend.includes(region));
    const order = abl
      ? [...local.filter(m => m.fintech), ...deal.filter(m => m.fintech), ...local]
      : [...local, ...deal.filter(m => /business development|president/i.test(m.title))];
    return [...new Set(order)].slice(0, 4).map(m => {
      const why = [m.lend.includes(region) && 'covers ' + region, abl && m.fintech && 'fintech and structured credit'].filter(Boolean).join(', ');
      return mate(m, [m.title, why && why[0].toUpperCase() + why.slice(1) + '.'].filter(Boolean).join('. ') || 'Investment team', about);
    }).join('');
  };

  /* facility finder */
  const form = $('#finder');
  if (form) {
    const qs = $$('.fq', form), keys = qs.map(q => q.dataset.q), ans = {};
    const step = $('.fstep'), bar = $('.fprog i'), res = $('#fresult'), back = $('#fback'), log = $$('.sofar li');
    const label = k => $(`.fq[data-q=${k}] .opt[data-v="${CSS.escape(ans[k])}"]`, form)?.textContent;
    let i = 0;
    const paint = () => {
      keys.forEach((k, j) => {
        press($$('.opt', qs[j]), o => o.dataset.v === ans[k]);
        const b = $('button', log[j]); $('b', b).textContent = label(k) || 'Not answered'; b.disabled = !ans[k];
      });
      setQuery(ans);
    };
    const go = (n, focus = true) => {
      i = n; form.hidden = false; res.hidden = true;
      qs.forEach((q, j) => q.classList.toggle('cur', j === n));
      step.textContent = `Question ${n + 1} of ${qs.length}`;
      bar.style.width = (n + 1) / (qs.length + 1) * 100 + '%';
      back.hidden = n === 0;
      paint();
      if (focus) {
        ($('.opt[aria-pressed=true]', qs[n]) || $('.opt', qs[n])).focus({ preventScroll: true });
        const top = qs[n].getBoundingClientRect().top;
        if (top < hdr.offsetHeight || top > innerHeight * .5) qs[n].scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
      }
    };
    const verdict = () => {
      const { stage, rev, use } = ans;
      if (stage === 'lender' || use === 'book' || rev === 'assets') return {
        abl: true, title: 'Asset-backed or warehouse facility',
        why: 'Lenders and fintech originators often scale fastest with a facility that funds a specific pool of loans or receivables, and grows as the pool grows.' + (rev === 'lt5' ? ' A book under $5 million may be early for PFG’s usual range, so start with a conversation.' : ''),
        fit: ['Asset portfolios of $5 million or more', 'Loans of $1 million to $50 million', 'Expect questions on loan book performance, collections and first-loss capital']
      };
      if (stage === 'pre' || rev === 'lt5') return {
        title: 'It may be early for debt', need: 'Whether debt suits us yet',
        why: 'PFG usually backs companies with $5 million to $150 million in revenue. ' + (stage === 'pre' ? 'Before there is revenue' : 'Below that') + ', equity is often the more patient option. A conversation now still helps you plan.',
        fit: ['Signals that help: recurring revenue, healthy margins and a clear use for the money']
      };
      if (rev === 'gt150') return {
        title: 'A tailored structure',
        why: 'Above $150 million in revenue sits outside PFG’s usual published range, so the team would need to look at your situation directly.',
        fit: ['Loans of $1 million to $50 million', 'Term loans, lines of credit, and royalty or revenue-based finance']
      };
      return {
        title: 'Growth debt',
        why: { acq: 'Growth debt can fund an acquisition while limiting dilution.', buffer: 'Growth debt can provide a buffer for the unexpected, structured around your cash flow.' }[use] || 'Growth debt can fund product, sales and marketing, or new markets, and is usually cheaper than equity.',
        fit: ['Loans of $1 million to $50 million for companies with $5 million to $150 million in revenue', 'Term loans, lines of credit, and royalty or revenue-based finance', 'Usual terms: security over assets, financial covenants, and warrants or conversion rights']
      };
    };
    const result = (move = true) => {
      const v = verdict();
      paint();
      const to = 'connect.html?' + new URLSearchParams({ region: ans.region, need: v.need || v.title });
      const like = v.need ? null
        : v.abl ? (ans.region === 'Middle East & North Africa' ? ['tabby', 'Tabby: a receivables facility for a shopping and financial services app'] : ['kredivo', 'Kredivo: a warehouse facility for a digital credit card'])
        : ans.use === 'acq' || ans.region === 'Latin America' ? ['suma', 'SUMA: a facility for new markets and acquisitions']
        : ans.region === 'Australia & New Zealand' ? ['koala', 'Koala: a term loan that grew with the business']
        : ans.region === 'North America' ? ['divvydose', 'divvyDOSE: a senior term loan with no venture backing'] : null;
      /* what follows a first conversation, in the words of the process on the What we do page */
      const next = v.need ? '' : `<h3 class="t3">What happens if you get in touch</h3><ol class="next" role="list">${[
        ['First call', 'A quick conversation and a look at your introductory materials, to check basic fit.'],
        ['Diligence pack', `We sign an NDA and ask for financials${v.abl ? ', company documents and loan book data' : ' and company documents'}.`],
        ['Term sheet to close', 'If the full team approves the investment, you receive a credit-approved term sheet. In most cases funds are available three to five weeks after that.']
      ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
      const more = (v.abl ? [['asset-backed', 'How asset-backed lending works'], ['process', 'Every step from first call to close']]
        : v.need ? [['timing', 'Signs that debt fits'], ['compare', 'Growth debt and venture debt compared']]
        : [['structures', 'Six ways to shape a facility'], ['criteria', 'What PFG looks for']])
        .map(([h, t]) => `<a class="link" href="growth-debt.html#${h}">${t}</a>`).join('');
      res.innerHTML = `<div class="rcard"><h2 class="t2" tabindex="-1">${v.title}</h2><p class="lede">${v.why}</p><ul>${v.fit.map(f => `<li>${f}</li>`).join('')}</ul><div class="btns"><a class="btn hot" href="${esc(to)}">Contact PFG about this</a>${navigator.clipboard ? '<button type="button" class="btn" id="fcopy">Copy link to this result</button>' : ''}<button type="button" class="btn" id="fagain">Start again</button></div><p class="vh" role="status" id="fcopied"></p></div>
        ${like ? `<h3 class="t3">A company in a similar place</h3><p><a class="link" href="portfolio.html#${like[0]}">${like[1]}</a></p>` : ''}
        ${next}<p class="more">${more}</p>
        <h3 class="t3">People to talk to first</h3><div class="mates">${suggest(ans.region, v.abl, v.need || v.title)}</div>`;
      form.hidden = true; res.hidden = false; step.textContent = 'Your indicative result'; bar.style.width = '100%';
      $('#fagain').addEventListener('click', () => { keys.forEach(k => delete ans[k]); go(0); });
      $('#fcopy')?.addEventListener('click', e => navigator.clipboard.writeText(location.href).then(() => {
        const b = e.currentTarget || $('#fcopy'); b.textContent = 'Link copied'; $('#fcopied').textContent = 'Link copied';
        setTimeout(() => { b.textContent = 'Copy link to this result'; $('#fcopied').textContent = ''; }, 2600);
      }, () => {}));
      if (move) { $('h2', res).focus({ preventScroll: true }); $('.finder').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
    };
    qs.forEach((q, j) => $$('.opt', q).forEach(o => o.addEventListener('click', e => {
      if (e.detail > 1) return;  /* the second half of a double-click would answer the next question */
      ans[keys[j]] = o.dataset.v;
      const next = keys.findIndex(k => !ans[k]);
      paint(); next < 0 ? result() : go(next);
    })));
    back.addEventListener('click', () => go(i - 1));
    log.forEach((li, j) => $('button', li).addEventListener('click', () => go(j)));
    keys.forEach((k, j) => { const v = params.get(k); if (v && $$('.opt', qs[j]).some(o => o.dataset.v === v)) ans[k] = v; });
    const first = keys.findIndex(k => !ans[k]);
    first < 0 ? result(false) : go(first, false);
  }

  /* contact form: checks the fields, then shows what would happen. Sends nothing. */
  const contact = $('#contact');
  if (contact) {
    const region = $('#region'), msg = $('#message'), need = params.get('need');
    if ([...region.options].some(o => o.value === params.get('region'))) region.value = params.get('region');
    if (need) msg.value = `We would like to talk about: ${need.slice(0, 80)}. `;
    const rules = {
      name: v => v.trim() ? '' : 'Add your name so we know who to reply to.',
      email: v => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Add an email address like name@company.com.',
      region: v => v ? '' : 'Choose the region you mainly operate in.'
    };
    const check = id => {
      const el = $('#' + id), text = rules[id](el.value), err = $(`#${id}-err`);
      err.textContent = text; err.hidden = !text; el.setAttribute('aria-invalid', !!text);
      return !text;
    };
    Object.keys(rules).forEach(id => $('#' + id).addEventListener('input', () => $('#' + id).hasAttribute('aria-invalid') && check(id)));
    contact.addEventListener('submit', e => {
      e.preventDefault();
      const bad = Object.keys(rules).filter(id => !check(id));
      if (bad.length) {
        const el = $('#' + bad[0]), box = $(`label[for=${bad[0]}]`), t = box.getBoundingClientRect().top;
        el.focus({ preventScroll: true });
        if (t < hdr.offsetHeight + 8 || t > innerHeight * .6) box.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
        return;
      }
      const done = $('#done');
      done.innerHTML = `<h2 class="t3" tabindex="-1">This is where the thank-you would appear</h2><p>Nothing was sent, because this is a design mockup. On a live site the enquiry would reach PFG’s general inbox and be passed to someone who covers ${esc(region.value)}, such as:</p><div class="mates">${suggest(region.value, /asset-backed/i.test(msg.value))}</div><button type="button" class="btn" id="again">Back to the form</button>`;
      contact.hidden = true; done.hidden = false; $('h2', done).focus({ preventScroll: true }); done.scrollIntoView({ block: 'start' });
      $('#again').addEventListener('click', () => { done.hidden = true; contact.hidden = false; $('#name').focus(); });
    });
  }

  /* printing: every folded part opens, then goes back to how it was */
  let folded = [];
  addEventListener('beforeprint', () => {
    folded = $$('details:not([open])').filter(d => !d.matches('.toc'));
    folded.forEach(d => { if (d.name) { d.dataset.name = d.name; d.removeAttribute('name'); } d.open = true; });
  });
  addEventListener('afterprint', () => { folded.forEach(d => { d.open = false; if (d.dataset.name) d.setAttribute('name', d.dataset.name); }); folded = []; });

  /* local time in each office */
  const clocks = $$('.now[data-tz]');
  if (clocks.length) {
    const tick = () => clocks.forEach(c => {
      const now = new Date(), s = new Intl.DateTimeFormat('en-AU', { timeZone: c.dataset.tz, weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(now);
      if (c.dataset.s !== s) { c.dataset.s = s; c.innerHTML = `Local time: <time datetime="${now.toISOString()}">${s}</time>`; }
    });
    tick(); setInterval(tick, 20000);
  }
})();
