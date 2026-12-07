import { Component, computed, inject, input, signal } from '@angular/core';
import { HandbookTrack } from '../../configs/navigation';
import {
  CatalogSection,
  HandbookCatalogService,
} from '../../core/services/handbook-catalog.service';
import { SectionCardComponent } from '../../shared/components/section-card/section-card';
import { OverviewFilterBarComponent } from '../../shared/components/overview-filter-bar/overview-filter-bar';

const TRACK_DESCRIPTIONS: Record<HandbookTrack, string> = {
  html: 'Семантическая вёрстка, адаптивная графика, нативные формы, dialog/popover, доступность (a11y) и SEO.',
  css: 'Интерактивные песочницы, каскад, Flexbox, Grid, анимации, адаптивность и современные CSS-функции.',
  js: 'Память V8, замыкания, контекст вызова, ООП, Event Loop, трансформация данных и DOM/BOM.',
  ts: 'Система типов TypeScript, unknown, защитники типов, Conditional Types, утилиты типов и Generics.',
  angular:
    'Standalone-архитектура, Signals, RxJS, Dependency Injection, маршрутизация, формы, производительность и безопасность.',
};

@Component({
  selector: 'app-track-overview',
  standalone: true,
  imports: [SectionCardComponent, OverviewFilterBarComponent],
  templateUrl: './track-overview.html',
  styleUrl: './track-overview.scss',
})
export class TrackOverviewComponent {
  readonly track = input.required<HandbookTrack>();

  private readonly catalog = inject(HandbookCatalogService);
  protected readonly filterQuery = signal<string>('');

  protected readonly trackMeta = computed(() => this.catalog.getTrackMeta(this.track()));
  protected readonly description = computed(() => TRACK_DESCRIPTIONS[this.track()]);

  protected readonly sections = computed<CatalogSection[]>(() =>
    this.catalog.getSectionsForTrack(this.track()),
  );

  protected readonly filteredSections = computed(() => {
    const q = this.filterQuery().toLowerCase().trim();
    const list = this.sections();

    return list
      .map((sec) => {
        const matched = q
          ? sec.items.filter(
              (item) =>
                item.title.toLowerCase().includes(q) ||
                sec.title.toLowerCase().includes(q) ||
                (item.subgroup?.toLowerCase().includes(q) ?? false),
            )
          : sec.items;

        return {
          ...sec,
          matchedItems: matched,
          totalCount: sec.items.length,
        };
      })
      .filter((sec) => sec.matchedItems.length > 0);
  });

  protected readonly totalTopics = computed(() =>
    this.sections().reduce((sum, sec) => sum + sec.items.length, 0),
  );

  protected readonly firstRoute = computed(() => this.sections()[0]?.items[0]?.route ?? null);
}
