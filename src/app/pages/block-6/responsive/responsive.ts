import { Component, computed, signal } from '@angular/core';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

type StrategyMode = 'container' | 'media';

@Component({
  selector: 'app-responsive',
  standalone: true,
  imports: [Playground, PlaygroundSlider, PlaygroundToggle, CheatSheet, InfoBlock],
  templateUrl: './responsive.html',
  styleUrl: './responsive.scss',
})
export class Responsive {
  protected readonly viewportWidth = signal<number | null>(480);
  protected readonly strategy = signal<StrategyMode>('container');
  protected readonly activePresetId = signal<string | null>('tablet');

  protected readonly strategyOptions: StrategyMode[] = ['container', 'media'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'mobile', label: 'Mobile (320px)', description: 'Узкий экран, 1 колонка' },
    { id: 'tablet', label: 'Tablet (480px)', description: 'Ширина выше порога 420px' },
    { id: 'desktop', label: 'Desktop (620px)', description: 'Широкий контейнер, 2 колонки' },
  ];

  protected readonly cheatSheet: CheatSheetItem[] = [
    {
      property: '@media (width >= 768px)',
      values: 'Range Syntax',
      description: 'Современный синтаксис диапазона вместо min-width: 768px.',
      example: '@media (width >= 768px) { .grid { grid-template-columns: 1fr 1fr; } }',
    },
    {
      property: 'prefers-color-scheme',
      values: 'light | dark',
      description: 'Определяет системную цветовую тему пользователя.',
      example: '@media (prefers-color-scheme: dark) { :root { --bg: #0f172a; } }',
    },
    {
      property: 'prefers-reduced-motion',
      values: 'no-preference | reduce',
      description: 'Отключает или упрощает анимации при настройке ОС для снижения укачивания.',
      example: '@media (prefers-reduced-motion: reduce) { * { transition: none; } }',
    },
    {
      property: 'container-type',
      values: 'inline-size | size | normal',
      description: 'Превращает элемент в контейнер запросов по ширине (inline-size).',
      example: '.card-wrapper { container-type: inline-size; container-name: card; }',
    },
    {
      property: '@container (width >= 400px)',
      values: 'Container Query',
      description: 'Применяет стили в зависимости от ширины родителя, а не всего окна.',
      example: '@container card (width >= 400px) { .card { flex-direction: row; } }',
    },
    {
      property: 'cqi',
      values: '1cqi = 1% ширины контейнера',
      description: 'Контейнерная единица: масштабирует текст и отступы от ширины родителя.',
      example: '.card-title { font-size: clamp(1rem, 4cqi, 1.5rem); }',
    },
  ];

  protected readonly isWideContainer = computed(() => (this.viewportWidth() ?? 480) >= 420);

  protected readonly code = computed(() => {
    const width = this.viewportWidth() ?? 480;
    if (this.strategy() === 'container') {
      return `/* Текущая ширина контейнера: ${width}px */
.card-host {
  container-type: inline-size;
  container-name: card;
}

.resp-card {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@container card (width >= 420px) {
  .resp-card {
    grid-template-columns: 140px 1fr;
    align-items: center;
  }
}`;
    }

    return `/* Текущая ширина блока превью: ${width}px */
/* @media проверяет ширину всего окна браузера, а не родителя */
.resp-card {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (width >= 768px) {
  .resp-card {
    grid-template-columns: 140px 1fr;
    align-items: center;
  }
}`;
  });

  protected onPresetSelect(id: string): void {
    this.activePresetId.set(id);
    if (id === 'mobile') {
      this.viewportWidth.set(320);
      this.strategy.set('container');
    } else if (id === 'tablet') {
      this.viewportWidth.set(480);
      this.strategy.set('container');
    } else if (id === 'desktop') {
      this.viewportWidth.set(620);
      this.strategy.set('container');
    }
  }

  protected onReset(): void {
    this.viewportWidth.set(480);
    this.strategy.set('container');
    this.activePresetId.set('tablet');
  }

  protected onWidthChange(val: number | null): void {
    this.viewportWidth.set(val);
    this.activePresetId.set(null);
  }

  protected onStrategyChange(val: string): void {
    this.strategy.set(val as StrategyMode);
    this.activePresetId.set(null);
  }
}
