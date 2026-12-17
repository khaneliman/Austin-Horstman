import {
  catalogueQuery,
  companies,
  filterCatalogue,
  parseCatalogueFilters,
  personalCards,
  professionalCards,
  technologies,
} from '../../../WebApp/src/app/projects/catalogue/catalogue';
import { formatDateRange, formatIsoDate } from '../../../WebApp/src/app/shared/utils/date.utils';
import { fuzzyMatch } from '../../../WebApp/src/app/shared/utils/fuzzy-match';
import { AVAILABLE_THEMES } from '../../../WebApp/src/app/shared/services/theme-palette';
import {
  resolveGPrefixRoute,
  isEditableTarget,
  SHORTCUT_PREFIX_TIMEOUT_MS,
} from '../../../WebApp/src/app/shared/services/keyboard-shortcuts.helpers';
import { runTerminalCommand } from '../../../WebApp/src/app/core/components/terminal-easter-egg/terminal-commands';
import { matchesSequence, pushKey } from '../../../WebApp/src/app/core/components/terminal-easter-egg/konami';
const $ = (selector) => document.querySelector(selector);
const data = JSON.parse($('#snapshot').textContent);
const { profile, now, cases, icons, featured, social } = data;
const main = $('main');
const nav = $('#navigation');
const dialog = $('dialog');
const panel = $('#panel');
const routes = {
  '/home': 'Home',
  '/projects': 'Projects',
  '/personal/resume': 'Résumé',
  '/now': 'Now',
  '/personal/about': 'About',
  '/personal/contact': 'Contact',
};
const pixel = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const link = (path, title, style = '') => `<a href="#${path}" class="${style}">${title}</a>`;
const external = (url, label) =>
  `<a class="out" target="_blank" rel="noopener noreferrer" href="${url}">${label}${icons.ArrowUpRight}</a>`;
const section = (heading, content, extra = '') =>
  `<section><div class="section-head"><h2>${heading}</h2>${extra}</div>${content}</section>`;
const tags = (items) => `<div class="tags">${items.map((text) => `<span>${text}</span>`).join('')}</div>`;
const items = (lines) => `<ul>${lines.map((text) => `<li>${text}</li>`).join('')}</ul>`;
const copy = (lines) =>
  lines
    .map(
      (line) =>
        `<article><h3>${line.title}</h3><p>${line.content || line.description || line.body || ''}</p>${
          line.items?.length ? items(line.items) : ''
        }</article>`,
    )
    .join('');
const banner = (path, title, sub, style = '') =>
  `<div class="banner ${style}"><div class="wrap"><div class="path">${path}</div><h1>${title}</h1><p>${
    sub
  }</p></div></div>`;
const surface = (html) => `<div class="wrap content">${html}</div>`;
const projectTotal = professionalCards.length + personalCards.length;
const palette = $('#search');
const menu = $('#menu');
const scrollBox = () => ($('#site').scrollHeight > $('#site').clientHeight ? $('#site') : document.scrollingElement);
let catalog = '/projects';
let route;
let filters;
let defaultKind;
let shortcuts = true;

nav.innerHTML = Object.entries(routes)
  .map(([path, title]) => link(path, title))
  .join('');
palette.innerHTML = `${icons.MagnifyingGlass}<kbd>/</kbd>`;
$('#terminal').innerHTML = icons.CommandLine;
$('#close').innerHTML = icons.XMark;
menu.innerHTML = icons.Bars3;
function setMenu(open) {
  menu.ariaExpanded = open;
  nav.classList.toggle('open', open);
  if (open) nav.firstElementChild.focus();
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));

function projectRows(cards, compact = false) {
  return `<div class="entries">${cards
    .map((card, index) => {
      const glyph = [icons.ArrowPath, icons.Square3Stack3d, icons.CodeBracket, icons.DocumentText][index % 4];
      return link(
        card.route,
        `<span class="glyph">${glyph}</span><div><h3>${card.title}</h3><small>${card.company}${
          card.isNew ? ' · In development' : ''
        }</small>${compact ? '' : `<p>${card.description}</p>`}</div>${tags(
          card.technologies.slice(0, compact ? 2 : card.technologies.length),
        )}${icons.ChevronRight}`,
        `entry${compact ? ' compact' : ''}`,
      );
    })
    .join('')}</div>`;
}
function home() {
  return `<div class="sky"><div class="hero"><div class="lives">${pixel('heart').repeat(3)}</div><h1>${
    profile.name
  }</h1><p>${profile.title} <i>/</i> ${profile.location}</p><div class="actions">${link(
    '/projects',
    `${pixel('play')}Browse projects`,
    'primary',
  )}${link('/personal/resume', `${icons.DocumentText}Résumé`, 'secondary')}</div></div></div>${surface(
    `${section(
      'Selected work',
      projectRows(featured, true),
      link('/projects', `All ${projectTotal} projects ${icons.ArrowRight}`, 'more'),
    )}<div class="home-now">${pixel('nix')}<div><h2>Open source</h2><p>${now.totalMergedPrs.toLocaleString(
      'en-US',
    )} merged pull requests across ${now.openSourceRepos.length} repositories as of ${now.asOf}.</p></div>${link(
      '/now',
      `See activity ${icons.ArrowRight}`,
      'more',
    )}</div>`,
  )}`;
}
function select(key, label, choices) {
  return `<label>${label}<select name="${key}">${choices
    .map(([value, text]) => `<option value="${value}" ${filters[key] === value ? 'selected' : ''}>${text}</option>`)
    .join('')}</select></label>`;
}
function projects() {
  const options = (list, all) => [['', all], ...list.map((t) => [t, t])];
  return (
    banner('~/projects', 'Projects', 'Client work, personal tools and open-source contributions.', 'desk') +
    surface(
      `<div class="filters">${select('kind', 'Project type', [
        ['all', 'All projects'],
        ['professional', 'Professional'],
        ['personal', 'Personal'],
      ])}${select('company', 'Company', options(companies, 'All companies'))}${select(
        'technology',
        'Technology',
        options(technologies, 'All technologies'),
      )}</div><div class="summary"><h2 aria-live="polite" id="count"></h2><button id="reset">${
        icons.ArrowPath
      } Reset filters</button></div><div id="results"></div>`,
    )
  );
}
function personalRow(card) {
  return `<article class="personal"><small>${card.category}</small><h3>${card.title}</h3><p>${
    card.description
  }</p>${tags(card.technologies)}${card.projects
    .map(
      (child) =>
        `<p>${
          child.route ? link(child.route, child.name + icons.ArrowRight, 'more') : `<strong>${child.name}</strong>`
        } ${child.description}</p>`,
    )
    .join('')}${card.githubUrl ? external(card.githubUrl, 'View on GitHub') : ''}</article>`;
}
function filterResults() {
  const { professional, personal } = filterCatalogue(filters);
  const count = professional.length + personal.length;
  $('#count').textContent = count + (count === 1 ? ' project' : ' projects');
  $('#results').innerHTML = count
    ? projectRows(professional) + personal.map(personalRow).join('')
    : '<p class="empty">No matches. Try another company or technology, or reset the filters.</p>';
}
function filterURL(next) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(catalogueQuery(next, defaultKind))) if (value) params.set(key, value);
  return route + (params.size ? `?${params}` : '');
}
function study(c) {
  const employer = data.companies.find((company) => company.experienceRoute === c.backRoute);
  const stats =
    c.showQuickStats && c.quickStats?.length
      ? `<dl>${c.quickStats.map((s) => `<div><dt>${s.label}</dt><dd>${s.value}</dd></div>`).join('')}</dl>`
      : '';
  const back = `${link(catalog, `${icons.ArrowLeft} Projects`)} / ${
    employer ? link(c.backRoute, employer.displayName) : c.companyKey
  }`;
  const details = [...(c.technicalDetails || []), ...(c.specialSections || [])];
  return (
    banner(back, c.title, c.description, 'story') +
    surface(
      `<div class="reader">${stats}${tags(c.technologies.map((t) => t.name))}${section(
        c.overview.title,
        `<p>${c.overview.content}</p>`,
      )}${c.features?.length ? section('What we built', copy(c.features)) : ''}${
        details.length ? section('Technical details', copy(details)) : ''
      }${
        c.keyTakeaways?.length
          ? section('Key takeaways', items(c.keyTakeaways))
          : c.impact
            ? section('Impact', `<p>${c.impact}</p>`)
            : ''
      }${link(catalog, `${icons.ArrowLeft} Back to projects`, 'more')}</div>`,
    )
  );
}
function personalDetail(card, child) {
  const repo = now.openSourceRepos.find((r) => r.name.toLowerCase() === child.route.split('/').pop().replace('-', ' '));
  return (
    banner(
      `${link(catalog, `${icons.ArrowLeft} Projects`)} / Personal`,
      repo?.name || card.title,
      child.description,
      'desk',
    ) +
    surface(
      `<div class="reader">${tags(child.technologies)}${section(
        card.category,
        `<p>${card.description}</p>${items(card.highlights || [])}`,
      )}${
        repo
          ? section(
              'Contributions',
              `<p>${repo.mergedPrs} merged pull requests as of ${now.asOf}.</p>${external(
                repo.href,
                'Browse pull requests',
              )}`,
            )
          : ''
      }${external(`https://austinhorstman.dev${child.route}`, 'Read the full project on the current site')}</div>`,
    )
  );
}
const career = data.companies.map((company) => {
  const chain = company.acquisitionChain || [];
  const start =
    chain.find((c) => c.companyId === company.id)?.dateStart ||
    chain
      .map((c) => c.dateEnd)
      .filter(Boolean)
      .sort()
      .pop() ||
    company.dateStart;
  return { ...company, range: formatDateRange(start, company.dateEnd) };
});
function resume() {
  const timeline = career
    .map((c) =>
      link(
        c.experienceRoute,
        `<small>${c.range}</small><div><h3>${c.displayName}</h3><p>${c.position} · ${c.location}</p></div>${
          icons.ChevronRight
        }`,
        'job',
      ),
    )
    .join('');
  const skills = Object.entries(data.skills)
    .map(([group, list]) => `<article><h3>${group}</h3>${tags(list.map((t) => t.name))}</article>`)
    .join('');
  const parts = {
    Employment: `<div class="timeline">${timeline}</div>`,
    Projects: projectRows(data.resumeProjects, true),
    Technology: skills,
    Education: `<article><small>2013 - 2015</small><h3>Fox Valley Technical College</h3><p>Associate of Applied Science in IT Software Development</p>${external(
      'https://austinhorstman.dev/personal/resume/education/foxvalley',
      'Education details',
    )}</article>`,
  };
  return `${banner(
    '~/personal/resume',
    'Résumé',
    `${profile.title} · ${profile.yearsOfExperience}+ years in software · ${profile.location}`,
    'ridge',
  )}<nav class="jump" aria-label="Résumé sections">${Object.keys(parts)
    .map((name) => `<button data-jump="${name}">${name}</button>`)
    .join('')}</nav>${surface(
    Object.entries(parts)
      .map(([name, content]) => `<div tabindex="-1" id="${name}">${section(name, content)}</div>`)
      .join(''),
  )}`;
}
function experience(c) {
  const projects = professionalCards.filter((card) => card.company === c.displayName);
  return (
    banner(
      `${link('/personal/resume', `${icons.ArrowLeft} Résumé`)} / Employment`,
      c.displayName,
      `${c.position} · ${c.location} · ${c.range}`,
      'ridge',
    ) +
    surface(
      `<p>${c.description}</p>${section('Projects', projectRows(projects, true))}${
        c.achievements?.length ? section('Highlights', items(c.achievements)) : ''
      }${c.website ? external(c.website, 'Company website') : ''}`,
    )
  );
}
function activity() {
  const max = Math.max(...now.openSourceRepos.map((r) => r.mergedPrs));
  const graph = now.openSourceRepos
    .map(
      (r) =>
        `<a class="repo" href="${r.href}" target="_blank" rel="noopener noreferrer">${r.name}<span><b style="width:${
          (r.mergedPrs / max) * 100
        }%"></b></span><strong>${r.mergedPrs}</strong>${icons.ArrowUpRight}</a>`,
    )
    .join('');
  return (
    banner('~/now', 'Now', `Work and open source as of ${now.asOf}.`, 'rain') +
    surface(
      section(
        'Open source',
        `<p>${now.totalMergedPrs.toLocaleString(
          'en-US',
        )} merged pull requests. Select a repository to explore the work on GitHub.</p><div class="graph">${
          graph
        }</div>`,
      ) +
        section('Current focus', copy(now.focusItems)) +
        section(
          'Recently shipped',
          now.recentlyShipped
            .map(
              (ship) =>
                `<article><small>${formatIsoDate(ship.date)} · ${ship.repo}</small>${external(
                  ship.href,
                  ship.title,
                )}</article>`,
            )
            .join(''),
        ) +
        section('Exploring', copy(now.exploring)),
    )
  );
}
function about() {
  return surface(
    `<div class="portrait"><img alt="Austin Horstman" src="asset(../../../WebApp/src/assets/images/austin2.jpg)"><div><small>${
      profile.location
    }</small><h1>About me</h1><p>I’m ${profile.name}, a ${profile.tagline}</p></div></div>${section(
      'How I work',
      copy(data.principles),
    )}<div class="actions">${link('/personal/resume', 'View résumé', 'primary')}${link(
      '/personal/contact',
      'Contact',
      'secondary',
    )}</div>`,
  );
}
function contact() {
  return (
    banner('~/personal/contact', 'Get in touch', 'Choose a channel or prepare a message to copy.', 'rain') +
    surface(
      `<div class="contact">
         <div>
           <h2>Find me online</h2>
           ${external(social.linkedin, 'LinkedIn')}
           <p>Consulting, hiring and architecture.</p>
           ${external(social.github, 'GitHub')}
           <p>Open source, Nix and developer tools.</p>
         </div>
         <div class="draft">
           <h2>Prepare a message</h2>
           <p>This stays on your device. Nothing is sent.</p>
           <label>Name<input required minlength="2" autocomplete="name" id="name"></label>
           <label>Email<input required type="email" autocomplete="email" id="email"></label>
           <label>Message<textarea required minlength="10" rows="4" id="message"></textarea></label>
           <button class="primary" id="prepare">Prepare message ${icons.ArrowRight}</button>
           <div id="prepared" hidden>
             <textarea aria-label="Prepared message" readonly rows="6"></textarea>
             <button class="secondary" id="copy">${icons.Clipboard} Copy message</button>
             <p role="status"></p>
           </div>
         </div>
       </div>`,
    )
  );
}
function bindContact() {
  const prepared = $('#prepared'),
    draft = $('#prepared textarea'),
    status = $('#prepared p');
  $('.draft').oninput = () => {
    prepared.hidden = true;
    status.textContent = '';
  };
  $('#prepare').onclick = () => {
    for (const input of document.querySelectorAll('.draft [required]')) if (!input.reportValidity()) return;
    draft.value = `Name: ${$('#name').value}\nEmail: ${$('#email').value}\n\n${$('#message').value}`;
    prepared.hidden = false;
    draft.focus();
  };
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'Copied.';
    } catch {
      draft.select();
      status.textContent = 'Copy the selected message using your keyboard or device menu.';
    }
  };
}

const cataloguePaths = {
  '/projects': 'all',
  '/projects/professional': 'professional',
  '/projects/personal': 'personal',
};
const pages = {
  '/home': home,
  '/personal/resume': resume,
  '/now': activity,
  '/personal/about': about,
  '/personal/contact': contact,
};
function render() {
  const [path, query] = location.hash.slice(1).split('?');
  const previous = route;
  route = path || '/home';
  if (dialog.open) dialog.close();
  setMenu(false);
  if (Object.hasOwn(cataloguePaths, route)) {
    defaultKind = cataloguePaths[route];
    filters = parseCatalogueFilters(new URLSearchParams(query), defaultKind);
    catalog = filterURL(filters);
    if (previous === route) {
      for (const select of document.querySelectorAll('.filters select')) select.value = filters[select.name];
      filterResults();
      return;
    }
    main.innerHTML = projects();
    filterResults();
    $('.filters').onchange = ({ target }) => {
      location.hash = filterURL({ ...filters, [target.name]: target.value });
    };
    $('#reset').onclick = () => {
      location.hash = route;
    };
  } else {
    if (!Object.hasOwn(cataloguePaths, previous)) catalog = '/projects';
    const employer = career.find((c) => c.experienceRoute === route);
    const card = personalCards.find((c) => c.projects.some((p) => p.route === route));
    if (Object.hasOwn(cases, route)) main.innerHTML = study(cases[route]);
    else if (card)
      main.innerHTML = personalDetail(
        card,
        card.projects.find((c) => c.route === route),
      );
    else if (employer) main.innerHTML = experience(employer);
    else {
      if (!Object.hasOwn(pages, route)) route = '/home';
      main.innerHTML = pages[route]();
    }
    if (route === '/personal/contact') bindContact();
  }
  const active = route.startsWith('/projects/')
    ? '/projects'
    : route.startsWith('/experience/')
      ? '/personal/resume'
      : route;
  for (const item of nav.children) {
    if (item.hash === `#${active}`) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  document.title = `${$('main h1').textContent} | Austin Horstman`;
  scrollBox().scrollTop = 0;
  progress();
  if (previous) main.focus({ preventScroll: true });
}
function progress() {
  const box = scrollBox();
  const range = box.scrollHeight - box.clientHeight;
  const amount = Object.hasOwn(cases, route) && range > 0 ? box.scrollTop / range : 0;
  $('#progress').style.transform = `scaleX(${amount})`;
}
window.addEventListener('resize', progress);
window.addEventListener('scroll', progress);
$('#site').addEventListener('scroll', progress);
window.addEventListener('hashchange', render);
document.addEventListener('click', (event) => {
  const jump = event.target.closest('[data-jump]');
  if (jump) {
    const dest = document.getElementById(jump.dataset.jump);
    dest.focus({ preventScroll: true });
    dest.scrollIntoView({ block: 'start' });
  }
  if (!event.target.closest('#menu')) setMenu(false);
  const a = event.target.closest('a[href^="#/"]');
  if (a && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    event.preventDefault();
    if (dialog.open) dialog.close();
    if (a.hash === location.hash) scrollBox().scrollTop = 0;
    else location.hash = a.hash;
  }
});
function overlay(title, html) {
  $('#dialogTitle').textContent = title;
  panel.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
$('#close').onclick = () => dialog.close();
function theme(name) {
  document.body.dataset.theme = name;
}
function toggle() {
  document.body.classList.toggle('light');
}
function themes() {
  overlay(
    'Appearance',
    `<button class="secondary" id="mode">${
      document.body.classList.contains('light') ? `${icons.Moon} Dark mode` : `${icons.Sun} Light mode`
    }</button>${AVAILABLE_THEMES.map(
      (t) =>
        `<button class="option" data-palette="${t.id}">${t.label}<span class="swatches">${t.swatches
          .map((c) => `<b style="background:${c}"></b>`)
          .join('')}</span></button>`,
    ).join('')}`,
  );
  $('#mode').onclick = () => {
    toggle();
    dialog.close();
  };
  for (const btn of panel.querySelectorAll('[data-palette]'))
    btn.onclick = () => {
      theme(btn.dataset.palette);
      dialog.close();
    };
}
$('#colors').onclick = themes;
function terminal() {
  overlay(
    'khaneliman@portfolio',
    `<pre id="log"></pre><div class="prompt"><b>~ ❯</b><input aria-label="Terminal command" placeholder="Try help or neofetch" spellcheck="false" autocomplete="off" autocapitalize="none"><button aria-label="Run command">${
      icons.ArrowRight
    }</button></div>`,
  );
  const input = $('.prompt input'),
    log = $('#log');
  function run() {
    const raw = input.value.trim();
    input.value = '';
    const r = runTerminalCommand(raw);
    if (r.toggleTheme) toggle();
    if (r.setPalette) theme(r.setPalette);
    if (r.clear) log.textContent = '';
    else log.textContent += [`$ ${raw}`, ...r.output, ''].join('\n');
    log.scrollTop = log.scrollHeight;
    if (r.close) dialog.close();
    if (r.navigate) location.hash = r.navigate;
    else if (!r.close) input.focus();
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run();
    }
  };
  $('.prompt button').onclick = run;
  input.focus();
}
$('#terminal').onclick = terminal;
const entries = [
  ...data.commands,
  { label: 'Appearance', action: themes, hint: 'Change theme or colorscheme' },
  { label: 'Terminal', action: terminal, hint: 'Run a command' },
  { label: 'sudo hire-me', route: '/personal/contact', hint: 'Contact' },
  { label: 'GitHub', external: social.github, hint: 'Open source' },
  { label: 'LinkedIn', external: social.linkedin, hint: 'Connect professionally' },
  ...AVAILABLE_THEMES.map((t) => ({
    label: `Theme: ${t.label}`,
    hint: 'Switch colorscheme',
    action: () => {
      theme(t.id);
      dialog.close();
    },
  })),
];
function score(term, entry) {
  const match = (text) => fuzzyMatch(term, text)?.score ?? -Infinity;
  return Math.max(match(entry.label) * 3, match(entry.keywords || ''), match(entry.hint) * 0.6);
}
function find() {
  overlay(
    'Jump to',
    '<input id="query" aria-label="Search" placeholder="Search pages, employers, projects…" autocomplete="off"><div id="matches"></div>',
  );
  const query = $('#query'),
    matches = $('#matches');
  let active = 0;
  function mark() {
    Array.from(matches.children).forEach((item, index) => item.classList.toggle('active', index === active));
    matches.children[active]?.scrollIntoView({ block: 'nearest' });
  }
  function search() {
    const term = query.value.trim();
    const ranked = entries
      .map((entry) => ({ entry, score: score(term, entry) }))
      .filter((x) => Number.isFinite(x.score))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
    active = 0;
    matches.replaceChildren();
    for (const { entry } of ranked) {
      const row = document.createElement(entry.action ? 'button' : 'a');
      row.className = 'option';
      row.textContent = entry.label;
      const hint = document.createElement('small');
      hint.textContent = entry.hint;
      row.append(hint);
      if (entry.action) row.onclick = entry.action;
      else if (entry.external) {
        row.href = entry.external;
        row.target = '_blank';
        row.rel = 'noopener noreferrer';
      } else row.href = `#${entry.route}`;
      matches.append(row);
    }
    if (!ranked.length) matches.textContent = 'No matches.';
    mark();
  }
  query.oninput = search;
  query.onkeydown = (e) => {
    const n = matches.children.length;
    if (!n) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      matches.children[active].click();
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
      mark();
    }
  };
  search();
  query.focus();
}
palette.onclick = find;
function showKeys() {
  overlay(
    'Keyboard shortcuts',
    `<p><kbd>Ctrl K</kbd> or <kbd>/</kbd> Search</p><p><kbd>g</kbd> then <kbd>h</kbd> Home · <kbd>p</kbd> Projects · <kbd>r</kbd> Résumé · <kbd>n</kbd> Now · <kbd>a</kbd> About · <kbd>c</kbd> Contact</p><p><kbd>j</kbd> <kbd>k</kbd> Scroll · <kbd>Esc</kbd> Close</p><label><input type="checkbox" ${
      shortcuts ? 'checked' : ''
    }> Enable single-key shortcuts</label>`,
  );
  $('#panel input').onchange = (e) => (shortcuts = e.target.checked);
}
$('#keys').onclick = showKeys;
let prefix = 0,
  sequence = [];
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (dialog.open && $('#query')) dialog.close();
    else find();
    return;
  }
  if (dialog.open || isEditableTarget(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.matches('.entry') && e.key.startsWith('Arrow')) {
    const cards = Array.from(e.target.parentElement.children);
    const next = cards[cards.indexOf(e.target) + (['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : -1)];
    if (next) {
      e.preventDefault();
      next.focus();
    }
    return;
  }
  if (!shortcuts) return;
  sequence = pushKey(sequence, e.key);
  if (matchesSequence(sequence)) {
    terminal();
    return;
  }
  if (Date.now() - prefix < SHORTCUT_PREFIX_TIMEOUT_MS) {
    prefix = 0;
    const path = resolveGPrefixRoute(e.key);
    if (path) {
      location.hash = path;
      return;
    }
    if (e.key === 'g') {
      scrollBox().scrollTop = 0;
      return;
    }
  }
  if (e.key === 'g') prefix = Date.now();
  if (e.key === '/' || e.key === ':') {
    e.preventDefault();
    find();
  }
  if (e.key === '?') showKeys();
  if (e.key === 'j' || e.key === 'k') scrollBox().scrollBy(0, e.key === 'j' ? 120 : -120);
  if (e.key === 'G') scrollBox().scrollTop = scrollBox().scrollHeight;
});
render();
