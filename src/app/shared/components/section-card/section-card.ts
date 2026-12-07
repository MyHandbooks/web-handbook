import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogTopic } from '../../../core/services/handbook-catalog.service';

@Component({
  selector: 'app-section-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './section-card.html',
  styleUrl: './section-card.scss',
})
export class SectionCardComponent {
  readonly title = input.required<string>();
  readonly sectionRoute = input.required<string>();
  readonly items = input.required<CatalogTopic[]>();
  readonly totalCount = input.required<number>();
}
