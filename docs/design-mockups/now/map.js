import { createCity } from './city.js';
import { createOrbit } from './orbit.js';

const $ = (s) => document.querySelector(s);
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const elevation = 0.67;
const top = Math.PI / 2;

function intersects(a, b, pad = 0) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
}

// Protect the selected repo first. Try both vertical and horizontal callouts so
// short screens have space above the rooftops, not just beside them.
function place(anchor, w, h, width, height, occupied, targets) {
  const side = anchor.x < width / 2 ? -1 : 1;
  const vertical = anchor.y < height / 2 ? -1 : 1;
  let best;
  let bestScore = Infinity;
  function tryBox(left, top) {
    const x = clamp(left, 5, width - w - 5);
    const y = clamp(top, 5, height - h - 5);
    const box = { x, y, w, h };
    if (occupied.some((other) => intersects(box, other, 6))) return;
    const edgeX = clamp(anchor.x, x + 5, x + w - 5);
    const edgeY = clamp(anchor.y, y + 3, y + h - 3);
    const span = Math.hypot(edgeX - anchor.x, edgeY - anchor.y);
    if (span < Math.max(21, anchor.r + 11)) return;
    const outside = Math.hypot((x + w / 2 - width / 2) / width, (y + h / 2 - height / 2) / height);
    let score = span * 0.72 - Math.min(0.53, outside) * 345;
    if (Math.abs(anchor.x - width / 2) > width * 0.08 && (x + w / 2 - anchor.x) * side < 0) score += 75;
    if (Math.abs(anchor.y - height / 2) > height * 0.08 && (y + h / 2 - anchor.y) * vertical < 0) score += 75;
    if (score >= bestScore) return;
    for (const t of targets) {
      if (intersects(box, t)) score += t.cost;
      if (score >= bestScore) return;
    }
    for (const k of [0.28, 0.55, 0.8]) {
      const sample = { x: anchor.x * (1 - k) + edgeX * k, y: anchor.y * (1 - k) + edgeY * k, w: 1, h: 1 };
      if (occupied.some((b) => intersects(b, sample, 3))) score += 150;
      if (targets.some((b) => b.cost >= 250 && intersects(b, sample) && !intersects(b, { ...anchor, w: 1, h: 1 })))
        score += 55;
    }
    if (score < bestScore) {
      bestScore = score;
      best = { ...box, edgeX, edgeY };
    }
  }
  for (const dx of [29, 65, 116, 179, 229, -30, -94]) {
    const left = anchor.x + dx * side - (dx * side < 0 ? w : 0);
    for (const dy of [0, 30, 64, 112, -37, -82, 158]) tryBox(left, anchor.y + dy * vertical - h / 2);
  }
  for (const dy of [22, 50, 88, 144, -22, -50, -88, -142]) {
    const top = anchor.y + dy * vertical - (dy * vertical < 0 ? h : 0);
    for (const shift of [0, 0.34, -0.34]) tryBox(anchor.x + w * (shift - 0.5), top);
  }
  return best;
}

export function mountMap(projects, icons, select) {
  const canvas = $('#scene canvas');
  const ctx = canvas.getContext('2d');
  const tip = $('#tip');
  const help = $('#map-help');
  const zoomIn = $('#in'),
    zoomOut = $('#out'),
    overhead = $('#overhead');
  const reset = $('#reset-view');
  const names = $('#names');
  names.innerHTML = icons.heroTag;
  names.onclick = () => {
    names.setAttribute('aria-pressed', names.getAttribute('aria-pressed') !== 'true');
    requestDraw();
  };
  zoomIn.innerHTML = icons.heroPlus;
  zoomOut.innerHTML = icons.heroMinus;
  reset.innerHTML = icons.heroArrowPath;
  const scenes = { orbit: createOrbit(projects, icons), city: createCity(projects) };
  const tags = projects.map((p) => {
    const button = document.createElement('button');
    button.className = 'tag';
    button.style.setProperty('--key', p.color);
    const label = document.createElement('span');
    label.textContent = p.name;
    const count = document.createElement('strong');
    count.textContent = p.count;
    button.append(label, count);
    button.title = p.slug + ' · ' + p.count + (p.count === 1 ? ' merge' : ' merges');
    button.onclick = () => select(p.lead);
    $('#labels').append(button);
    return button;
  });
  let view,
    row,
    hovered = null,
    drag,
    frame,
    flight;
  let width, height;
  let turn = 0,
    tilt = elevation,
    zoom = 1;
  let panX = 0,
    panY = 0;
  let previous = [];
  function hide(tag) {
    tag.style.removeProperty('transform');
    tag.style.removeProperty('visibility');
    tag.removeAttribute('aria-pressed');
  }
  function annotate(points) {
    if (names.getAttribute('aria-pressed') === 'false') {
      for (const tag of previous) hide(tag);
      previous = [];
      return;
    }
    const selected = row.project;
    const capacity = (width > 685 ? 9 : width > 535 ? 7 : width > 410 ? 6 : 5) + Math.round((zoom - 1) * 4);
    const choices = points
      .map((a, id) => ({ x: a.x * zoom + panX, y: a.y * zoom + panY, id, r: (a.r || 0) * zoom }))
      .filter((a) => a.id === selected.id || (a.x >= 0 && a.x <= width && a.y >= 0 && a.y <= height));
    const first = choices.find((a) => a.id === selected.id);
    const visibleAt = (a) => view === 'orbit' || scenes.city.pick(points[a.id].x, points[a.id].y) === projects[a.id];
    // Save one callout for consequential work that volume alone would bury.
    const discovery = choices.findLast((a) => a !== first && projects[a.id].lead.impact && visibleAt(a));
    const shortlist = [first];
    if (discovery) shortlist.push(discovery);
    for (const a of choices) {
      if (shortlist.length === capacity) break;
      if (a !== first && a !== discovery && visibleAt(a)) shortlist.push(a);
    }
    if (width < 500) shortlist.sort((a, b) => tags[b.id].offsetWidth - tags[a.id].offsetWidth);
    const protectedAreas = choices.map((a) => {
      const r = Math.max(8, a.r + 4);
      return { x: a.x - r, y: a.y - r, w: r * 2, h: r * 2, cost: a === first ? 1000 : a.id < 6 ? 350 : 29 };
    });
    if (view === 'city') {
      for (const a of choices.filter((a) => a.id < 5)) {
        const p = points[a.id],
          r = p.halfWidth * zoom;
        protectedAreas.push({ x: a.x - r, y: a.y - r * 0.5, w: r * 2, h: (p.baseY - p.y) * zoom + r, cost: 250 });
      }
    }
    if (view === 'orbit')
      protectedAreas.push({
        x: width * 0.5 * zoom + panX - 43,
        y: height * 0.48 * zoom + panY - 43,
        w: 86,
        h: 86,
        cost: 600,
      });
    const occupied = [];
    const visible = [];
    const sizes = shortlist.map((a) => ({ w: tags[a.id].offsetWidth, h: tags[a.id].offsetHeight }));
    ctx.save();
    ctx.translate(-panX / zoom, -panY / zoom);
    ctx.scale(1 / zoom, 1 / zoom);
    for (const [index, anchor] of shortlist.entries()) {
      const { w, h } = sizes[index];
      const box = place(anchor, w, h, width, height, occupied, protectedAreas);
      if (!box) continue;
      const { x, y, edgeX, edgeY } = box;
      const p = projects[anchor.id],
        tag = tags[p.id];
      const active = selected === p;
      tag.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
      tag.style.visibility = 'visible';
      tag.setAttribute('aria-pressed', active);
      const angle = Math.atan2(edgeY - anchor.y, edgeX - anchor.x);
      ctx.strokeStyle = p.color + (active ? 'f5' : 'bc');
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(anchor.x + Math.cos(angle) * anchor.r, anchor.y + Math.sin(angle) * anchor.r);
      ctx.lineTo(edgeX, edgeY);
      ctx.stroke();
      if (view === 'city') {
        ctx.beginPath();
        ctx.arc(anchor.x, anchor.y, active ? 3 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f5feff';
        ctx.fill();
      }
      visible.push(tag);
      occupied.push(box);
    }
    ctx.restore();
    for (const tag of previous) if (!visible.includes(tag)) hide(tag);
    previous = visible;
  }

  function draw() {
    frame = 0;
    if (!row || !width || !height) return;
    const density = Math.min(3, (devicePixelRatio || 1) * zoom);
    const w = Math.round(width * density),
      h = Math.round(height * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const selected = row.project;
    const points = scenes[view].draw(ctx, { width, height, turn, tilt, selected, hovered, row });
    const anchor = points[selected.id];
    panX = clamp(width / 2 - anchor.x * zoom, width * (1 - zoom), 0);
    panY = clamp(height / 2 - anchor.y * zoom, height * (1 - zoom), 0);
    canvas.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
    annotate(points);
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function clearHint() {
    tip.hidden = true;
    canvas.style.cursor = '';
    if (hovered) {
      hovered = null;
      requestDraw();
    }
  }
  function camera(t, e, z = zoom) {
    clearHint();
    turn = t;
    tilt = clamp(e, 0.23, top);
    zoom = clamp(z, 1, 2.5);
    zoomOut.disabled = zoom === 1;
    zoomIn.disabled = zoom === 2.5;
    const flat = tilt === top;
    if (overhead.getAttribute('aria-pressed') !== String(flat) || !overhead.textContent) {
      overhead.setAttribute('aria-pressed', flat);
      overhead.innerHTML = (flat ? icons.heroCube : icons.heroMap) + 'Top view';
      overhead.title = flat ? 'Return to angled view' : 'Look straight down';
    }
    requestDraw();
  }
  function resetCamera() {
    cancelAnimationFrame(flight);
    camera(0, elevation, 1);
  }
  reset.onclick = resetCamera;
  zoomIn.onclick = () => camera(turn, tilt, zoom + 0.5);
  zoomOut.onclick = () => camera(turn, tilt, zoom - 0.5);
  overhead.onclick = () => {
    cancelAnimationFrame(flight);
    const from = tilt,
      to = tilt === top ? elevation : top;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return camera(turn, to);
    const start = performance.now();
    function move(t) {
      const progress = clamp((t - start) / 420, 0, 1);
      camera(turn, progress === 1 ? to : from + ((to - from) * (1 - Math.cos(progress * Math.PI))) / 2);
      if (progress < 1) flight = requestAnimationFrame(move);
    }
    flight = requestAnimationFrame(move);
  };
  function switchView(next) {
    view = next;
    $('.site').dataset.design = view;
    for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === view);
    canvas.setAttribute('aria-label', view === 'orbit' ? 'Repository planets and merge stars' : 'Repository buildings');
    canvas.setAttribute(
      'aria-description',
      'Arrow keys rotate, plus and minus zoom, Home resets. Use Find a repo for the full list.'
    );
    help.textContent =
      view === 'orbit'
        ? 'Drag to rotate. Planets are repos. Stars are merges.'
        : 'Drag to rotate. Taller buildings have more merges.';
    resetCamera();
  }
  for (const b of document.querySelectorAll('[data-view]'))
    b.onclick = () => {
      if (b.dataset.view === view) return;
      switchView(b.dataset.view);
      if (location.protocol === 'file:') history.replaceState(null, '', '#' + view);
    };
  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    return scenes[view].pick((event.clientX - rect.x) / zoom, (event.clientY - rect.y) / zoom);
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    cancelAnimationFrame(flight);
    clearHint();
    drag = { x: e.clientX, y: e.clientY, turn, tilt };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      if (drag.moved) camera(drag.turn + dx * 0.009, drag.tilt + dy * 0.005);
      return;
    }
    const target = hit(e);
    if (!target) return clearHint();
    const repo = target.project || target;
    if (repo !== hovered) {
      hovered = repo;
      requestDraw();
    }
    canvas.style.cursor = 'pointer';
    tip.textContent = target.project
      ? `${repo.name} #${target.number} · ${target.title}`
      : `${repo.slug} · ${repo.count} ${repo.count === 1 ? 'merge' : 'merges'}`;
    tip.hidden = false;
    const rect = $('#scene').getBoundingClientRect();
    const x = e.clientX - rect.x,
      y = e.clientY - rect.y;
    tip.style.left = clamp(x + 14, 6, width - tip.offsetWidth - 6) + 'px';
    tip.style.top = (y < tip.offsetHeight + 18 ? y + 14 : y - tip.offsetHeight - 14) + 'px';
  };
  canvas.onpointerup = (e) => {
    if (!e.isPrimary) return;
    if (drag && !drag.moved) {
      const target = hit(e);
      if (target) select(target.lead || target);
    }
    drag = null;
    clearHint();
  };
  canvas.onpointercancel = () => {
    drag = null;
    clearHint();
  };
  canvas.onpointerleave = clearHint;
  canvas.onkeydown = (e) => {
    const angles = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] };
    if (angles[e.key]) {
      cancelAnimationFrame(flight);
      const [x, y] = angles[e.key];
      camera(turn + x, tilt + y);
    } else if (e.key === 'Home') resetCamera();
    else if (e.key === '+' || e.key === '=') zoomIn.click();
    else if (e.key === '-') zoomOut.click();
    else return;
    e.preventDefault();
  };
  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    clearHint();
    requestDraw();
  });
  observer.observe(canvas);
  document.fonts.ready.then(requestDraw);
  switchView(location.hash === '#city' ? 'city' : 'orbit');
  return {
    display(value) {
      row = value;
      clearHint();
      requestDraw();
    },
  };
}
