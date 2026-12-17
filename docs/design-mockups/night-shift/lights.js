for (const row of all('.hearts:empty')) row.innerHTML = icon('heart').repeat(3);

const sky = $('.launch');
function burst(x, y) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = sky.clientWidth;
  const colors = ['#65ffdf', '#fc71bb', '#ffda71', '#b8aaff'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < 32; i++) {
    const dot = document.createElement('span');
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    dot.style.color = color;
    sky.append(dot);
    const angle = (i * Math.PI) / 16;
    const radius = size * (i % 2 ? 0.045 : 0.08);
    const dx = Math.round(radius * Math.cos(angle));
    const dy = Math.round(radius * Math.sin(angle));
    if (still) {
      dot.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      setTimeout(() => dot.remove(), 1000);
      continue;
    }
    dot.animate(
      [
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 1, offset: 0.6 },
        { transform: 'translate(' + dx + 'px,' + (dy + radius * 0.42) + 'px)', opacity: 0 },
      ],
      { duration: 850, easing: 'ease-out' },
    ).onfinish = () => dot.remove();
  }
}
function showFireworks() {
  burst(sky.clientWidth * 0.18, sky.clientHeight * 0.28);
  burst(sky.clientWidth * 0.82, sky.clientHeight * 0.38);
}
sky.onclick = (event) => {
  if (!event.detail) return showFireworks();
  const rect = sky.getBoundingClientRect();
  burst(event.clientX - rect.left, event.clientY - rect.top);
};
$('#fireworks').onclick = showFireworks;

const profile = $('#profile code');
profile.append('{');
for (const key of all('#shell .fetch dt')) {
  const line = document.createElement('span');
  const value = document.createElement('i');
  value.textContent = JSON.stringify(key.nextElementSibling.textContent);
  line.append(key.textContent.toLowerCase() + ' = ', value, ';');
  profile.append(line);
}
profile.append('}');

const buffers = all('.buffers button');
for (const tab of buffers) {
  tab.onclick = () => {
    for (const button of buffers) {
      button.ariaPressed = button === tab;
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== tab;
    }
  };
}

const levels = all('.levels button');
function highlightLevel(id) {
  for (const target of all('#hideout [data-open]')) target.classList.toggle('selected', target.dataset.open === id);
}
for (const level of levels) {
  const spot = document.createElement('button');
  spot.className = 'hot';
  spot.dataset.open = level.dataset.open;
  spot.setAttribute('aria-label', level.textContent.trim());
  $('.diorama').append(spot);
  for (const target of [spot, level]) {
    target.onpointerenter = target.onfocus = () => highlightLevel(target.dataset.open);
  }
}
highlightLevel('work');
$('.levels').onkeydown = (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  levels[(levels.indexOf(event.target) + step + levels.length) % levels.length].focus();
};
