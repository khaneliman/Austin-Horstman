const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const spots = [
  ['setup', 'Nix setup', 'nix'],
  ['family', 'Family game', 'gamepad'],
  ['training', 'Rest timer', 'weights'],
  ['dog', 'Pet my dog', 'paw'],
];
const titles = {
  about: 'About me',
  contact: 'Contact',
  work: 'Selected projects',
  hint: 'Star hunt',
  setup: 'My Nix setup',
  family: 'Family tic-tac-toe',
  training: 'Workout rest timer',
};
const explored = new Set();
for (const [id, label, symbol] of spots) {
  const button = document.createElement('button');
  button.dataset.open = id;
  button.innerHTML = icon(symbol) + '<span>' + label + '</span>';
  $('.quests').append(button);
  const marker = button.cloneNode(true);
  marker.className = 'marker';
  marker.append(document.createElement('i'));
  $('.loft').append(marker);
}
function switchTheme(theme) {
  document.body.dataset.theme = theme;
  for (const section of all('main>section')) section.hidden = section.id !== theme;
  for (const button of all('[data-design]')) button.ariaPressed = button.dataset.design === theme;
  $('.feedback').textContent = '';
}
for (const button of all('[data-design]')) button.onclick = () => switchTheme(button.dataset.design);
if (all('[data-design]').some((button) => button.dataset.design === location.hash.slice(1)))
  switchTheme(location.hash.slice(1));

let feedbackTimer;
function flash(message) {
  const note = $('.feedback');
  clearTimeout(feedbackTimer);
  note.textContent = message;
  feedbackTimer = setTimeout(() => (note.textContent = ''), 2700);
}
let pets = 0;
function pet() {
  pets++;
  const target = $('main>section:not([hidden]) [data-open=dog]');
  const heart = document.createElement('span');
  heart.className = 'affection';
  heart.innerHTML = icon('heart');
  target.append(heart);
  setTimeout(() => heart.remove(), 1200);
  flash(pets === 1 ? 'One happy American Bully!' : pets + ' head scratches and counting');
}
const dialog = $('dialog');
let cleanup;
function openPage(page) {
  if (document.body.dataset.theme === 'base' && spots.some(([id]) => id === page)) {
    explored.add(page);
    const marker = $('.marker[data-open=' + page + ']');
    marker.classList.add('found');
    marker.setAttribute('aria-label', marker.textContent + ', visited');
    $('#visited').textContent =
      explored.size === spots.length
        ? 'All four spots found!'
        : explored.size + ' of ' + spots.length + ' spots explored';
  }
  if (page === 'dog') {
    pet();
    return;
  }
  $('#title').textContent = titles[page];
  const content = $('#content');
  content.replaceChildren();
  if (page === 'training') cleanup = mountRest(content);
  else if (page === 'family') mountCoop(content);
  else content.append(document.getElementById(page).content.cloneNode(true));
  dialog.showModal();
}
document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-open]');
  if (action) openPage(action.dataset.open);
});
dialog.onclose = () => {
  cleanup?.();
  cleanup = null;
};
$('.close').onclick = () => dialog.close();
dialog.onclick = (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    dialog.close();
};

const progress = $('#progress');
const stars = all('.star');
let count = 0;
function changeSky() {
  const night = $('.scene').classList.toggle('night');
  progress.querySelector('span').textContent = night ? 'Show sunset' : 'Show aurora';
  progress.title = night ? 'Switch to sunset' : 'Switch to northern lights';
}
for (const star of stars) {
  star.innerHTML = icon('gem');
  star.onclick = () => {
    const keyboard = star.matches(':focus-visible');
    star.hidden = true;
    count++;
    if (count === stars.length) {
      changeSky();
      flash('Northern lights unlocked!');
    } else progress.querySelector('span').textContent = count + ' / ' + stars.length + ' stars';
    if (keyboard) ($('.star:not([hidden])') ?? progress).focus();
  };
}
progress.onclick = () => (count === stars.length ? changeSky() : openPage('hint'));

const commands = new Map(all('.shortcuts button').map((button) => [button.textContent.trim(), button.dataset.open]));
commands.set('ls', 'work');
commands.set('whoami', 'about');
commands.set('contact', 'contact');
commands.set('neofetch', 'setup');
$('#shell form').onsubmit = (event) => {
  event.preventDefault();
  const input = $('#cmd');
  const command = input.value.trim().toLowerCase();
  const result = $('#reply');
  result.textContent = '';
  if (commands.has(command)) openPage(commands.get(command));
  else if (command === 'help' || command === '?') result.textContent = [...commands.keys(), 'clear'].join('  ');
  else if (command && command !== 'clear') result.textContent = 'Unknown command. Try help.';
  input.value = '';
};
