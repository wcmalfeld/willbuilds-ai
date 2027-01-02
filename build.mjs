#!/usr/bin/env node
/* ============================================================
   WILLBUILDS.AI — static site build
   Reads content/ and writes plain HTML pages. No dependencies:
   run `node build.mjs`, then commit the generated files.
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE_URL = 'https://willbuilds.ai/';
// Folders this script owns. They are deleted and rebuilt on every run.
const GENERATED_DIRS = ['projects', 'lab', 'notes', 'about'];

const STATUS = {
  live: 'live',
  'in-development': 'in development',
  prototype: 'prototype',
  experimental: 'experimental',
  paused: 'paused',
  archived: 'archived',
};

// The arrow at the end of a link or button; it slides a little on hover.
const ARROW = '<span class="arrow" aria-hidden="true">→</span>';
const ARROW_BACK = '<span class="arrow arrow--back" aria-hidden="true">←</span>';

const site = readJSON('content/site.json');
const allProjects = readJSON('content/projects.json');
// "hidden": true keeps a project in the file but off the site.
const projects = allProjects.filter((p) => !p.hidden);
const notes = readNotes();
validate();

const SECTIONS = {
  projects: { title: 'Projects', noun: ['project', 'projects'] },
  lab: { title: 'Lab', noun: ['experiment', 'experiments'] },
};
const inSection = (key) => projects.filter((p) => p.category === key);
// A section with nothing in it gets no page, nav link or homepage link.
const shown = (key) => (key === 'notes' ? notes.length > 0 : inSection(key).length > 0);

/* ---------- build ---------- */

for (const dir of GENERATED_DIRS) rmSync(join(ROOT, dir), { recursive: true, force: true });

const pages = [];
emit('', homePage());
for (const key of Object.keys(SECTIONS).filter(shown)) {
  emit(`${key}/`, listingPage(key));
  for (const p of inSection(key)) emit(`${key}/${p.slug}/`, projectPage(p));
}
if (notes.length) {
  emit('notes/', notesPage());
  for (const n of notes) emit(`notes/${n.slug}/`, notePage(n));
}
emit('about/', aboutPage());
write('404.html', notFoundPage());
write('sitemap.xml', sitemap());

console.log(`built ${pages.length} pages + 404.html, sitemap.xml (${projects.length} projects, ${notes.length} notes)`);

/* ---------- pages ---------- */

function homePage() {
  const r = '';
  const flagships = projects.filter((p) => p.flagship);
  const featured = projects.filter((p) => p.featured && !p.flagship);
  // With flagships and nothing featured, the homepage shows the flagships alone.
  // Nine fills three full rows of the three-column card grid.
  const picks = (featured.length || flagships.length ? featured : inSection('projects')).slice(0, 9);
  const recent = notes.slice(0, 3);
  const body = `
  <section class="term term--intro" aria-labelledby="intro-title">
    <div class="term-bar" aria-hidden="true">
      <span class="term-dot"></span><span class="term-dot"></span><span class="term-dot"></span>
      <span class="term-title">will@builds: 80x24</span>
    </div>
    <div class="term-body">
      <p class="term-line"><span class="term-prompt" aria-hidden="true">$</span> whoami</p>
      <h1 class="term-line term-out term-h1" id="intro-title">${esc(site.name.toLowerCase())}, founder of ${esc(site.company)}<br>${esc(site.role)}</h1>
      <p class="term-line"><span class="term-prompt" aria-hidden="true">$</span> cat about.txt</p>
${site.intro.map((l) => `      <p class="term-line term-out">${esc(l)}</p>`).join('\n')}
      <div class="term-actions">
${site.cta ? `        <a class="btn btn--primary" href="mailto:${esc(site.email)}">${esc(site.cta)} ${ARROW}</a>
` : ''}        <a class="btn${site.cta ? '' : ' btn--primary'}" href="projects/">explore projects ${ARROW}</a>${shown('lab') ? `
        <a class="btn" href="lab/">visit the lab ${ARROW}</a>` : ''}${notes.length ? `
        <a class="btn" href="notes/">read notes ${ARROW}</a>` : ''}
      </div>
      <p class="term-line"><span class="term-prompt" aria-hidden="true">$</span> <span class="cursor" aria-hidden="true"></span></p>
    </div>
  </section>
${flagships.length ? currentProjects(flagships, r) : ''}
${picks.length ? `
  <section class="sect" aria-labelledby="featured-title">
    ${sectHead('featured-title', '$ ls ./projects --featured', 'Featured projects')}
    <ul class="card-grid">
${picks.map((p) => projectCard(p, r)).join('\n')}
    </ul>
  </section>` : ''}
  <p class="sect-more home-more">
    <a href="projects/">all projects (${inSection('projects').length}) ${ARROW}</a>${shown('lab') ? `
    <a href="lab/">lab experiments (${inSection('lab').length}) ${ARROW}</a>` : ''}
  </p>
${recent.length ? `
  <section class="sect" aria-labelledby="notes-title">
    ${sectHead('notes-title', '$ ls -t ./notes | head -3', 'Recent notes')}
    <ul class="proj-list">
${recent.map((n) => noteRow(n, r, 'h3')).join('\n')}
    </ul>
    <p class="sect-more"><a href="notes/">all notes (${notes.length}) ${ARROW}</a></p>
  </section>` : ''}`;
  return shell({
    path: '',
    title: site.title,
    description: site.description,
    // The picture shown when the homepage link is shared: 1200 by 630, with the
    // subject in the middle, so wide and square crops both keep it.
    image: site.sharePhoto,
    head: `${site.sharePhoto ? `<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.name)}">
<meta name="twitter:card" content="summary_large_image">
` : ''}<script>
  /* The site used to be one page; send old #projects / #about links to the new pages. */
  (function () { var to = { '#projects': 'projects/', '#about': 'about/' }[location.hash]; if (to) location.replace(to); })();
</script>`,
    body,
  });
}

function listingPage(key) {
  const path = `${key}/`;
  const r = rel(path);
  const { title, noun } = SECTIONS[key];
  const items = inSection(key);
  const groups = site.groups?.[key];
  const members = (match) => items.filter(match).map((p) => p.slug).join();
  // Only offer a tag as a filter when it narrows the list to more than one
  // item, and doesn't just repeat a group that's already its own heading.
  const groupSets = (groups || []).map((g) => members((p) => p.group === g.key));
  const counts = {};
  items.forEach((p) => p.tags.forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
  const filterTags = Object.keys(counts)
    .filter((t) => counts[t] > 1 && counts[t] < items.length && !groupSets.includes(members((p) => p.tags.includes(t))))
    .sort();
  const usedGroups = (groups || []).filter((g) => items.some((p) => p.group === g.key));
  const sections = usedGroups.map((g) => {
    const rows = items.filter((p) => p.group === g.key);
    return `      <section class="proj-group" id="${g.key}" data-group="${g.key}" aria-labelledby="group-${g.key}">
        <div class="group-head">
          <h2 class="group-title" id="group-${g.key}"><span class="hash" aria-hidden="true"># </span>${esc(g.title)}</h2>${g.blurb ? `
          <p class="group-blurb">${esc(g.blurb)}${g.link ? ` <a href="${esc(g.link.url)}" target="_blank" rel="noopener">${esc(g.link.text)} ${ARROW}</a>` : ''}</p>` : ''}
        </div>
        <ul class="card-grid">
${rows.map((p) => projectCard(p, r, { search: true })).join('\n')}
        </ul>
      </section>`;
  });
  // Grouped sections get a file-tree sidebar; js/main.js shows every
  // project in one grid, or one group at a time. Without JavaScript the tree is plain jump links over a stacked list.
  const list = usedGroups.length
    ? `    <div class="explorer">
      <nav class="tree" aria-label="${esc(title)} sections">
        <ul>
          <li class="tree-root"><a href="#all" data-show=""><span class="tree-name">${key}/</span><span class="tree-count">${items.length}</span></a></li>
${usedGroups.map((g) => `          <li><a href="#${g.key}" data-show="${g.key}"><span class="tree-name">${g.key}/</span><span class="tree-count">${items.filter((p) => p.group === g.key).length}</span></a></li>`).join('\n')}
        </ul>
      </nav>
      <div class="explorer-main">
        <p class="list-count" data-count aria-live="polite">${plural(items.length, noun)}</p>
        <ul class="card-grid" data-front-list aria-label="Current clients" hidden></ul>
${sections.join('\n')}
        <div class="empty" data-empty hidden>
          <p>No ${noun[1]} match that search.</p>
          <button class="btn btn--small" type="button" data-reset>clear search and filters</button>
        </div>
      </div>
    </div>`
    : `    <p class="list-count" data-count aria-live="polite">${plural(items.length, noun)}</p>
    <ul class="card-grid">
${items.map((p) => projectCard(p, r, { h: 'h2', search: true })).join('\n')}
    </ul>
    <div class="empty" data-empty hidden>
      <p>No ${noun[1]} match that search.</p>
      <button class="btn btn--small" type="button" data-reset>clear search and filters</button>
    </div>`;
  const body = `
  ${pageHead(r, [[key]], title, site.sections[key])}
  <section class="listing" data-listing data-noun="${noun[0]}" data-nouns="${noun[1]}" aria-label="${esc(title)}">
    <div class="list-tools" data-tools>
      <div class="search">
        <label class="search-label" for="q-${key}"><span aria-hidden="true">$ grep -i</span><span class="visually-hidden">Search ${noun[1]}</span></label>
        <input class="search-input" id="q-${key}" type="search" placeholder="search ${noun[1]}…" autocomplete="off" spellcheck="false" data-query>
        <button class="btn btn--small" type="button" data-clear hidden>clear</button>
      </div>${filterTags.length ? `
      <div class="filters" role="group" aria-label="Filter by tag">
        <button class="chip" type="button" data-tag="" aria-pressed="true">all</button>
${filterTags.map((t) => `        <button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('\n')}
      </div>` : ''}
    </div>
${list}
  </section>`;
  return shell({ path, title: `${title} | ${site.company}`, description: site.sections[key], active: key, body });
}

function projectPage(p) {
  const path = `${p.category}/${p.slug}/`;
  const r = rel(path);
  const section = SECTIONS[p.category];
  const group = site.groups?.[p.category]?.find((g) => g.key === p.group);
  const sectionHref = `${r}${p.category}/${group ? `#${group.key}` : ''}`;
  const links = [
    p.liveUrl && `<a class="btn btn--primary" href="${esc(p.liveUrl)}" target="_blank" rel="noopener">open live project ${ARROW}</a>`,
    p.readmeUrl && `<a class="btn${p.liveUrl ? '' : ' btn--primary'}" href="${esc(p.readmeUrl)}" target="_blank" rel="noopener">read the readme ${ARROW}</a>`,
    p.sourceUrl && `<a class="btn" href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">source code ${ARROW}</a>`,
  ].filter(Boolean);
  const meta = [
    ['status', statusBadge(p.status, '')],
    p.client && ['built for', esc(p.client)],
    p.access && ['access', esc(p.access)],
    ['section', `<a href="${sectionHref}">${p.category}${group ? ` / ${group.key}` : ''}</a>`],
    p.technologies?.length && ['built with', esc(p.technologies.join(', '))],
  ].filter(Boolean);
  // [title, html, anything that follows the section outside its text column]
  const sections = [
    p.business && [`about ${p.business.name}`, businessHtml(p.business, r)],
    ['overview', p.overview?.map((t) => `<p>${esc(t)}</p>`).join('\n')],
    ['problem', p.problem && `<p>${esc(p.problem)}</p>`],
    ['solution', p.solution && `<p>${esc(p.solution)}</p>`],
    ['how to use it', howToHtml(p.howTo)],
    ...(p.sections || []).map((s) => [s.title, markdown(s.body.join('\n')), caseImages(s, r)]),
    ['details', p.details?.length && `<ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`],
    ['tags', tagList(p.tags)],
  ].filter((s) => s && s[1]);
  const body = `
  <article class="readme">
    ${pageHead(r, [[p.category], [p.slug]], p.title, p.description)}
    <div class="readme-cols">
    <aside class="readme-side" aria-label="Project facts">
      <dl class="readme-meta">
${meta.map(([k, v]) => `        <div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n')}
      </dl>${sections.length > 2 ? `
      <nav class="toc" aria-labelledby="toc-title">
        <p class="toc-title" id="toc-title">on this page</p>
        <ul>
${sections.map(([title]) => `          <li><a href="#${sectionId(title)}">${esc(title)}</a></li>`).join('\n')}
        </ul>
      </nav>` : ''}
    </aside>
    <div class="readme-main">${links.length ? `
    <div class="btn-row">${links.join('\n      ')}</div>` : ''}${p.thumbnail ? `
    ${figure({ src: p.thumbnail, alt: p.thumbnailAlt || `${p.title} screenshot`, caption: p.thumbnailCaption }, r)}` : ''}${statsHtml(p.stats)}
${p.testimonial ? `    ${testimonialHtml(p.testimonial)}` : ''}
${sections.map(([title, html, after = '']) => readmeSection(title, html) + after).join('\n')}
    <p class="back-link"><a href="${sectionHref}">${ARROW_BACK} back to ${group ? esc(group.title.toLowerCase()) : section.title.toLowerCase()}</a></p>
    </div>
    </div>
  </article>`;
  return shell({
    path,
    title: `${p.title} | ${site.company}`,
    description: p.description,
    active: p.category,
    image: p.thumbnail,
    body,
  });
}

function notesPage() {
  const path = 'notes/';
  const r = rel(path);
  const body = `
  ${pageHead(r, [['notes']], 'Notes', site.sections.notes)}
  <ul class="proj-list">
${notes.map((n) => noteRow(n, r, 'h2')).join('\n')}
  </ul>`;
  return shell({ path, title: `Notes | ${site.company}`, description: site.sections.notes, active: 'notes', body });
}

function notePage(n) {
  const path = `notes/${n.slug}/`;
  const r = rel(path);
  const body = `
  <article class="readme">
    ${pageHead(r, [['notes'], [n.slug]], n.title, n.summary)}
    <p class="note-meta">${n.date ? `<time datetime="${esc(n.date)}">${esc(n.date)}</time>` : ''}${n.tags.length ? ` ${tagList(n.tags)}` : ''}</p>
    <div class="prose">
${markdown(n.body)}
    </div>
    <p class="back-link"><a href="${r}notes/">${ARROW_BACK} back to notes</a></p>
  </article>`;
  return shell({ path, title: `${n.title} | ${site.company}`, description: n.summary, active: 'notes', body });
}

function aboutPage() {
  const path = 'about/';
  const r = rel(path);
  const founder = `${site.name}, founder of ${site.company}`;
  const body = `
  ${pageHead(r, [['about']], 'About', `${founder}\n${site.role}`)}
  <div class="about-intro">${site.photo ? `
    <img class="about-photo" src="${r}${esc(site.photo)}"${sizeAttrs(site.photo)} alt="${esc(site.name)}">` : ''}
    <div class="prose">
${site.about.map((t) => `      <p>${linkify(esc(t))}</p>`).join('\n')}
    </div>
  </div>
${readmeSection('skills', site.skills.length && tagList(site.skills))}
${readmeSection('currently exploring', site.interests.length && `<ul>${site.interests.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`)}
${readmeSection('elsewhere', `<ul class="link-list">
${site.links.map((l) => `      <li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.text)}</a></li>`).join('\n')}
      <li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>
    </ul>`)}`;
  return shell({ path, title: `About | ${site.company}`, description: `${founder}, ${site.role}.`, active: 'about', body });
}

function notFoundPage() {
  // Served by GitHub Pages at any missing URL, so it uses root-absolute paths.
  const r = '/';
  const body = `
  <section class="term" aria-labelledby="nf-title">
    <div class="term-bar" aria-hidden="true">
      <span class="term-dot"></span><span class="term-dot"></span><span class="term-dot"></span>
      <span class="term-title">will@builds: 404</span>
    </div>
    <div class="term-body">
      <p class="term-line"><span class="term-prompt" aria-hidden="true">$</span> cd <span data-path>this-page</span></p>
      <h1 class="term-line term-out term-h1" id="nf-title">404: no such file or directory</h1>
      <p class="term-line term-comment"># the page may have moved when the site was reorganized</p>
      <div class="term-actions">
        <a class="btn btn--primary" href="${r}">go home ${ARROW}</a>
        <a class="btn" href="${r}projects/">projects ${ARROW}</a>${shown('lab') ? `
        <a class="btn" href="${r}lab/">lab ${ARROW}</a>` : ''}
      </div>
    </div>
  </section>`;
  return shell({ path: '404.html', root: r, title: `Not found | ${site.company}`, description: site.description, body, noindex: true });
}

function sitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>
`;
}

/* ---------- shared components ---------- */

function shell({ path, root, title, description, active, image, head = '', body, noindex = false }) {
  const r = root ?? rel(path);
  const home = r || './';
  const nav = [['projects'], shown('lab') && ['lab'], shown('notes') && ['notes'], ['about']].filter(Boolean).map(([key]) => {
    const current = path === `${key}/` ? ' aria-current="page"' : active === key ? ' aria-current="true"' : '';
    return `        <li><a href="${r}${key}/"${current}>${key}</a></li>`;
  });
  const ogImage = image ? `\n<meta property="og:image" content="${SITE_URL}${esc(image)}">` : '';
  return `<!DOCTYPE html>
<!-- Generated by build.mjs from content/ — edit content/, then run: node build.mjs -->
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">${noindex ? '\n<meta name="robots" content="noindex">' : `
<link rel="canonical" href="${SITE_URL}${path}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="willbuilds.ai">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">${ogImage}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}css/style.css">
<link rel="icon" href="${r}images/favicon.svg" type="image/svg+xml">
<script>document.documentElement.classList.add('js');</script>${head ? `\n${head}` : ''}
</head>
<body>
<a class="skip-link" href="#main">skip to content</a>

<header class="topbar">
  <div class="wrap">
    <a class="brand" href="${home}">${inlineSvg('images/willbuilds-logo.svg')}<span class="visually-hidden">willbuilds.ai home</span></a>
    <nav aria-label="Primary">
      <ul class="topnav">
${nav.join('\n')}
      </ul>
    </nav>
  </div>
</header>

<main class="wrap" id="main">
${body}
</main>

<footer class="site-footer" id="contact">
  <div class="wrap">
    <h2 class="footer-title">contact</h2>
    <div class="footer-lines">
      <p class="term-line"><span class="term-prompt" aria-hidden="true">$</span> contact --email <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
${site.links.filter((l) => l.footer !== false).map((l) => `      <p class="term-line"><span class="term-prompt" aria-hidden="true">$</span> contact ${esc(l.flag)} <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.text)}</a></p>`).join('\n')}
    </div>
    <p class="footer-note"># © ${new Date().getFullYear()} ${esc(site.company)} · willbuilds.ai</p>
  </div>
</footer>

<script src="${r}js/main.js" defer></script>
</body>
</html>
`;
}

// The logos are written into the page rather than linked, so they take the text
// color and follow light and dark mode.
function inlineSvg(file) {
  return readFileSync(join(ROOT, file), 'utf8').trim().replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
}

function pageHead(r, trail, title, lede) {
  // trail: [[segment], ...] — every segment but the last links to its folder.
  let href = r;
  const crumbs = trail.map(([seg], i) => {
    href += `${seg}/`;
    return i === trail.length - 1
      ? `<li aria-current="page">${esc(seg)}</li>`
      : `<li><a href="${href}">${esc(seg)}</a></li>`;
  });
  return `<header class="page-head">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r || './'}">willbuilds.ai</a></li>${crumbs.join('')}</ol></nav>
    <h1 class="page-title">${esc(title)}</h1>${lede ? `
    <p class="page-lede">${esc(lede)}</p>` : ''}
  </header>`;
}

function sectHead(id, cmd, title) {
  return `<div class="sect-head">
      <p class="sect-cmd" aria-hidden="true">${esc(cmd)}</p>
      <h2 class="sect-title" id="${id}">${esc(title)}</h2>
    </div>`;
}

// The text the search box on a listing page looks through.
function searchText(p) {
  return [p.title, p.summary, p.description, ...p.tags, ...(p.technologies || []), ...(p.overview || []), ...(p.details || []), ...(p.howTo?.steps || []), p.client, ...(p.sections || []).flatMap((s) => [s.title, ...s.body])]
    .filter(Boolean)
    .join(' ').toLowerCase();
}

// A project without a screenshot gets its folder path in the picture's place.
function projectCard(p, r, { h = 'h3', search = false } = {}) {
  const folder = p.group || p.category;
  // Client projects lead the full list, in the homepage's order (js/main.js moves them).
  const front = p.flagship ? ` data-front="${projects.filter((q) => q.flagship).indexOf(p)}"` : '';
  const data = search ? ` data-search="${esc(searchText(p))}" data-tags="${esc(p.tags.join(' '))}"${front}` : '';
  return `      <li class="card"${data}>${p.thumbnail ? `
        <div class="card-shot"><img class="card-thumb" src="${r}${esc(thumb(p.thumbnail))}"${sizeAttrs(thumb(p.thumbnail))} alt="" loading="lazy"></div>` : `
        <div class="card-shot" aria-hidden="true"><div class="card-thumb card-thumb--none"><span class="term-prompt">$</span> cd ${esc(p.slug)}</div></div>`}
        <div class="card-body">
          <p class="card-path" aria-hidden="true">~/${esc(p.category)}/${p.group ? `${esc(folder)}/` : ''}</p>
          <${h} class="card-title"><a class="proj-title" href="${r}${p.category}/${p.slug}/">${esc(p.title)}</a></${h}>
          <p class="card-desc">${esc(p.summary || p.description)}</p>
          <div class="card-meta">${statusBadge(p.status)}</div>
        </div>
      </li>`;
}

// A screenshot in a homepage box: the 800px copy, or the 1400px one where the
// box is wide or the screen is high-density.
function boxShot(file, r) {
  const [small, large] = [thumb(file), thumb(file, 1400)];
  const width = (f) => sizeAttrs(f).match(/width="(\d+)"/)?.[1];
  const srcset = large !== small && width(small) && width(large)
    ? ` srcset="${r}${esc(small)} ${width(small)}w, ${r}${esc(large)} ${width(large)}w" sizes="(min-width: 1200px) 660px, (min-width: 961px) 56vw, (min-width: 641px) 46vw, 92vw"`
    : '';
  return `src="${r}${esc(small)}"${srcset}${sizeAttrs(small)}`;
}

// Projects marked "flagship" are the homepage's "Current Clients": a section for
// each business, with a wide, short box that scrolls left and right through its
// panels. js/main.js runs the tabs and arrows; without JavaScript the box still
// scrolls and swipes.
function currentProjects(items, r) {
  return `
  <section class="sect" aria-labelledby="current-title">
    ${sectHead('current-title', '$ ls ./clients --current', 'Current Clients')}
${items.map((p) => clientBox(p, r)).join('\n')}
  </section>`;
}

function clientBox(p, r) {
  const href = `${r}${p.category}/${p.slug}/`;
  const name = p.business?.name || (p.client || p.title).split(',')[0];
  const panels = [
    ['the project', `
          <div class="split">
            <div class="split-text">
              <h4 class="panel-title"><a href="${href}">${esc(p.title)}</a></h4>
              <p class="panel-desc">${esc(p.description)}</p>
              <div class="panel-foot">
                <a class="btn btn--primary" href="${href}">read the case study ${ARROW}</a>
                ${statusBadge(p.status)}
              </div>
            </div>${p.thumbnail ? `
            <a class="split-shot" href="${href}" tabindex="-1" aria-hidden="true"><img ${boxShot(p.thumbnail, r)} alt=""></a>` : ''}
          </div>`],
    ...[].concat(p.spotlight || []).map((s) => [s.tab, `
          <div class="split">
            <div class="split-text">
              <h4 class="panel-title">${esc(s.title)}</h4>
              <p class="panel-desc">${esc(s.text)}</p>
            </div>
            <a class="split-shot" href="${href}"><img ${boxShot(s.image.src, r)} alt="${esc(s.image.alt)}" loading="lazy"></a>
          </div>`]),
    (p.highlights?.length || p.stats?.length) && ['what it does', `${p.highlights?.length ? `
          <dl class="points">
${p.highlights.map((h) => `            <div><dt>${esc(h.label)}</dt><dd>${esc(h.text)}</dd></div>`).join('\n')}
          </dl>` : ''}${statsHtml(p.stats)}`],
    p.business && ['the business', businessHtml(p.business, r, `<h4 class="panel-title">${esc(p.business.name)}</h4>`)],
    p.testimonial && ['in their words', testimonialHtml(p.testimonial)],
  ].filter(Boolean);
  const many = panels.length > 1;
  return `    <section class="client" aria-labelledby="${esc(p.slug)}-name"${many ? ' data-slider' : ''}>
      <div class="client-head">
        <div class="client-id">
          <h3 class="client-name" id="${esc(p.slug)}-name">${p.business?.logo ? logoHtml(p.business, r) : esc(name)}</h3>${p.logoLink && p.liveUrl ? `
          <a class="client-link" href="${esc(p.liveUrl)}" target="_blank" rel="noopener">${esc(bareUrl(p.liveUrl))} ${ARROW}</a>` : ''}
        </div>${many ? `
        <div class="slider-nav">
          <div class="slider-tabs" role="group" aria-label="${esc(name)}: choose what to see">
${panels.map(([label], i) => `            <button class="chip" type="button" data-slide-to="${i}" aria-pressed="${i === 0}">${esc(label)}</button>`).join('\n')}
          </div>
          <div class="slider-arrows">
            <button class="btn" type="button" data-step="-1" aria-label="${esc(name)}: previous">←</button>
            <button class="btn" type="button" data-step="1" aria-label="${esc(name)}: next">→</button>
          </div>
        </div>` : ''}
      </div>
      <ul class="panels"${many ? ` tabindex="0" role="group" aria-label="${esc(name)}, scrolls left and right" data-track` : ''}>
${panels.map(([, html]) => `        <li class="panel">${html}
        </li>`).join('\n')}
      </ul>
    </section>`;
}

function statsHtml(stats) {
  if (!stats?.length) return '';
  return `
    <dl class="stats">
${stats.map((s) => `      <div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('\n')}
    </dl>`;
}

// A client's own words: { quote, name, role }. quote is a string, or a list of
// paragraphs for a longer one. Shown in the homepage box and on the project page.
function testimonialHtml(t) {
  if (!t) return '';
  const paras = [].concat(t.quote);
  const last = paras.length - 1;
  return `
        <figure class="testimonial">
          <blockquote>${paras.map((q, i) => `<p>“${esc(q)}${i === last ? '”' : ''}</p>`).join('')}</blockquote>
          <figcaption>${esc(t.name)}${t.role ? `, ${esc(t.role)}` : ''}</figcaption>
        </figure>`;
}

// A business's logo, with its light version (logoDark) for dark mode.
function logoHtml(b, r) {
  return `<picture>${b.logoDark ? `<source media="(prefers-color-scheme: dark)" srcset="${r}${esc(b.logoDark)}">` : ''}<img class="biz-logo" src="${r}${esc(b.logo)}"${sizeAttrs(b.logo)} alt="${esc(b.name)}"${b.logoHeight ? ` style="max-height:${Number(b.logoHeight)}px"` : ''}></picture>`;
}

// The client's business: { name, about, logo, logoDark, logoHeight, website, websiteImage, photo }.
// websiteImage is a screenshot of their site and photo is their building; each is
// { src, alt } and takes its place beside the description once it's there. The
// homepage has the logo above the box already, so it passes the name as the top.
function businessHtml(b, r, top = b.logo ? logoHtml(b, r) : '') {
  const shots = [b.photo, b.websiteImage].filter(Boolean);
  const site = b.website && bareUrl(b.website);
  return `
          <div class="biz biz--${shots.length}">
            <div class="biz-text">
              ${top}
              <p>${esc(b.about)}</p>${site ? `
              <p class="biz-link"><a href="${esc(b.website)}" target="_blank" rel="noopener">visit ${esc(site)} ${ARROW}</a></p>` : ''}
            </div>${shots.map((s) => `
            <img class="biz-shot" ${boxShot(s.src, r)} alt="${esc(s.alt)}" loading="lazy">`).join('')}
          </div>`;
}

// The images after a case-study section, which is { title, body: [Markdown lines],
// images: [{ src, alt, caption }] }. Two or more sit side by side.
function caseImages(s, r) {
  const images = s.images || [];
  const figures = images.map((i) => figure(i, r, ' loading="lazy"')).join('\n');
  return images.length > 1 ? `
    <div class="media-row">${figures}</div>` : figures && `\n    ${figures}`;
}

// Each picture links to its full-size file; js/main.js opens it over the page instead.
function figure({ src, alt, caption }, r, attrs = '') {
  return `<figure class="readme-media"><a class="zoom" href="${r}${esc(src)}" data-zoom><img src="${r}${esc(src)}"${sizeAttrs(src)} alt="${esc(alt)}"${attrs}></a>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
}

function noteRow(n, r, h) {
  return `      <li class="proj">
        <div class="proj-body">
          <${h} class="proj-name"><a class="proj-title" href="${r}notes/${n.slug}/"><span class="glyph" aria-hidden="true">&gt;</span>${esc(n.title)}</a></${h}>
          ${n.summary ? `<p class="proj-desc">${esc(n.summary)}</p>` : ''}
          <div class="proj-meta">${n.date ? `<time class="status" datetime="${esc(n.date)}">${esc(n.date)}</time>` : ''}${tagList(n.tags)}</div>
        </div>
      </li>`;
}

// Optional "how to use it" section: { intro, setup: [commands], steps: [..], tryAlso: [..] }.
// Every part is optional; with none of them the section is left out.
function howToHtml(h) {
  if (!h) return '';
  return [
    h.intro && `<p>${esc(h.intro)}</p>`,
    h.setup?.length && `<pre class="howto-cmd"><code>${h.setup.map(esc).join('\n')}</code></pre>`,
    h.steps?.length && `<ol class="howto-steps">${h.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`,
    h.tryAlso?.length && `<p class="howto-sub">other things to try</p>
      <ul>${h.tryAlso.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`,
  ].filter(Boolean).join('\n      ');
}

function sectionId(title) {
  return `s-${title.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

function readmeSection(title, html) {
  if (!html) return '';
  return `    <section class="readme-sect" id="${sectionId(title)}">
      <h2 class="readme-h"><span class="hash" aria-hidden="true">## </span>${esc(title)}</h2>
      ${html}
    </section>`;
}

function statusBadge(status, label = 'status: ') {
  return `<span class="status status--${status}"><span class="status-mark" aria-hidden="true"></span>${label}${STATUS[status]}</span>`;
}

function tagList(tags) {
  if (!tags?.length) return '';
  return `<ul class="tags" aria-label="Tags">${tags.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}</ul>`;
}

/* ---------- content loading ---------- */

function readNotes() {
  const dir = join(ROOT, 'content/notes');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => {
      const raw = readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n');
      const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
      if (!m) fail(`content/notes/${f}: missing the --- front matter block at the top`);
      const meta = Object.fromEntries(
        m[1].split('\n').filter((l) => l.includes(':')).map((l) => {
          const i = l.indexOf(':');
          return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
        }),
      );
      if (!meta.title) fail(`content/notes/${f}: front matter needs a title`);
      return {
        slug: f.replace(/\.md$/, ''),
        title: meta.title,
        date: meta.date || '',
        summary: meta.summary || '',
        tags: meta.tags ? meta.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        body: m[2],
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function validate() {
  const seen = new Set();
  allProjects.forEach((p, i) => {
    const where = `content/projects.json, entry ${i + 1}${p.slug ? ` (${p.slug})` : ''}`;
    for (const k of ['slug', 'title', 'category', 'status', 'description']) if (!p[k]) fail(`${where}: missing "${k}"`);
    if (!/^[a-z0-9-]+$/.test(p.slug)) fail(`${where}: slug must be lowercase-with-dashes`);
    if (seen.has(p.slug)) fail(`${where}: duplicate slug`);
    seen.add(p.slug);
    if (!['projects', 'lab'].includes(p.category)) fail(`${where}: category must be "projects" or "lab"`);
    if (!STATUS[p.status]) fail(`${where}: status must be one of ${Object.keys(STATUS).join(', ')}`);
    const groups = site.groups?.[p.category];
    if (groups && !groups.some((g) => g.key === p.group)) {
      fail(`${where}: "group" must be one of ${groups.map((g) => g.key).join(', ')} (set in content/site.json)`);
    }
    if (p.thumbnail && !existsSync(join(ROOT, p.thumbnail))) fail(`${where}: thumbnail ${p.thumbnail} not found`);
    if (p.highlights?.some((h) => !h.label || !h.text)) fail(`${where}: every highlight needs a "label" and a "text"`);
    if (p.testimonial && !(p.testimonial.quote && p.testimonial.name)) fail(`${where}: a testimonial needs a "quote" and a "name"`);
    for (const { tab, title, text, image } of [].concat(p.spotlight || [])) {
      if (!tab || !title || !text || !image?.alt) fail(`${where}: "spotlight" needs a "tab", "title", "text" and an "image" with "alt" text`);
      if (!image.src || !existsSync(join(ROOT, image.src))) fail(`${where}: spotlight image ${image.src} not found`);
    }
    if (p.business) {
      const b = p.business;
      if (!b.name || !b.about) fail(`${where}: "business" needs a "name" and an "about"`);
      for (const k of ['logo', 'logoDark']) if (b[k] && !existsSync(join(ROOT, b[k]))) fail(`${where}: business ${k} ${b[k]} not found`);
      for (const k of ['photo', 'websiteImage']) {
        if (!b[k]) continue;
        if (!b[k].src || !existsSync(join(ROOT, b[k].src))) fail(`${where}: business ${k} ${b[k].src} not found`);
        if (!b[k].alt) fail(`${where}: business ${k} needs "alt" text`);
      }
    }
    for (const s of p.sections || []) {
      if (!s.title || !Array.isArray(s.body)) fail(`${where}: every section needs a "title" and a "body" list`);
      for (const i of s.images || []) {
        if (!i.src || !existsSync(join(ROOT, i.src))) fail(`${where}: section image ${i.src} not found`);
        if (!i.alt) fail(`${where}: section image ${i.src} needs "alt" text`);
      }
    }
    p.tags ||= [];
  });
}

/* ---------- helpers ---------- */

function markdown(src) {
  const inline = (s) => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  const block = /^(```|#{2,4}\s|[-*]\s|\d+\.\s|>\s?)/;
  const lines = src.split('\n');
  const out = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith('```')) {
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      i++;
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
      continue;
    }
    const h = line.match(/^(#{2,4})\s+(.*)/);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    const list = [[/^[-*]\s+/, 'ul'], [/^\d+\.\s+/, 'ol']].find(([re]) => re.test(line));
    if (list) {
      const [re, tag] = list;
      const items = [];
      while (i < lines.length && re.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(re, ''))}</li>`);
      out.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(quote.join(' '))}</p></blockquote>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !block.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

function linkify(escaped) {
  // Turn bare domains in About copy (e.g. willmalfeld.com) into links.
  return escaped.replace(/\b([a-z0-9-]+\.(?:com|ai|dev|io|org))\b/g, '<a href="https://$1" target="_blank" rel="noopener">$1</a>');
}

// https://www.example.com/ as example.com, for link text.
function bareUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?|\/$/g, '');
}

function plural(n, [one, many]) {
  return `${n} ${n === 1 ? one : many}`;
}

function rel(path) {
  return '../'.repeat(path.split('/').filter(Boolean).length);
}

function emit(path, html) {
  pages.push(path);
  write(path ? `${path}index.html` : 'index.html', html);
}

// Width/height attributes for an image, read from the PNG or JPEG header, so the
// browser reserves its space before it loads (no layout shift).
function sizeAttrs(file) {
  try {
    const b = readFileSync(join(ROOT, file));
    if (b.toString('ascii', 1, 4) === 'PNG') return ` width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`;
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) break;
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return ` width="${b.readUInt16BE(i + 7)}" height="${b.readUInt16BE(i + 5)}"`;
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  } catch { /* unreadable: leave the size off */ }
  return '';
}

// Homepage cards and list rows show a screenshot at a few hundred pixels wide,
// so they get an 800px JPEG copy in images/thumbs/ (about a tenth of the size).
// The homepage boxes show them larger, so those also get a 1400px copy (-1400.jpg)
// when the screenshot is big enough to need one.
// It's made with macOS's built-in sips and remade when the screenshot changes.
// Without sips the full screenshot is used.
function thumb(file, max = 800) {
  const thumbs = (thumb.cache ??= new Map());
  const key = `${file}@${max}`;
  if (thumbs.has(key)) return thumbs.get(key);
  if (max > 800) {
    // Never enlarge a screenshot past its own size.
    const longest = Math.max(0, ...(sizeAttrs(file).match(/\d+/g) || []).map(Number));
    if (longest < 1000) return thumb(file);
    max = Math.min(max, longest);
  }
  const out = `images/thumbs/${file.split('/').pop().replace(/\.\w+$/, '')}${max > 800 ? '-1400' : ''}.jpg`;
  let use = file;
  try {
    const src = join(ROOT, file);
    const dst = join(ROOT, out);
    if (!existsSync(dst) || statSync(dst).mtimeMs < statSync(src).mtimeMs) {
      mkdirSync(dirname(dst), { recursive: true });
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', '-Z', String(max), src, '--out', dst], { stdio: 'ignore' });
    }
    use = out;
  } catch {
    if (existsSync(join(ROOT, out))) use = out;
  }
  thumbs.set(key, use);
  return use;
}

function write(file, contents) {
  const full = join(ROOT, file);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, contents);
}

function readJSON(file) {
  try {
    return JSON.parse(readFileSync(join(ROOT, file), 'utf8'));
  } catch (e) {
    fail(`${file}: ${e.message}`);
  }
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fail(msg) {
  console.error(`build failed: ${msg}`);
  process.exit(1);
}
