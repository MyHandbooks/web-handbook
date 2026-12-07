import {
  Component,
  ElementRef,
  ViewChild,
  signal,
  computed,
  inject,
  effect,
} from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  Router,
  NavigationEnd,
} from '@angular/router';
import { Header } from '../../components/header/header';
import { Footer } from '../../components/footer/footer';
import { TopicPagerComponent } from '../../shared/components/topic-pager/topic-pager';
import { HANDBOOK_TRACKS, HandbookTrack } from '../../configs/navigation';
import { ArticlesService } from '../../core/services/articles.service';
import { HandbookCatalogService } from '../../core/services/handbook-catalog.service';
import { filter, map, startWith } from 'rxjs/operators';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Header, Footer, TopicPagerComponent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  @ViewChild('contentArea') private contentArea?: ElementRef<HTMLElement>;

  private readonly router = inject(Router);
  private readonly catalog = inject(HandbookCatalogService);
  protected readonly articlesService = inject(ArticlesService);

  protected readonly tracks = HANDBOOK_TRACKS;
  protected readonly activeTrack = signal<HandbookTrack>('html');
  protected readonly searchQuery = signal<string>('');
  protected readonly isSidebarOpen = signal<boolean>(false);
  protected readonly collapsedSections = signal<Set<string>>(new Set());

  private readonly currentPath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.extractPath(this.router.url)),
      startWith(this.extractPath(this.router.url)),
    ),
    { initialValue: this.extractPath(this.router.url) },
  );

  protected readonly sidebarSections = computed(() =>
    this.catalog.getSectionsForTrack(this.activeTrack()),
  );

  protected readonly allSectionsCollapsed = computed(() => {
    const sections = this.sidebarSections();
    if (sections.length === 0) return false;
    const collapsed = this.collapsedSections();
    return sections.every((s) => collapsed.has(s.key));
  });

  protected readonly globalSearchResults = computed(() =>
    this.catalog.searchAll(this.searchQuery()),
  );

  protected readonly pager = computed(() => this.catalog.getTopicPager(this.currentPath()));

  constructor() {
    effect(() => {
      const detected = this.catalog.resolveTrackFromPath(this.currentPath());
      if (detected) {
        this.activeTrack.set(detected);
      }
    });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.isSidebarOpen.set(false);
        this.contentArea?.nativeElement.scrollTo({ top: 0, behavior: 'smooth' });
      });
  }

  protected selectTrack(track: HandbookTrack): void {
    this.activeTrack.set(track);
    this.searchQuery.set('');
    this.router.navigateByUrl('/' + track);
  }

  protected isSectionCollapsed(key: string): boolean {
    return this.collapsedSections().has(key);
  }

  protected toggleSection(key: string): void {
    this.collapsedSections.update((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  protected toggleAllSections(): void {
    const sections = this.sidebarSections();
    const shouldExpandAll = this.allSectionsCollapsed();

    this.collapsedSections.update((current) => {
      const next = new Set(current);
      for (const sec of sections) {
        if (shouldExpandAll) {
          next.delete(sec.key);
        } else {
          next.add(sec.key);
        }
      }
      return next;
    });
  }

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  protected toggleSidebar(): void {
    this.isSidebarOpen.update((open) => !open);
  }

  protected closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }

  private extractPath(url: string): string {
    const clean = url.split('?')[0].split('#')[0].replace(/^\//, '');
    try {
      return decodeURIComponent(clean);
    } catch {
      return clean;
    }
  }
}
