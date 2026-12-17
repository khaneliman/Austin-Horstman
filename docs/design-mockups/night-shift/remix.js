const landscapes = {
  cabin: 'An aurora over a lakeside coding cabin. A solid gray American Bully sits by the desk.',
  neon: 'My gray American Bully beside a Nix workstation overlooking a neon city in the rain.',
  trail: 'My gray American Bully and I beside a campfire with a laptop at sunset.',
};
const picture = $('.landscape img');
const cabin = picture.getAttribute('src');
const star = $('.landscape .star');
const hunt = $('.hunt');
const collected = new Set();
const variants = Object.keys(landscapes);
const sceneNames = variants.map((id) => $('[data-design=' + id + ']').textContent.trim());
const designs = all('[data-design]');
const collections = all('[data-collection]');

for (const link of $('#work').content.querySelectorAll('.projects a')) {
  const file = document.createElement('a');
  file.href = link.href;
  file.textContent = link.querySelector('strong').textContent;
  file.insertAdjacentHTML('beforeend', icon('arrow'));
  for (const list of all('.file-list')) list.append(file.cloneNode(true));
}
$('.config .shell-line').after($('.fetch').cloneNode(true));

function selectFile(name) {
  $('.readout').dataset.file = name;
  for (const tab of all('.file-tabs button')) tab.ariaPressed = tab.dataset.file === name;
}
for (const tab of all('.file-tabs button')) tab.onclick = () => selectFile(tab.dataset.file);
selectFile('intro');

function switchTheme(theme) {
  const gallery = $('[data-design=' + theme + ']').parentElement;
  const selected = document.getElementById(gallery.dataset.section ?? theme);
  document.body.dataset.theme = theme;
  for (const section of all('main>section')) section.hidden = section !== selected;
  for (const nav of all('.designs')) nav.hidden = nav !== gallery;
  for (const button of designs) button.ariaPressed = button.dataset.design === theme;
  for (const link of collections)
    link.hidden = !!gallery.querySelector('[data-design=' + link.dataset.collection + ']');
  $('.feedback').textContent = '';
  $('#reply').textContent = '';
  const host = selected.querySelector('.command-line') ?? $('#shell .terminal');
  host.append(commandForm, $('#reply'));
  const hasDog = selected.querySelector('[data-open=dog]');
  $('#cmd').placeholder = hasDog ? 'Try help or pet' : 'Try help or projects';
  if (hasDog) commands.set('pet', 'dog');
  else commands.delete('pet');
  if (selected.id === 'mix') {
    picture.src = picture.dataset[theme] ?? cabin;
    picture.alt = landscapes[theme];
    star.hidden = collected.has(theme);
  }
}
for (const button of designs) button.onclick = () => switchTheme(button.dataset.design);
for (const link of collections) {
  link.onclick = () => {
    switchTheme(link.dataset.collection);
    $('.designs:not([hidden]) [aria-pressed=true]').focus();
    window.scrollTo(0, 0);
  };
}
const initial = location.hash.slice(1);
switchTheme(designs.some((button) => button.dataset.design === initial) ? initial : 'skyline');

function toggleSnow() {
  const active = $('.landscape').classList.toggle('snowing');
  hunt.querySelector('span').textContent = active ? 'Stop snow' : 'Snow';
  hunt.title = active ? 'Turn off snowfall' : 'Turn on snowfall';
}
star.onclick = () => {
  const keyboard = star.matches(':focus-visible');
  collected.add(document.body.dataset.theme);
  star.hidden = true;
  if (collected.size === variants.length) {
    toggleSnow();
    flash('Snowfall unlocked!');
  } else {
    hunt.querySelector('span').textContent = collected.size + ' / ' + variants.length;
    flash('Star collected! Find the next one in another scene.');
  }
  if (keyboard) hunt.focus();
};
hunt.onclick = () => {
  if (collected.size === variants.length) return toggleSnow();
  openPage('snow');
  const remaining = sceneNames.filter((_, i) => !collected.has(variants[i]));
  $('#content .remaining').textContent = 'Stars left: ' + remaining.join(', ');
};
