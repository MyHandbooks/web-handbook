import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PagerLink } from '../../../core/services/handbook-catalog.service';

@Component({
  selector: 'app-topic-pager',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './topic-pager.html',
  styleUrl: './topic-pager.scss',
})
export class TopicPagerComponent {
  readonly prev = input<PagerLink | null>(null);
  readonly next = input<PagerLink | null>(null);
  readonly prevLabel = input<string>('Предыдущая тема');
  readonly nextLabel = input<string>('Следующая тема');
  readonly useTitles = input<boolean>(false);
}
