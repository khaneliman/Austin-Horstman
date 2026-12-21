import type { OrbitMerge, OrbitRepository } from '../data/orbit-data';

export interface OrbitAnchor {
  x: number;
  y: number;
  r: number;
  repo: OrbitRepository;
}

interface Camera {
  width: number;
  height: number;
  turn: number;
  tilt: number;
  selected: OrbitRepository;
}

interface OrbitView extends Camera {
  hovered: OrbitRepository | null;
  row: OrbitMerge;
}

interface Slot {
  repo: OrbitRepository;
  radius: number;
  angle: number;
  size: number;
}

interface Star extends Slot {
  row: OrbitMerge;
  elevation: number;
}

const tau = Math.PI * 2;

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function starSprite(color: string, bright: boolean) {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 48;
  const ctx = surface.getContext('2d');
  if (!ctx) throw new Error('Cannot create an orbit star canvas');
  const radius = bright ? 5 : 20;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(24, 24, radius, 0, tau);
  ctx.fill();
  if (bright) glow(ctx, 24, 24, 22, color + '60');
  return { surface, ratio: 24 / radius };
}

function nucleus(ctx: CanvasRenderingContext2D, hue: string, mark: Path2D) {
  glow(ctx, 0, 0, 100, '#6281ff65');
  glow(ctx, 0, 0, 62, hue + '90');
  const planet = ctx.createRadialGradient(-14, -16, 0, 0, 0, 40);
  for (const [t, color] of [
    [0, '#8ce7ff'],
    [0.39, '#3475c6'],
    [0.76, '#1e195e'],
    [0.94, '#414099'],
    [1, '#b8ecff'],
  ] as const) {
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
export function createOrbitProjection(repos: readonly OrbitRepository[]) {
  const tracks: { radius: number; members: OrbitRepository[] }[] = [];
  const slots: Slot[] = [];
  const stars: Star[] = [];
  let seed = 7122;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const track = (radius: number, capacity: number, start: number) => {
    const members = repos.slice(slots.length, slots.length + capacity);
    if (!members.length) return;
    tracks.push({ radius, members });
    members.forEach((repo, i) => {
      const angle = start + (i * tau) / members.length;
      const size = 2.55 + 4.95 * Math.log10(1 + repo.rows.length);
      slots.push({ repo, radius, angle, size });
      const segment = tau / members.length;
      repo.rows.forEach((row, j) => {
        stars.push({
          row,
          repo,
          angle: angle + (segment * (j + 0.5)) / repo.rows.length,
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
  const outer = Math.max(...tracks.map((track) => track.radius));
  const roll = -0.27;
  const rollCos = Math.cos(roll);
  const rollSin = Math.sin(roll);

  return ({ width, height, turn, tilt, selected }: Camera) => {
    const sin = Math.sin(tilt);
    const cos = Math.cos(tilt);
    const project = (radius: number, angle: number, elevation = 0) => {
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = z * sin + elevation * cos;
      const depth = z * cos - elevation * sin;
      const p = 1 + depth / (radius * 6);
      return {
        x: (x * rollCos - y * rollSin) * p,
        y: (x * rollSin + y * rollCos) * p,
        z: depth,
      };
    };
    // Perspective shifts the vertical center. Fit the entire rim, not just the
    // current positions, so rotating never pushes a planet out of the frame.
    const ys = Array.from({ length: 64 }, (_, i) => project(outer, (i * tau) / 64).y);
    const low = Math.min(...ys);
    const high = Math.max(...ys);
    const scale = Math.min(width / (outer * 2.28), (height * 0.91) / (high - low));
    const midX = width * 0.5;
    const midY = (height - (low + high) * scale) / 2;
    const anchors: OrbitAnchor[] = [];
    const planets = slots
      .map(({ radius, angle, size, repo }) => {
        const { x, y, z } = project(radius, angle + turn);
        anchors[repo.id] = { x: midX + x * scale, y: midY + y * scale, r: size * scale, repo };
        return { x, y, z, r: size, repo };
      })
      .sort((a, b) => a.z - b.z);
    const dots = stars.map((star) => ({ ...project(star.radius, star.angle + turn, star.elevation), star }));

    function pick(px: number, py: number): OrbitRepository | OrbitMerge | undefined {
      const x = (px - midX) / scale,
        y = (py - midY) / scale;
      const overNucleus = x * x + y * y < 40 ** 2;
      let match: OrbitRepository | OrbitMerge | undefined;
      let distance = Infinity;
      for (const p of planets) {
        const d = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (p.z < 0 && overNucleus && p.repo !== selected) continue;
        if (d < Math.max((p.r + 2) ** 2, (9 / scale) ** 2) && d < distance) {
          match = p.repo;
          distance = d;
        }
      }
      if (match) return match;
      distance = (6 / scale) ** 2;
      for (const p of dots) {
        if (p.z < 0 && overNucleus) continue;
        const d = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (d < distance) {
          match = p.star.row;
          distance = d;
        }
      }
      return match;
    }

    return { tracks, project, scale, midX, midY, planets, dots, anchors, pick };
  };
}

function planet(ctx: CanvasRenderingContext2D, p: OrbitAnchor, active: boolean) {
  const { x, y, r, repo } = p;
  const { color, id } = repo;
  ctx.save();
  ctx.translate(x, y);
  if (!active && r < 7) ctx.globalAlpha = 0.76;
  if (active || r > 7) glow(ctx, 0, 0, r * (active ? 4.6 : 3.1), color + (active ? 'bf' : '77'));
  ctx.rotate(-0.38);
  const rings = id === 0 || id === 3 || id === 7;
  function band(offset: number) {
    for (const [factor, alpha] of [
      [1.8, '6c'],
      [1.63, 'e9'],
      [1.45, '66'],
    ] as const) {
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

export function createOrbit(repos: readonly OrbitRepository[], mark: Path2D) {
  const projectOrbit = createOrbitProjection(repos);
  type Sprite = ReturnType<typeof starSprite>;
  const sprites = new Map<string, [Sprite, Sprite]>();
  let pick: ReturnType<typeof projectOrbit>['pick'] | undefined;

  function draw(ctx: CanvasRenderingContext2D, view: OrbitView): OrbitAnchor[] {
    const { selected, hovered, row } = view;
    const frame = projectOrbit(view);
    const { tracks, project, midX, midY, scale, planets, dots, anchors } = frame;
    pick = frame.pick;
    ctx.save();
    ctx.translate(midX, midY);
    ctx.scale(scale, scale);
    for (const front of [false, true]) {
      if (front) nucleus(ctx, selected.color, mark);
      for (const { radius, members } of tracks) {
        const solo = members.length === 1 ? members[0] : undefined;
        const active = members.includes(selected);
        const color = solo ? solo.color : active ? selected.color : '#9cb7ff';
        const offset = front ? 0 : Math.PI;
        ctx.lineWidth = active ? 1.2 : 0.8;
        for (const dr of solo ? [-14, 0, 14] : [0]) {
          ctx.strokeStyle = color + (dr ? '21' : active ? 'ac' : solo ? '74' : '48');
          ctx.beginPath();
          for (let j = 0; j <= 96; j++) {
            const { x, y } = project(radius + dr, offset + (j * Math.PI) / 96);
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const { x, y, z, star } of dots) {
        if (z >= 0 !== front) continue;
        const active = star.repo === selected;
        const size = star.size * (1 + z / 850) * (active ? 1.35 : 1);
        ctx.globalAlpha = (front ? 1 : 0.86) * (active ? 1 : 0.82);
        const { color } = star.repo;
        let pair = sprites.get(color);
        if (!pair) {
          pair = [starSprite(color, false), starSprite(color, true)];
          sprites.set(color, pair);
        }
        const { surface, ratio } = pair[size > 1.45 ? 1 : 0];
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
    for (const p of planets) if (p.repo === selected) planet(ctx, p, true);
    ctx.restore();
    return anchors;
  }

  return { draw, pick: (x: number, y: number) => pick?.(x, y) };
}
