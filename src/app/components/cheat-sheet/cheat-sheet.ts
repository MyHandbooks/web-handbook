import { Component, input, signal } from '@angular/core';

export interface CheatSheetItem {
  property: string;
  values: string;
  description: string;
  example?: string;
}

@Component({
  selector: 'app-cheat-sheet',
  standalone: true,
  imports: [],
  templateUrl: './cheat-sheet.html',
  styleUrl: './cheat-sheet.scss',
})
export class CheatSheet {
  title = input<string>('Быстрая шпаргалка');
  items = input.required<CheatSheetItem[]>();

  protected readonly copiedKey = signal<string | null>(null);

  protected copySnippet(item: CheatSheetItem): void {
    const snippet = item.example ?? `${item.property}: ;`;
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }

    navigator.clipboard.writeText(snippet).then(() => {
      this.copiedKey.set(item.property);
      setTimeout(() => {
        if (this.copiedKey() === item.property) {
          this.copiedKey.set(null);
        }
      }, 1500);
    });
  }
}
