import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ComparisonBadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'accent';

export interface ComparisonItem {
  id: string;
  title: string;
  badge?: string;
  badgeVariant?: ComparisonBadgeVariant;
  subtitle?: string;
  pros: string[];
  cons: string[];
  whenToUse: string;
  highlighted?: boolean;
}

@Component({
  selector: 'app-comparison-matrix',
  standalone: true,
  templateUrl: './comparison-matrix.html',
  styleUrl: './comparison-matrix.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComparisonMatrixComponent {
  readonly items = input.required<ComparisonItem[]>();
  readonly title = input<string>('');
  readonly columns = input<'auto' | 2 | 3>('auto');
}
