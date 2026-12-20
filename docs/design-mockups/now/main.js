import { featuredRepositories, orbitDate, orbitMerges, orbitRepositories } from '../../../WebApp/src/app/now/orbit-data';
import { mountMap } from './map.js';

const { site, icons, githubProfileUrl, focusItems, exploring, releases } = context;
const $ = (selector) => document.querySelector(selector);
const format = (n) => n.toLocaleString('en-US');
const dateLabel = (date) =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const external = (href, label) =>
  `<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ${icons.heroArrowUpRight}</a>`;

const projects = orbitRepositories.map((p) => ({
  ...p,
  count: p.rows.length,
  icon: icons[p.icon],
  story: p.lead.story,
  rows: [],
}));
const rows = orbitMerges.map((merge) => {
  const project = projects[merge.repoId];
  const row = { ...merge, project, repo: project.slug };
  if (merge === project.lead) project.lead = row;
  project.rows.push(row);
  return row;
});
const numHighlights = rows.filter((r) => r.impact).length;
const mergeCount = (n) => format(n) + (n === 1 ? ' merge' : ' merges');

$('#nav').innerHTML = `<a href="${site}/home" class="brand">${icons.simpleNixos}khaneliman</a>
  <div class="links">
    <a href="${site}/home">Home</a><a href="${site}/projects">Projects</a>
    <a href="${site}/personal/resume">Résumé</a><a href="#hero" aria-current="page">Now</a>
    <a href="${site}/personal/about">About</a><a href="${site}/personal/contact">Contact</a>
  </div>
  <div class="tools"><button data-browse aria-label="Search the archive">${icons.heroMagnifyingGlass}</button>
  <a href="${githubProfileUrl}" aria-label="khaneliman on GitHub" target="_blank" rel="noopener noreferrer">${icons.simpleGithub}</a></div>`;

$('#summary').innerHTML =
  `<button data-browse><strong>${format(rows.length)}</strong> merged pull requests</button> in <strong>${projects.length}</strong> repositories`;
$('#find').innerHTML = icons.heroMagnifyingGlass + '<span>Find a repo</span><kbd>/</kbd>';
$('#close').innerHTML = icons.heroXMark;
$('#all-picks').innerHTML = `All ${numHighlights} highlights ${icons.heroArrowDown}`;
$('#all-picks').onclick = () => {
  resetFilters();
  picks.setAttribute('aria-pressed', 'true');
  revealArchive();
};
const rail = $('#legend');
const featured = featuredRepositories.map((p) => projects[p.id]);
rail.innerHTML = featured
  .map(
    ({ name, story, icon, color, id }) => `
<button data-id="${id}" style="--key:${color}">
  <span>${icon}${escape(name)}</span>${story.label}
</button>`
  )
  .join('');
rail.onclick = (e) => {
  const button = e.target.closest('button');
  if (button) {
    select(projects[button.dataset.id].lead);
    if ($('#scene').getBoundingClientRect().top < 0) $('#hero').scrollIntoView();
  }
};

function activity(project) {
  const { rows, count, name, slug, owner, icon } = project;
  const first = Number(rows.at(-1).date.slice(0, 4));
  const last = Number(rows[0].date.slice(0, 4));
  const months = Array((last - first + 1) * 12).fill(0);
  for (const row of rows) {
    const [year, month] = row.date.split('-');
    months[(year - first) * 12 + Number(month) - 1]++;
  }
  const peak = Math.max(...months);
  const years = [];
  for (let i = 0; i < months.length; i += 12) {
    const block = months.slice(i, i + 12);
    const year = first + i / 12;
    const total = block.reduce((a, b) => a + b, 0);
    const label = year + ': ' + mergeCount(total);
    const bars = block
      .map((n) => `<i style="height:${n ? Math.max(13, (100 * n) / peak) : 4}%"${n ? '' : ' class="empty"'}></i>`)
      .join('');
    years.push(
      `<button value="${year}" aria-label="${label}" title="${label}" ${total ? '' : 'disabled'}><span>${bars}</span>${year}</button>`
    );
  }
  $('#project').innerHTML = `<div class="repo-head">
    <a href="https://github.com/${slug}" target="_blank" rel="noopener noreferrer">
      ${icon}<h2><small>${escape(owner)} /</small>${escape(name)}</h2>${icons.heroArrowUpRight}</a>
    <span>${mergeCount(count)}</span>
  </div>
  ${years.length > 1 ? `<div class="activity" role="group" aria-label="Monthly merges. Choose a year to open its pull requests.">${years.join('')}</div>` : ''}`;
}
let current;
const [newer, older] = $('#pager').children;
newer.innerHTML = icons.heroChevronLeft;
older.innerHTML = icons.heroChevronRight;
function select(row) {
  const { project: p, story, impact, href, date, number } = row;
  if (current?.project !== p) {
    $('#hero').style.setProperty('--selected', p.color);
    activity(p);
    $('#group-archive').innerHTML =
      (p.count > 1 ? 'Browse ' + mergeCount(p.count) : 'View in archive') + icons.heroArrowDown;
  }
  current = row;
  const at = p.rows.indexOf(row);
  $('#pager').hidden = p.count === 1;
  newer.disabled = at === 0;
  older.disabled = at === p.count - 1;
  const related = story?.related
    ? external(href.replace(/\d+$/, story.related), 'Related #' + story.related)
    : story?.route
      ? `<a href="${site}/projects/personal/${story.route}">Case study ${icons.heroArrowRight}</a>`
      : '';
  $('#spot').innerHTML = `<div class="meta">
    <span>${impact ? icons.heroSparkles + ' Highlight' : 'Merged'}</span>
    <time datetime="${date}">${dateLabel(date)}</time>
  </div>
  <h3>${escape(story?.title || row.title)}</h3>
  ${impact ? `<p>${escape(impact)}</p>` : ''}
  <div class="proof">${external(href, 'View #' + number)}${related}</div>`;
  for (const b of rail.children) b.setAttribute('aria-pressed', row === projects[b.dataset.id].lead);
  map.display(row);
}
for (const [button, delta, other] of [
  [newer, -1, older],
  [older, 1, newer],
]) {
  button.onclick = () => {
    const sequence = current.project.rows;
    select(sequence[sequence.indexOf(current) + delta]);
    if (button.disabled) other.focus();
  };
}
function browseProject(y = '') {
  resetFilters();
  repo.value = current.repo;
  year.value = y;
  revealArchive();
}
$('#group-archive').onclick = () => browseProject();
$('#project').onclick = (e) => {
  const button = e.target.closest('button');
  if (button) browseProject(button.value);
};

const directory = $('#directory');
const query = $('#query');
const matches = $('#matches');
function listProjects() {
  const part = query.value.trim().toLowerCase();
  const result = projects.filter((p) => p.slug.toLowerCase().includes(part) || p.name.toLowerCase().includes(part));
  $('#summary-count').textContent = result.length
    ? `${result.length} ${result.length === 1 ? 'repository' : 'repositories'} · Most merges first`
    : 'No repositories found. Try an owner or a shorter name.';
  matches.innerHTML = result
    .map(
      (p) => `<button data-id="${p.id}" style="--key:${p.color}" aria-pressed="${p === current.project}">
    ${p.icon}<span>${escape(p.owner)}/<strong>${escape(p.slug.split('/')[1])}</strong></span> <small>${mergeCount(p.count)}</small>
    </button>`
    )
    .join('');
  matches.scrollTop = 0;
}
query.oninput = listProjects;
$('#find').onclick = () => {
  query.value = '';
  listProjects();
  directory.showModal();
  query.focus();
};
$('#close').onclick = () => directory.close();
matches.onclick = (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  directory.close();
  select(projects[button.dataset.id].lead);
  $('#find').focus();
};
directory.onkeydown = (e) => {
  if (e.key === 'Enter' && e.target === query && !e.isComposing) {
    e.preventDefault();
    matches.firstElementChild?.click();
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const target = e.target;
    if (target === query) (e.key === 'ArrowDown' ? matches.firstElementChild : matches.lastElementChild)?.focus();
    else (e.key === 'ArrowDown' ? target.nextElementSibling : target.previousElementSibling)?.focus();
    if (target === matches.firstElementChild && e.key === 'ArrowUp') query.focus();
  }
};
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !directory.open && !e.target.matches('input,select')) {
    e.preventDefault();
    $('#find').click();
  }
});
const search = $('#search');
const repo = $('#repo');
const year = $('#year');
const picks = $('#picks');
const pages = $('#pages');
const pageSize = 8;
let page = 0;

$('#lens').innerHTML = icons.heroMagnifyingGlass;
$('#as-of').textContent = 'Public pull requests as of ' + dateLabel(orbitDate);
repo.add(new Option('All repositories', ''));
projects.forEach(({ slug }) => repo.add(new Option(slug, slug)));
year.add(new Option('All years', ''));
for (const y of new Set(rows.map((r) => r.date.slice(0, 4)))) year.add(new Option(y, y));
picks.innerHTML = icons.heroSparkles + 'Highlights (' + numHighlights + ')';

function renderArchive() {
  const query = search.value.trim().toLowerCase();
  const onlyHighlights = picks.getAttribute('aria-pressed') === 'true';
  const filtered = rows.filter(
    (r) =>
      (!repo.value || r.repo === repo.value) &&
      r.date.startsWith(year.value) &&
      (!onlyHighlights || r.impact) &&
      (/^#\d+$/.test(query)
        ? query === '#' + r.number
        : `${r.repo} ${r.project.name} ${r.number} ${r.title}`.toLowerCase().includes(query))
  );
  const start = page * pageSize;
  const range = filtered.slice(start, start + pageSize);
  const scope = [repo.value, year.value].filter(Boolean).join(' / ');
  let total = `${format(start + 1)}–${format(start + range.length)} of ${format(filtered.length)} merges`;
  if (filtered.length === 1) total = '1 merge';
  if (!filtered.length) total = 'No matches. Try a different title or repository.';
  $('#total').textContent = scope ? scope + ' · ' + total : total;
  $('#reset').hidden = !(query || year.value || repo.value || onlyHighlights);
  $('#rows').innerHTML = range
    .map((r) => {
      const g = r.project;
      return `<li style="--key:${g.color}">
      <a href="${r.href}" target="_blank" rel="noopener noreferrer">
        <time datetime="${r.date}">${dateLabel(r.date)}</time>
        <span class="source">${g.icon} ${escape(r.repo.split('/')[1])}</span>
        <span class="subject">${r.impact ? `<span aria-label="Highlight" role="img">${icons.heroSparkles}</span>` : ''}${escape(r.title)}
        ${onlyHighlights ? `<small>${escape(r.impact)}</small>` : ''}</span>
        <span class="number">#${r.number}${icons.heroArrowUpRight}</span>
      </a></li>`;
    })
    .join('');
  pages.hidden = filtered.length <= pageSize;
  const count = Math.ceil(filtered.length / pageSize);
  pages.innerHTML = `<button ${!page ? 'disabled' : ''} aria-label="Previous page">${icons.heroChevronLeft}</button>
    <span>Page ${page + 1} of ${count}</span>
    <button ${page + 1 >= count ? 'disabled' : ''} aria-label="Next page">${icons.heroChevronRight}</button>`;
}
function refresh() {
  page = 0;
  renderArchive();
}
function resetFilters() {
  search.value = repo.value = year.value = '';
  picks.setAttribute('aria-pressed', 'false');
}
function revealArchive() {
  refresh();
  search.focus({ preventScroll: true });
  $('#archive').scrollIntoView({ block: 'start' });
}
for (const button of document.querySelectorAll('[data-browse]')) {
  button.onclick = () => {
    resetFilters();
    revealArchive();
  };
}
search.oninput = refresh;
repo.onchange = year.onchange = refresh;
picks.onclick = () => {
  picks.setAttribute('aria-pressed', picks.getAttribute('aria-pressed') !== 'true');
  refresh();
};
$('#reset').onclick = () => {
  resetFilters();
  refresh();
  search.focus();
};
pages.onclick = (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const next = button === pages.lastElementChild;
  page += next ? 1 : -1;
  renderArchive();
  $('#rows a').focus({ preventScroll: true });
  $('.results').scrollIntoView({ block: 'start' });
};

const latest = releases[0];
$('#desk').innerHTML = `<div class="desk-head"><h2 id="desk-title">On my desk</h2>
  <span>Latest release: ${external(latest.href, escape(latest.title))}</span></div>
  <div class="focus">
    <p>${escape(focusItems[0].body)}</p>
    <p>${escape(focusItems[1].body)}</p>
  </div>
  <details><summary>What I’m exploring</summary>${exploring
    .map((item) => `<p><strong>${escape(item.title)}</strong> ${escape(item.body)}</p>`)
    .join('')}</details>`;
$('#foot').innerHTML = `<a href="${site}/projects/personal">Personal projects ${icons.heroArrowRight}</a>
  ${external(githubProfileUrl, 'Full GitHub activity')}`;

const map = mountMap(projects, icons, select);
renderArchive();
select(featured.find((p) => p.story.route === 'waybar').lead);
