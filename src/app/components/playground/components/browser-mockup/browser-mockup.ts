import { Component, input, signal } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';

export type PreviewSurface = 'auto' | 'light' | 'dark' | 'checker';

@Component({
  selector: 'app-browser-mockup',
  standalone: true,
  imports: [NgClass, NgStyle],
  templateUrl: './browser-mockup.html',
  styleUrl: './browser-mockup.scss',
})
export class BrowserMockup {
  address = input<string>('localhost:4200');
  width = input<string>('100%');
  height = input<string>('auto');
  theme = input<'primary' | 'accent' | 'success' | 'warning' | 'teal' | 'neutral'>('neutral');

  protected readonly surface = signal<PreviewSurface>('auto');

  protected cycleSurface(): void {
    const order: PreviewSurface[] = ['auto', 'light', 'dark', 'checker'];
    const idx = order.indexOf(this.surface());
    this.surface.set(order[(idx + 1) % order.length]);
  }

  protected surfaceLabel(): string {
    switch (this.surface()) {
      case 'light':
        return 'Светлый фон';
      case 'dark':
        return 'Тёмный фон';
      case 'checker':
        return 'Сетка';
      default:
        return 'Фон: авто';
    }
  }
}
