import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroChevronLeft, heroChevronRight } from '@ng-icons/heroicons/outline';
import { CompanyId } from '../../data/companies';
import { ProjectNavigationService } from '../../services/project-navigation.service';

@Component({
  selector: 'app-project-nav-header',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ heroChevronLeft, heroChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-nav-header.component.html',
  styleUrl: './project-nav-header.component.scss',
})
export class ProjectNavHeaderComponent {
  readonly backRoute = input.required<string>();
  readonly backLabel = input.required<string>();
  readonly companyKey = input.required<CompanyId>();

  private readonly router = inject(Router);
  private readonly navService = inject(ProjectNavigationService);
  private readonly quickNavigation = viewChild<ElementRef<HTMLElement>>('quickNavigation');
  private edgeScrollFrame = 0;
  private edgeScrollTime = 0;

  protected readonly hasOverflow = signal(false);
  protected readonly canScrollLeft = signal(false);
  protected readonly canScrollRight = signal(false);

  constructor() {
    afterRenderEffect((onCleanup) => {
      this.projects();
      const navigation = this.quickNavigation()?.nativeElement;
      if (!navigation) return;

      this.revealActiveProject();
      const observer = new ResizeObserver(() => {
        this.revealActiveProject();
        this.updateScrollState();
      });
      observer.observe(navigation);
      for (const tab of navigation.children) observer.observe(tab);
      this.updateScrollState();
      onCleanup(() => {
        observer.disconnect();
        this.stopEdgeScroll();
      });
    });
  }

  private revealActiveProject(): void {
    const navigation = this.quickNavigation()?.nativeElement;
    const active = navigation?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!navigation || !active) return;
    const bounds = navigation.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    if (tab.left < bounds.left || tab.right > bounds.right) {
      navigation.scrollLeft += tab.left - bounds.left - (navigation.clientWidth - tab.width) / 2;
    }
  }

  protected updateScrollState(): void {
    const navigation = this.quickNavigation()?.nativeElement;
    if (!navigation) return;
    this.hasOverflow.set(
      navigation.scrollWidth > (navigation.parentElement?.clientWidth ?? navigation.clientWidth) + 1
    );
    this.canScrollLeft.set(navigation.scrollLeft > 1);
    this.canScrollRight.set(navigation.scrollWidth - navigation.clientWidth - navigation.scrollLeft > 1);
  }

  protected scrollProjects(direction: -1 | 1): void {
    const navigation = this.quickNavigation()?.nativeElement;
    if (!navigation) return;
    navigation.scrollLeft += direction * navigation.clientWidth * 0.75;
    this.updateScrollState();
  }

  protected startEdgeScroll(direction: -1 | 1, event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    this.stopEdgeScroll();
    const scroll = (time: number) => {
      const navigation = this.quickNavigation()?.nativeElement;
      if (!navigation) {
        this.stopEdgeScroll();
        return;
      }
      const elapsed = this.edgeScrollTime ? Math.min(time - this.edgeScrollTime, 50) : 0;
      this.edgeScrollTime = time;
      navigation.scrollLeft += direction * elapsed * 0.4;
      this.updateScrollState();
      if ((direction === -1 && !this.canScrollLeft()) || (direction === 1 && !this.canScrollRight())) {
        this.stopEdgeScroll();
        return;
      }
      this.edgeScrollFrame = requestAnimationFrame(scroll);
    };
    this.edgeScrollFrame = requestAnimationFrame(scroll);
  }

  protected stopEdgeScroll(): void {
    cancelAnimationFrame(this.edgeScrollFrame);
    this.edgeScrollFrame = 0;
    this.edgeScrollTime = 0;
  }

  protected readonly projects = computed(() => {
    const url = this.router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? this.router.url;
    return this.navService.getNavigationItems(this.companyKey(), url);
  });
}
