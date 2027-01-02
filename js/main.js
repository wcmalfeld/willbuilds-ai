// Two parts: the Projects and Lab listings, then the homepage project boxes.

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
      const group = row.closest('[data-group]')?.dataset.group;
      const visibleGroup = searching || !current || group === current;
      const match =
        visibleGroup &&
        (!q || row.dataset.search.includes(q)) &&
        (!activeTag || row.dataset.tags.split(' ').includes(activeTag));
      row.hidden = !match;
      if (visibleGroup) inView++;
      if (match) shown++;
    });
    // One continuous grid, unless a single group is open (see css/style.css).
    listing.classList.toggle('listing--flat', searching || !current);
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
