import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HandbookTrack } from '../../configs/navigation';
import {
  CatalogTopic,
  HandbookCatalogService,
} from '../../core/services/handbook-catalog.service';
import { OverviewFilterBarComponent } from '../../shared/components/overview-filter-bar/overview-filter-bar';
import { TopicPagerComponent } from '../../shared/components/topic-pager/topic-pager';

@Component({
  selector: 'app-section-overview',
  standalone: true,
  imports: [RouterLink, OverviewFilterBarComponent, TopicPagerComponent],
  templateUrl: './section-overview.html',
  styleUrl: './section-overview.scss',
})
export class SectionOverviewComponent {
  readonly track = input.required<HandbookTrack>();
  readonly sectionSlug = input.required<string>();

  private readonly catalog = inject(HandbookCatalogService);
  protected readonly filterQuery = signal<string>('');

  protected readonly trackMeta = computed(() => this.catalog.getTrackMeta(this.track()));

  protected readonly resolved = computed(() =>
    this.catalog.getSectionBySlug(this.track(), this.sectionSlug()),
  );

  protected readonly filteredItems = computed<CatalogTopic[]>(() => {
    const sec = this.resolved()?.section;
    if (!sec) return [];
    const q = this.filterQuery().toLowerCase().trim();
    if (!q) return sec.items;

    return sec.items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subgroup?.toLowerCase().includes(q) ?? false),
    );
  });
}
