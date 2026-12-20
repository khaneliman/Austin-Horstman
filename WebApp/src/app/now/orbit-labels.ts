import type { OrbitAnchor } from './orbit-renderer';

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Target = Rect & { cost: number };

function intersects(a: Rect, b: Rect, pad = 0) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
}

// Score several directions per label: favor the rim, short leaders and clear sight lines.
export function placeLabel(
  anchor: Pick<OrbitAnchor, 'x' | 'y' | 'r'>,
  { w, h }: Pick<Rect, 'w' | 'h'>,
  { width, height }: { width: number; height: number },
  occupied: readonly Rect[],
  targets: readonly Target[]
) {
  const side = anchor.x < width / 2 ? -1 : 1;
  const vertical = anchor.y < height / 2 ? -1 : 1;
  let best: (Rect & { edgeX: number; edgeY: number }) | undefined;
  let bestScore = Infinity;
  function tryBox(left: number, top: number) {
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
