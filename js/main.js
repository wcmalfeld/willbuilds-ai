// Four parts: the Projects and Lab listings, the homepage project boxes,
// click-to-enlarge for the pictures on project pages, and the scroll effects.

// Section tree, search and tag filters for the Projects and Lab listings.
// build.mjs renders every entry as plain HTML; this script only hides and
// shows rows, so without JavaScript the full list still appears (unfiltered).

document.querySelectorAll('[data-listing]').forEach((listing) => {
  const input = listing.querySelector('[data-query]');
  const clear = listing.querySelector('[data-clear]');
  const reset = listing.querySelector('[data-reset]');
  const count = listing.querySelector('[data-count]');
  const empty = listing.querySelector('[data-empty]');
  const chips = [...listing.querySelectorAll('[data-tag]')];
  const rows = [...listing.querySelectorAll('[data-search]')];
  const groups = [...listing.querySelectorAll('[data-group]')];
  const links = [...listing.querySelectorAll('[data-show]')];
  const { noun, nouns } = listing.dataset;
  const homes = new Map(rows.map((row) => [row, { list: row.parentElement, group: row.closest('[data-group]')?.dataset.group }]));
  const frontList = listing.querySelector('[data-front-list]');
  const frontRows = rows.filter((row) => row.dataset.front).sort((a, b) => a.dataset.front - b.dataset.front);
  let activeTag = '';

  // Which group the tree has open: '' means all of them, in one grid.
  const groupFromHash = () => {
    const key = location.hash.slice(1);
    if (key === 'all') return '';
    return groups.some((g) => g.dataset.group === key) ? key : null;
  };
  let current = groups.length ? groupFromHash() ?? '' : '';

  listing.querySelector('[data-tools]').hidden = false;

  function apply() {
    const q = input.value.trim().toLowerCase();
    // While searching or filtering, look across every group.
    const searching = Boolean(q || activeTag);
    let shown = 0;
    let inView = 0;
    rows.forEach((row) => {
      const { group } = homes.get(row);
      const visibleGroup = searching || !current || group === current;
      const match =
        visibleGroup &&
        (!q || row.dataset.search.includes(q)) &&
        (!activeTag || row.dataset.tags.split(' ').includes(activeTag));
      row.hidden = !match;
      if (visibleGroup) inView++;
      if (match) shown++;
    });
    // One continuous grid, client projects first, unless a single group is open
    // (see css/style.css). Then every card goes back to its place in its group.
    const flat = searching || !current;
    listing.classList.toggle('listing--flat', flat);
    if (frontList && flat === frontList.hidden) {
      frontList.hidden = !flat;
      if (flat) frontList.append(...frontRows);
      else rows.forEach((row) => homes.get(row).list.append(row));
    }
    groups.forEach((g) => {
      g.hidden = !g.querySelector('[data-search]:not([hidden])');
    });
    links.forEach((a) => {
      if (!searching && a.dataset.show === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    count.textContent = searching
      ? `${shown} of ${rows.length} ${nouns} match`
      : `${inView} ${inView === 1 ? noun : nouns}`;
    clear.hidden = !input.value;
    empty.hidden = shown > 0;
  }

  function setTag(tag) {
    activeTag = tag;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.tag === tag)));
    apply();
  }

  function show(key) {
    current = key;
    input.value = '';
    setTag('');
  }

  input.addEventListener('input', apply);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) { input.value = ''; apply(); }
  });
  clear.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
  reset.addEventListener('click', () => { input.value = ''; setTag(''); input.focus(); });
  chips.forEach((c) => c.addEventListener('click', () => setTag(c.dataset.tag)));
  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    try { history.replaceState(null, '', a.getAttribute('href')); } catch { /* sandboxed */ }
    show(a.dataset.show);
  }));
  window.addEventListener('hashchange', () => {
    const key = groupFromHash();
    if (key !== null) show(key);
  });

  apply();
});

// Homepage "Current Clients": each business has a box that already scrolls by
// touch, trackpad and keyboard. This runs its tabs and arrows, and keeps the
// tabs in step with the scroll position.
document.querySelectorAll('[data-slider]').forEach((slider) => {
  const track = slider.querySelector('[data-track]');
  const slides = [...track.children];
  const tabs = [...slider.querySelectorAll('[data-slide-to]')];
  const arrows = [...slider.querySelectorAll('[data-step]')];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  function mark(index) {
    current = index;
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === index)));
    arrows.forEach((a) => a.setAttribute('aria-disabled', String(!slides[index + Number(a.dataset.step)])));
  }

  function go(index) {
    if (!slides[index]) return;
    track.scrollTo({ left: slides[index].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  function follow() {
    // The last panel can't reach the left edge, so the end of the row counts as it.
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    const gaps = slides.map((s) => Math.abs(s.offsetLeft - track.scrollLeft));
    const index = atEnd ? slides.length - 1 : gaps.indexOf(Math.min(...gaps));
    if (index !== current) mark(index);
  }

  tabs.forEach((t) => t.addEventListener('click', () => go(Number(t.dataset.slideTo))));
  arrows.forEach((a) => a.addEventListener('click', () => go(current + Number(a.dataset.step))));
  track.addEventListener('scroll', follow, { passive: true });
  mark(0);
  follow();
});

// Project pages: clicking a picture opens it large, over the page. The pictures
// are plain links to the image file, so without JavaScript they still open.
const zooms = [...document.querySelectorAll('[data-zoom]')];
if (zooms.length && window.HTMLDialogElement) {
  const many = zooms.length > 1;
  const box = document.createElement('dialog');
  box.className = 'viewer';
  box.setAttribute('aria-label', 'Enlarged picture');
  box.innerHTML = `
    <div class="viewer-bar">
      <span class="viewer-count" aria-live="polite"></span>
      ${many ? `<button class="btn btn--small" type="button" data-turn="-1" aria-label="previous picture">←</button>
      <button class="btn btn--small" type="button" data-turn="1" aria-label="next picture">→</button>` : ''}
      <button class="btn btn--small" type="button" data-close>close</button>
    </div>
    <div class="viewer-pan"><img alt=""></div>
    <p class="viewer-caption"></p>`;
  document.body.append(box);
  const big = box.querySelector('img');
  const pan = box.querySelector('.viewer-pan');
  const caption = box.querySelector('.viewer-caption');
  let at = 0;

  function view(index) {
    at = (index + zooms.length) % zooms.length;
    const small = zooms[at].querySelector('img');
    // The size comes from the page's own image, so nothing jumps while it loads.
    const [w, h] = [Number(small.getAttribute('width')) || 1600, Number(small.getAttribute('height')) || 1000];
    box.style.setProperty('--w', w);
    box.style.setProperty('--ratio', w / h);
    // Always clearly bigger than on the page, even if that means scrolling.
    box.style.setProperty('--least', `${Math.round(small.getBoundingClientRect().width * 1.25)}px`);
    big.src = zooms[at].href;
    big.alt = small.alt;
    caption.textContent = zooms[at].closest('figure').querySelector('figcaption')?.textContent ?? '';
    caption.hidden = !caption.textContent;
    box.querySelector('.viewer-count').textContent = many ? `picture ${at + 1} of ${zooms.length}` : '';
    pan.scrollTo(0, 0);
  }

  zooms.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (e) => {
      // Leave "open in a new tab" clicks alone.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      view(i);
      box.showModal();
    });
  });
  box.addEventListener('click', (e) => {
    const turn = e.target.closest('[data-turn]');
    if (turn) view(at + Number(turn.dataset.turn));
    // The dialog itself is only hit by a click on the dark area around it.
    else if (e.target === box || e.target.closest('[data-close]')) box.close();
  });
  box.addEventListener('keydown', (e) => {
    if (!many || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    view(at + (e.key === 'ArrowRight' ? 1 : -1));
  });
}

// Scroll effects: sections fade up and headline numbers count up, once, as they
// come into view. Skipped for visitors who ask for reduced motion. What's on
// screen when the page opens is never hidden, and without JavaScript nothing is.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const once = (run) => new IntersectionObserver((entries, watcher) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => { watcher.unobserve(e.target); run(e.target); });
  });

  const fade = once((el) => {
    el.classList.replace('reveal', 'revealed');
    // Tidy up, so filtering the project cards doesn't play it again.
    el.addEventListener('animationend', (e) => { if (e.target === el) el.classList.remove('revealed'); });
  });
  document.querySelectorAll('.client, .readme-sect, .readme-media, .card').forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('reveal');
    fade.observe(el);
  });

  const count = once((stats) => stats.querySelectorAll('dd').forEach((dd) => {
    const final = dd.textContent;
    // Plain numbers only, such as 168 or 1,300+. A measurement like 3" stays put.
    const [, digits, plus] = final.match(/^(\d[\d,]*)(\+?)$/) || [];
    if (!digits) return;
    const target = Number(digits.replaceAll(',', ''));
    let start;
    const step = (now) => {
      start ??= now;
      const t = Math.min((now - start) / 1200, 1);
      dd.textContent = t < 1 ? Math.round(target * (1 - (1 - t) ** 3)).toLocaleString('en-US') + plus : final;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  document.querySelectorAll('.stats').forEach((stats) => count.observe(stats));
}
