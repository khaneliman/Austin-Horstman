const tau = Math.PI * 2;

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function starSprite(color, bright) {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 48;
  const ctx = surface.getContext('2d');
  const radius = bright ? 5 : 20;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(24, 24, radius, 0, tau);
  ctx.fill();
  if (bright) glow(ctx, 24, 24, 22, color + '60');
  return { surface, ratio: 24 / radius };
}

function nucleus(ctx, hue, mark) {
  glow(ctx, 0, 0, 100, '#6281ff65');
  glow(ctx, 0, 0, 62, hue + '90');
  const planet = ctx.createRadialGradient(-14, -16, 0, 0, 0, 40);
  for (const [t, color] of [
    [0, '#8ce7ff'],
    [0.39, '#3475c6'],
    [0.76, '#1e195e'],
    [0.94, '#414099'],
    [1, '#b8ecff'],
  ]) {
    planet.addColorStop(t, color);
  }
  ctx.fillStyle = planet;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, tau);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.rotate(-0.32);
  ctx.lineWidth = 0.65;
  ctx.strokeStyle = '#b1dfff6e';
  for (let y = -36; y < 40; y += 7) {
    ctx.beginPath();
    ctx.ellipse(0, y, Math.sqrt(1600 - y * y), 5, 0, 0, Math.PI);
    ctx.stroke();
  }
  for (let x = 8; x < 41; x += 8) {
    ctx.beginPath();
    ctx.ellipse(0, 0, x, 40, 0, 0, tau);
    ctx.stroke();
  }
  ctx.restore();
  glow(ctx, -23, -31, 24, '#9bf4ffdd');
  ctx.save();
  ctx.translate(-24, -24);
  ctx.scale(2, 2);
  ctx.fillStyle = '#fbfdff';
  ctx.fill(mark);
  ctx.restore();
}

// A planet marks a repository. Its merges form a trail in that planet's orbital plane.
function orbits(repos) {
  const tracks = [];
  const slots = [];
  const stars = [];
  let seed = 7122;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const track = (radius, capacity, start) => {
    const members = repos.slice(slots.length, slots.length + capacity);
    if (!members.length) return;
    tracks.push({ radius, members });
    members.forEach((repo, i) => {
      const angle = start + (i * tau) / members.length;
      const size = 2.55 + 4.95 * Math.log10(1 + repo.count);
      slots.push({ repo, radius, angle, size });
      const segment = tau / members.length;
      repo.rows.forEach((row, j) => {
        stars.push({
          row,
          angle: angle + (segment * (j + 0.5)) / repo.count,
          radius: radius + (random() + random() - 1) * (members.length === 1 ? 24 : 12),
          elevation: (random() + random() - 1) * 14,
          size: 0.64 + random() ** 3 * 1.55,
        });
      });
    });
  };
  track(216, 1, 4.13);
  track(169, 1, 5.95);
  track(127, 1, 2.94);
  track(90, 3, 4.24);
  for (let i = 0; slots.length < repos.length; i++) track(250 + i * 29, 18 + 7 * i, 0.9 + i * 1.31);
  return { tracks, slots, stars };
}

function planet(ctx, p, active) {
  const { x, y, size: r, repo } = p;
  const { color, id } = repo;
  ctx.save();
  ctx.translate(x, y);
  if (!active && r < 7) ctx.globalAlpha = 0.76;
  if (active || r > 7) glow(ctx, 0, 0, r * (active ? 4.6 : 3.1), color + (active ? 'bf' : '77'));
  ctx.rotate(-0.38);
  const rings = id === 0 || id === 3 || id === 7;
  function band(offset) {
    for (const [factor, alpha] of [
      [1.8, '6c'],
      [1.63, 'e9'],
      [1.45, '66'],
    ]) {
      ctx.lineWidth = factor === 1.63 ? r * 0.13 : 0.65;
      ctx.strokeStyle = color + alpha;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * factor, r * 0.38, 0, offset, offset + Math.PI);
      ctx.stroke();
    }
  }
  if (rings) band(Math.PI);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, tau);
  const shade = ctx.createRadialGradient(-r * 0.36, -r * 0.52, 0, -r * 0.23, -r * 0.34, r * 1.32);
  shade.addColorStop(0, '#f3fdff');
  shade.addColorStop(0.26, color);
  shade.addColorStop(0.65, color);
  shade.addColorStop(0.94, '#1a1b42');
  shade.addColorStop(1, color);
  ctx.fillStyle = shade;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  if (r >= 9) {
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.ellipse(-r * 0.25, -r + i * r * 0.21, 1.2 * r, r * 0.24, 0, 0, Math.PI);
      ctx.lineWidth = (i % 3 ? 0.045 : 0.13) * r;
      ctx.strokeStyle = i % 3 ? '#ecfaff7d' : '#170d482e';
      ctx.stroke();
    }
    ctx.restore();
  }
  if (rings) band(0);
  if (active) {
    ctx.strokeStyle = '#fbfeff';
    ctx.lineWidth = 1.15;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, (i * tau) / 4 + 0.28, (i * tau) / 4 + 1.33);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function createOrbit(repos, icons) {
  const { tracks, slots, stars } = orbits(repos);
  const sprites = new Map();
  for (const { color } of repos)
    if (!sprites.has(color)) sprites.set(color, [starSprite(color, false), starSprite(color, true)]);
  const mark = new Path2D(icons.simpleNixos.match(/<path d="([^"]+)/)[1]);
  let planets = [],
    dots = [],
    scale,
    midX,
    midY,
    activePlanet;
  function draw(ctx, { width, height, turn, tilt, selected, hovered, row }) {
    activePlanet = selected;
    const sin = Math.sin(tilt),
      cos = Math.cos(tilt);
    const roll = -0.27;
    const radius = tracks.at(-1).radius;
    const project = ({ radius, angle, elevation = 0 }) => {
      const x = Math.cos(angle + turn) * radius;
      const z = Math.sin(angle + turn) * radius;
      const y = z * sin + elevation * cos;
      const depth = z * cos - elevation * sin;
      const p = 1 + depth / (radius * 6);
      return {
        x: (x * Math.cos(roll) - y * Math.sin(roll)) * p,
        y: (x * Math.sin(roll) + y * Math.cos(roll)) * p,
        z: depth,
      };
    };
    // Perspective moves the projected center as the camera tilts. Fit the outer
    // orbit itself so the last row of small planets never rotates offscreen.
    const rim = Array.from({ length: 64 }, (_, i) => project({ radius, angle: (i * tau) / 64 - turn }));
    const ys = rim.map((p) => p.y);
    const low = Math.min(...ys),
      high = Math.max(...ys);
    scale = Math.min(width / (radius * 2.28), (height * 0.91) / (high - low));
    midX = width * 0.5;
    midY = (height - (low + high) * scale) / 2;
    ctx.save();
    ctx.translate(midX, midY);
    ctx.scale(scale, scale);
    planets = slots.map((p) => ({ ...p, ...project(p) })).sort((a, b) => a.z - b.z);
    dots = stars.map((s) => ({ ...project(s), star: s }));
    for (const front of [false, true]) {
      if (front) nucleus(ctx, selected.color, mark);
      for (const { radius, members } of tracks) {
        const solo = members.length === 1;
        const active = members.includes(selected);
        const color = solo ? members[0].color : active ? selected.color : '#9cb7ff';
        const offset = (front ? 0 : Math.PI) - turn;
        ctx.lineWidth = active ? 1.2 : 0.8;
        for (const dr of solo ? [-14, 0, 14] : [0]) {
          ctx.strokeStyle = color + (dr ? '21' : active ? 'ac' : solo ? '74' : '48');
          ctx.beginPath();
          for (let j = 0; j <= 96; j++) {
            const { x, y } = project({ radius: radius + dr, angle: offset + (j * Math.PI) / 96 });
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const { x, y, z, star } of dots) {
        if (z >= 0 !== front) continue;
        const active = star.row.project === selected;
        const size = star.size * (1 + z / 850) * (active ? 1.35 : 1);
        ctx.globalAlpha = (front ? 1 : 0.86) * (active ? 1 : 0.82);
        const { surface, ratio } = sprites.get(star.row.project.color)[size > 1.45 ? 1 : 0];
        const r = size * ratio;
        ctx.drawImage(surface, x - r, y - r, r * 2, r * 2);
        if (star.row === row) {
          glow(ctx, x, y, 16, selected.color + 'c8');
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, tau);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      for (const p of planets) if (p.z >= 0 === front && p.repo !== selected) planet(ctx, p, p.repo === hovered);
    }
    const anchors = [];
    for (const p of planets) {
      if (p.repo === selected) planet(ctx, p, true);
      anchors[p.repo.id] = { x: midX + p.x * scale, y: midY + p.y * scale, r: p.size * scale };
    }
    ctx.restore();
    return anchors;
  }
  function pick(px, py) {
    const x = (px - midX) / scale,
      y = (py - midY) / scale;
    let match,
      distance = Infinity;
    for (const p of planets) {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (p.z < 0 && x * x + y * y < 40 ** 2 && p.repo !== activePlanet) continue;
      if (d < Math.max((p.size + 2) ** 2, (9 / scale) ** 2) && d < distance) {
        match = p.repo;
        distance = d;
      }
    }
    if (match) return match;
    distance = (6 / scale) ** 2;
    for (const p of dots) {
      if (p.z < 0 && x * x + y * y < 40 ** 2) continue;
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < distance) {
        match = p.star.row;
        distance = d;
      }
    }
    return match;
  }
  return { draw, pick };
}
