// Downtown has a whole block per landmark. The surrounding blocks have four lots each.
function district(repos) {
  const blocks = [];
  const sites = [];
  function block(i, j) {
    const site = { x: i * 2.4, y: j * 2.4 };
    blocks.push(site);
    return site;
  }
  for (const [i, j] of [
    [-1, -1],
    [-2, 0],
    [1, -1],
    [-2, 1],
    [2, -2],
  ]) {
    sites.push(block(i, j));
  }
  // Add four-lot blocks around the center as the archive grows. The longer axis
  // follows the avenue visible in the opening view, not the width of the screen.
  const count = Math.max(0, Math.ceil((repos.length - sites.length) / 4));
  const side = Math.ceil(Math.sqrt(count));
  const candidates = [];
  for (let i = -side; i <= side; i++) {
    for (let j = -side; j <= side; j++) {
      if (sites.some((b) => b.x === i * 2.4 && b.y === j * 2.4)) continue;
      candidates.push({ i, j, distance: (4 * i - 3 * j) ** 2 + 4.25 * (3 * i + 4 * j - 2) ** 2 });
    }
  }
  const lots = candidates
    .sort((a, b) => a.distance - b.distance)
    .slice(0, count)
    .reverse()
    .map(({ i, j }) => block(i, j));
  for (const dx of [0.5, -0.5]) {
    for (const dy of [0.5, -0.5]) {
      for (const { x, y } of lots) sites.push({ x: x + dx, y: y + dy });
    }
  }
  const towers = repos.map((repo, rank) => {
    const landmark = rank < 5;
    const size = landmark ? 1.52 - rank * 0.085 : 0.66 + ((rank * 7) % 5) * 0.04;
    const rise = 0.26 + 10 * (repo.count / repos[0].count) ** 0.4;
    const site = sites[rank];
    return { ...site, repo, size, rise, landmark, rank };
  });
  return { blocks, towers };
}

export function createCity(repos) {
  const { blocks, towers } = district(repos);
  const faces = [];

  function draw(ctx, { width, height, turn, tilt, selected, hovered }) {
    const angle = turn + Math.atan2(3, 4);
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const pitch = Math.sin(tilt),
      lift = Math.cos(tilt);
    const depth = ({ x, y }) => s * x + c * y;
    const byDepth = (a, b) => depth(a) - depth(b);
    const halfBlock = 1.2 * (Math.abs(c) + Math.abs(s));
    const xs = blocks.map(({ x, y }) => c * x - s * y);
    const left = Math.min(...xs) - halfBlock,
      right = Math.max(...xs) + halfBlock;
    const top = Math.min(
      (Math.min(...blocks.map(depth)) - halfBlock) * pitch,
      ...towers.map((t) => depth(t) * pitch - t.rise * lift - t.size * pitch * 0.71)
    );
    const bottom = (Math.max(...blocks.map(depth)) + halfBlock) * pitch + 0.32 * lift;
    const scale = Math.min((width * 0.95) / (right - left), (height * 0.92) / (bottom - top));
    const ox = (width - (left + right) * scale) / 2;
    const oy = (height - (top + bottom) * scale) / 2;
    function point(x, y, z) {
      return { x: ox + scale * (c * x - s * y), y: oy + scale * ((s * x + c * y) * pitch - z * lift) };
    }
    function square(x, y, z, size) {
      const r = size / 2;
      return [point(x - r, y - r, z), point(x + r, y - r, z), point(x + r, y + r, z), point(x - r, y + r, z)];
    }
    function polygon(points, fill, stroke, lineWidth = 1) {
      ctx.beginPath();
      for (const p of points) ctx.lineTo(p.x, p.y);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    }
    function glow(p, radius, color) {
      const light = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      light.addColorStop(0, color);
      light.addColorStop(1, color.slice(0, 7) + '00');
      ctx.fillStyle = light;
      ctx.fillRect(p.x - radius, p.y - radius, 2 * radius, 2 * radius);
    }
    function box(x, y, base, z, size, wall, roof, rim, repo) {
      const upper = square(x, y, z, size);
      const h = (z - base) * lift * scale;
      for (let i = 0; i < 4 && h > 0.01; i++) {
        const a = upper[i],
          b = upper[(i + 1) % 4];
        if (b.x >= a.x) continue;
        const face = [b, a, { x: a.x, y: a.y + h }, { x: b.x, y: b.y + h }];
        if (repo) faces.push({ repo, face });
        ctx.save();
        // Each front-facing wall has its own flat pixel grid, sheared into projection.
        const w = size * scale;
        ctx.transform((a.x - b.x) / w, (a.y - b.y) / w, 0, 1, b.x, b.y);
        wall(w, h, i);
        ctx.restore();
      }
      polygon(upper, roof, rim, Math.max(0.6, scale * 0.03));
      if (repo) faces.push({ repo, face: upper });
    }
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }

    ctx.save();
    faces.length = 0;
    const anchors = [];
    for (const { x, y } of blocks.sort(byDepth)) {
      box(
        x,
        y,
        -0.3,
        0,
        2.39,
        (w, h, side) => {
          rect(0, 0, w, h, side % 2 ? '#101737' : '#1b2955');
          rect(0, h * 0.63, w, h * 0.12, '#488ede');
          for (let i = 1; i < 12; i += 2) rect((w * i) / 12, h * 0.18, w / 18, h * 0.19, '#76d8ff');
        },
        '#0c1436',
        '#365294'
      );
      polygon(square(x, y, 0, 2.06), '#253364', '#657ebe');
      polygon(square(x, y, 0, 1.93), '#141f45');
      for (const dx of [-1, 1]) {
        const lamp = point(x + dx, y + 1, 0);
        rect(lamp.x - 1, lamp.y - 1, 2, 2, '#fff2bd');
      }
    }
    for (const { x, y, size, rise, repo, rank, landmark } of towers.sort(byDepth)) {
      const { color, id } = repo;
      const active = hovered?.id === id || selected?.id === id;
      const anchor = point(x, y, rise);
      anchors[id] = { ...anchor, baseY: point(x, y, 0).y, halfWidth: size * scale * 0.58 };
      if (active || landmark) glow(anchor, scale * (landmark ? 2.5 : 1.1), color + (active ? '59' : '2c'));
      const wall = (w, h, side) => {
        rect(0, 0, w, h, side % 2 ? '#090e29' : '#19264b');
        rect(0, 0, w, h, color + (active ? '42' : '12'));
        const cols = Math.max(2, Math.round((w / scale) * 6));
        const floors = Math.max(1, Math.floor(h / (scale * 0.16 * lift)));
        const dx = w / cols,
          dy = h / floors;
        let seed = (rank + 1) * 137 + side;
        for (let j = 0; j < floors; j++) {
          for (let i = 0; i < cols; i++) {
            seed = (seed * 16807) % 2147483647;
            const light = seed / 2147483647;
            if (light < 0.32) continue;
            const tint = light > 0.94 ? '#fff1b6' : light > 0.7 || active ? color : color + '70';
            rect((i + 0.24) * dx, (j + 0.3) * dy, dx * 0.53, dy * 0.52, tint);
          }
        }
        rect(0, 0, w, Math.min(h, scale * 0.055), color);
        if (landmark || active) {
          rect(0, 0, scale * 0.04, h, active ? '#edffff' : color);
          if (rank === 1 || rank === 3) {
            for (const lane of [0.17, 0.8]) rect(w * lane, 0, w * 0.034, h, color);
          }
          for (let j = 6; j < floors; j += 7) rect(0, dy * j, w, dy * 0.31, color);
        }
      };
      const mast = rank === 0 || rank === 1 || rank === 4;
      const roof = mast ? rise - 0.82 : rise;
      const levels = landmark ? [4, 2, 3, 1, 2][rank] : rank % 3 ? 2 : 1;
      const step = landmark ? 0.53 : 0.18;
      let base = 0;
      for (let n = 0; n < levels; n++) {
        const z = roof - (levels - n - 1) * step;
        const span = size * (1 - n * (landmark ? 0.21 : 0.52));
        box(x, y, base, z, span, wall, '#22325a', active ? '#ffffff' : color, repo);
        polygon(square(x, y, z, span * 0.79), color + (active ? 'bb' : '45'));
        if (n === levels - 1 && span > 0.55) {
          for (let k = -1; k <= 1; k++) {
            const u = x + k * span * 0.19;
            polygon(square(u, y, z, span * 0.15), '#0f1c40', color + '9a', 0.65);
          }
        }
        base = z;
      }
      if (mast) {
        const reach = rank === 1 ? 0.32 * scale * Math.abs(c) : 0;
        const r = reach + 3;
        const bottom = anchor.y + scale * lift * 0.82;
        faces.push({
          repo,
          face: [
            { x: anchor.x - r, y: anchor.y - 3 },
            { x: anchor.x + r, y: anchor.y - 3 },
            { x: anchor.x + r, y: bottom },
            { x: anchor.x - r, y: bottom },
          ],
        });
        for (const dx of rank === 1 ? [-0.32, 0.32] : [0]) {
          const p = point(x + dx, y, rise);
          rect(p.x - 0.7, p.y, 1.4, scale * lift * 0.82, color);
          glow(p, scale * 0.4, color + '99');
          rect(p.x - 1.5, p.y - 1.5, 3, 3, '#fff3dc');
        }
      }
    }
    if (selected) {
      const p = anchors[selected.id];
      glow(p, 17, selected.color + 'c0');
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = selected.color;
      ctx.stroke();
    }
    ctx.restore();
    return anchors;
  }

  function pick(x, y) {
    for (let i = faces.length - 1; i >= 0; i--) {
      const { face, repo } = faces[i];
      if (
        face.every((a, j) => {
          const b = face[(j + 1) % 4];
          return (b.x - a.x) * (y - a.y) >= (b.y - a.y) * (x - a.x);
        })
      )
        return repo;
    }
    return null;
  }
  return { draw, pick };
}
