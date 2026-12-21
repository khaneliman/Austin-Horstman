import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  type ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowPath, heroCube, heroMap, heroMinus, heroPlus, heroTag } from '@ng-icons/heroicons/outline';
import { simpleNixos } from '@ng-icons/simple-icons';
import { type OrbitMerge, type OrbitRepository, orbitRepositories, repositoryFor } from '../data/orbit-data';
import { clamp, placeLabel } from './orbit-labels';
import { createOrbit, type OrbitAnchor } from './orbit-renderer';

const initialTilt = 0.67;
const top = Math.PI / 2;
const maxZoom = 2.5;

@Component({
  selector: 'app-orbit-map',
  imports: [NgIcon],
  providers: [provideIcons({ heroArrowPath, heroCube, heroMap, heroMinus, heroPlus, heroTag })],
  templateUrl: './orbit-map.component.html',
  styleUrl: './orbit-map.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrbitMapComponent {
  readonly merge = input.required<OrbitMerge>();
  readonly pick = output<OrbitMerge>();
  protected readonly repositories = orbitRepositories;
  protected readonly maxZoom = maxZoom;
  protected readonly unavailable = signal(false);
  protected readonly labels = signal(true);
  protected readonly zoom = signal(1);
  private readonly document = inject(DOCUMENT);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly tip = viewChild.required<ElementRef<HTMLElement>>('tip');
  private readonly tags = viewChildren<ElementRef<HTMLButtonElement>>('tag');
  private readonly destroyRef = inject(DestroyRef);
  private orbit?: ReturnType<typeof createOrbit>;
  private hovered: OrbitRepository | null = null;
  private drag?: { x: number; y: number; turn: number; tilt: number; moved: boolean };
  private readonly flight = signal<{ start: number; from: number; to: number } | undefined>(undefined);
  private frame = 0;
  private turn = 0;
  private readonly tilt = signal(initialTilt);
  protected readonly overhead = computed(() => (this.flight()?.to ?? this.tilt()) === top);

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      if (!canvas.getContext('2d')) {
        this.unavailable.set(true);
        return;
      }
      const mark = new Path2D(/<path d="([^"]+)/.exec(simpleNixos)?.[1]);
      this.orbit = createOrbit(this.repositories, mark);
      const observer = new ResizeObserver(() => this.refresh());
      observer.observe(canvas);
      void this.document.fonts.ready.then(() => this.requestDraw());
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(this.frame);
        this.orbit = undefined;
      });
    });
    afterRenderEffect(() => {
      this.merge();
      this.refresh();
    });
  }

  protected toggleView() {
    const to = this.overhead() ? initialTilt : top;
    if (this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.rotate(this.turn, to);
    } else {
      this.flight.set({ start: performance.now(), from: this.tilt(), to });
      this.refresh();
    }
  }

  protected toggleLabels() {
    this.labels.update((visible) => !visible);
    this.refresh();
  }

  protected changeZoom(delta: number, opposite?: HTMLButtonElement) {
    const next = clamp(this.zoom() + delta, 1, maxZoom);
    this.zoom.set(next);
    if (next === 1 || next === maxZoom) opposite?.focus({ preventScroll: true });
    this.refresh();
  }

  protected reset() {
    this.zoom.set(1);
    this.rotate(0, initialTilt);
  }

  private rotate(turn: number, tilt: number) {
    this.flight.set(undefined);
    this.turn = turn;
    this.tilt.set(clamp(tilt, 0.23, top));
    this.refresh();
  }

  protected onKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowLeft':
        this.rotate(this.turn - 0.22, this.tilt());
        break;
      case 'ArrowRight':
        this.rotate(this.turn + 0.22, this.tilt());
        break;
      case 'ArrowUp':
        this.rotate(this.turn, this.tilt() + 0.12);
        break;
      case 'ArrowDown':
        this.rotate(this.turn, this.tilt() - 0.12);
        break;
      case '+':
      case '=':
        this.changeZoom(0.5);
        break;
      case '-':
        this.changeZoom(-0.5);
        break;
      case 'Home':
        this.reset();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private hit(event: PointerEvent) {
    const rect = this.canvas().nativeElement.getBoundingClientRect();
    const zoom = this.zoom();
    return this.orbit?.pick((event.clientX - rect.left) / zoom, (event.clientY - rect.top) / zoom);
  }

  protected startDrag(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return;
    this.flight.set(undefined);
    this.clearHint();
    this.drag = { x: event.clientX, y: event.clientY, turn: this.turn, tilt: this.tilt(), moved: false };
    this.canvas().nativeElement.setPointerCapture(event.pointerId);
  }

  protected move(event: PointerEvent) {
    if (!event.isPrimary) return;
    if (this.drag) {
      const dx = event.clientX - this.drag.x;
      const dy = event.clientY - this.drag.y;
      if (Math.hypot(dx, dy) > 4) this.drag.moved = true;
      if (this.drag.moved) this.rotate(this.drag.turn + dx * 0.009, this.drag.tilt + dy * 0.005);
      return;
    }
    const target = this.hit(event);
    if (!target) return this.clearHint();
    const repo = 'lead' in target ? target : repositoryFor(target);
    if (repo !== this.hovered) {
      this.hovered = repo;
      this.requestDraw();
    }
    const tip = this.tip().nativeElement;
    const bounds = tip.parentElement?.getBoundingClientRect();
    if (!bounds) return;
    tip.textContent =
      'lead' in target
        ? `${repo.slug} · ${repo.rows.length} ${repo.rows.length === 1 ? 'merge' : 'merges'}`
        : `${repo.name} #${target.number} · ${target.title}`;
    tip.hidden = false;
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    tip.style.left = clamp(x + 14, 6, bounds.width - tip.offsetWidth - 6) + 'px';
    tip.style.top = (y < tip.offsetHeight + 18 ? y + 14 : y - tip.offsetHeight - 14) + 'px';
  }

  protected endDrag(event: PointerEvent) {
    if (!event.isPrimary) return;
    if (this.drag && !this.drag.moved) {
      const target = this.hit(event);
      if (target) this.pick.emit('lead' in target ? target.lead : target);
    }
    this.cancelDrag();
  }

  protected cancelDrag() {
    this.drag = undefined;
    this.clearHint();
  }

  protected clearHint() {
    this.tip().nativeElement.hidden = true;
    if (this.hovered) {
      this.hovered = null;
      this.requestDraw();
    }
  }

  private refresh() {
    this.clearHint();
    this.requestDraw();
  }

  private requestDraw() {
    if (this.orbit && !this.frame) this.frame = requestAnimationFrame((time) => this.draw(time));
  }

  private draw(time: number) {
    this.frame = 0;
    const canvas = this.canvas().nativeElement;
    const { clientWidth: width, clientHeight: height } = canvas;
    const ctx = canvas.getContext('2d');
    if (!this.orbit || !ctx || !width || !height) return;
    const flight = this.flight();
    if (flight) {
      const { from, to, start } = flight;
      const t = clamp((time - start) / 420, 0, 1);
      this.tilt.set(t === 1 ? to : from + ((to - from) * (1 - Math.cos(t * Math.PI))) / 2);
      if (t === 1) this.flight.set(undefined);
      else this.requestDraw();
    }

    const zoom = this.zoom();
    const density = Math.min(3, (this.document.defaultView?.devicePixelRatio ?? 1) * zoom);
    const w = Math.round(width * density);
    const h = Math.round(height * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const row = this.merge();
    const selected = repositoryFor(row);
    const points = this.orbit.draw(ctx, {
      width,
      height,
      turn: this.turn,
      tilt: this.tilt(),
      selected,
      hovered: this.hovered,
      row,
    });
    const center = points[selected.id];
    if (!center) return;
    const panX = clamp(width / 2 - center.x * zoom, width * (1 - zoom), 0);
    const panY = clamp(height / 2 - center.y * zoom, height * (1 - zoom), 0);
    canvas.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
    // Keep labels at screen size when zooming into a planet.
    ctx.translate(-panX / zoom, -panY / zoom);
    ctx.scale(1 / zoom, 1 / zoom);
    this.annotate(ctx, points, { width, height, panX, panY, zoom });
  }

  private annotate(
    ctx: CanvasRenderingContext2D,
    points: OrbitAnchor[],
    viewport: { width: number; height: number; panX: number; panY: number; zoom: number }
  ) {
    const { width, height, panX, panY, zoom } = viewport;
    const tags = this.tags();
    const selected = this.merge().repoId;
    const choices = points
      .map(({ x, y, r, repo }) => ({ x: x * zoom + panX, y: y * zoom + panY, r: r * zoom, repo }))
      .filter(({ x, y }) => x >= 0 && x <= width && y >= 0 && y <= height);
    const limit = (width > 685 ? 9 : width > 535 ? 7 : width > 410 ? 6 : 5) + Math.round((zoom - 1) * 4);
    // Reserve a label for the least frequent visible featured project.
    const featured = choices.filter((a) => a.repo.id !== selected && a.repo.lead.story?.label).at(-1);
    const priority = (a: OrbitAnchor) => (a.repo.id === selected ? -2 : a === featured ? -1 : a.repo.id);
    const candidates = choices
      .slice()
      .sort((a, b) => priority(a) - priority(b))
      .slice(0, limit);
    const targets = choices.map(({ x, y, r, repo }) => {
      const radius = Math.max(8, r + 4);
      return {
        x: x - radius,
        y: y - radius,
        w: radius * 2,
        h: radius * 2,
        cost: repo.id === selected ? 1000 : repo.id < 6 ? 350 : 29,
      };
    });
    targets.push({ x: width * 0.5 * zoom + panX - 43, y: height * 0.48 * zoom + panY - 43, w: 86, h: 86, cost: 600 });
    const occupied: { x: number; y: number; w: number; h: number }[] = [];
    const visible = new Set<HTMLButtonElement>();
    const sizes = candidates.map((a) => {
      const tag = tags[a.repo.id]?.nativeElement;
      return { a, tag, w: tag?.offsetWidth ?? 0, h: tag?.offsetHeight ?? 0 };
    });
    const showLabels = this.labels();
    for (const { a, tag, w, h } of sizes) {
      if (!showLabels || !tag) continue;
      const box = placeLabel(a, { w, h }, viewport, occupied, targets);
      if (!box) continue;
      const { x, y, edgeX, edgeY } = box;
      tag.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
      tag.style.visibility = 'visible';
      const angle = Math.atan2(edgeY - a.y, edgeX - a.x);
      const active = a.repo.id === selected;
      ctx.strokeStyle = a.repo.color + (active ? 'f5' : 'bc');
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(a.x + Math.cos(angle) * a.r, a.y + Math.sin(angle) * a.r);
      ctx.lineTo(edgeX, edgeY);
      ctx.stroke();
      visible.add(tag);
      occupied.push(box);
    }
    for (const { nativeElement: tag } of tags) {
      if (!visible.has(tag) && tag.style.visibility) {
        tag.style.removeProperty('visibility');
        tag.style.removeProperty('transform');
      }
    }
  }
}
