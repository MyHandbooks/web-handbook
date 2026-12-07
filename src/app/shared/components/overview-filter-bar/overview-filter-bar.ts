import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-overview-filter-bar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './overview-filter-bar.html',
  styleUrl: './overview-filter-bar.scss',
})
export class OverviewFilterBarComponent {
  readonly query = input.required<string>();
  readonly placeholder = input<string>('Быстрый фильтр...');
  readonly startRoute = input<string | null>(null);
  readonly startLabel = input<string>('Начать с 1-й темы');
  readonly queryChange = output<string>();

  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.queryChange.emit(target.value);
  }
}
