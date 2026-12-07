import { Component, computed, signal } from '@angular/core';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CodeBlock } from '../../../components/code-block/code-block';

@Component({
  selector: 'app-overflow',
  standalone: true,
  imports: [
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    CheatSheet,
    InfoBlock,
    CodeBlock,
  ],
  templateUrl: './overflow.html',
  styleUrl: './overflow.scss',
})
export class Overflow {
  protected readonly overflow = signal<string>('visible');
  protected readonly visibility = signal<string>('visible');
  protected readonly opacity = signal<number>(1);
  protected readonly opacityUnit = signal<string>('');
  protected readonly textOverflow = signal<string>('normal');

  protected readonly overflowOptions = ['visible', 'hidden', 'clip', 'scroll', 'auto'];
  protected readonly visibilityOptions = ['visible', 'hidden'];
  protected readonly textOverflowOptions = ['normal', 'ellipsis'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'default', label: 'По умолчанию' },
    { id: 'ellipsis', label: 'Обрезка в ...' },
    { id: 'scrollable', label: 'Прокрутка' },
    { id: 'hidden-vis', label: 'Скрыто (visibility)' },
  ];

  protected readonly activePresetId = computed<string | null>(() => {
    const ov = this.overflow();
    const vis = this.visibility();
    const op = this.opacity();
    const to = this.textOverflow();

    if (ov === 'visible' && vis === 'visible' && op === 1 && to === 'normal') return 'default';
    if (ov === 'hidden' && vis === 'visible' && op === 1 && to === 'ellipsis') return 'ellipsis';
    if (ov === 'auto' && vis === 'visible' && op === 1 && to === 'normal') return 'scrollable';
    if (ov === 'hidden' && vis === 'hidden' && op === 1 && to === 'normal') return 'hidden-vis';
    return null;
  });

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'overflow',
      values: 'visible | hidden | clip | scroll | auto',
      description: 'Управление контентом, выходящим за границы блока',
      example: 'overflow: auto;',
    },
    {
      property: 'text-overflow',
      values: 'clip | ellipsis',
      description: 'Отображение многоточия при обрезке текста (требует overflow и nowrap)',
      example: 'text-overflow: ellipsis;',
    },
    {
      property: 'white-space',
      values: 'normal | nowrap | pre | pre-wrap',
      description: 'Управление переносами строк и пробелами',
      example: 'white-space: nowrap;',
    },
    {
      property: 'opacity',
      values: '0 .. 1',
      description: 'Прозрачность элемента и всех его потомков',
      example: 'opacity: 0.5;',
    },
    {
      property: 'visibility',
      values: 'visible | hidden | collapse',
      description: 'Видимость элемента с сохранением его места в потоке',
      example: 'visibility: hidden;',
    },
  ];

  protected readonly code = computed(() => {
    const lines = [
      `.preview-box {`,
      `  width: 260px;`,
      `  height: 110px;`,
      `  overflow: ${this.overflow()};`,
      `  visibility: ${this.visibility()};`,
      `  opacity: ${this.opacity()};`,
      `}`,
    ];

    if (this.textOverflow() === 'ellipsis') {
      lines.push(
        ``,
        `.preview-text {`,
        `  white-space: nowrap;`,
        `  overflow: ${this.overflow() === 'visible' ? 'hidden' : this.overflow()};`,
        `  text-overflow: ellipsis;`,
        `}`
      );
    }

    return lines.join('\n');
  });

  protected readonly ellipsisSnippet = `.truncate-single {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.truncate-multi {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}`;

  protected applyPreset(presetId: string): void {
    switch (presetId) {
      case 'default':
        this.reset();
        break;
      case 'ellipsis':
        this.overflow.set('hidden');
        this.visibility.set('visible');
        this.opacity.set(1);
        this.textOverflow.set('ellipsis');
        break;
      case 'scrollable':
        this.overflow.set('auto');
        this.visibility.set('visible');
        this.opacity.set(1);
        this.textOverflow.set('normal');
        break;
      case 'hidden-vis':
        this.overflow.set('hidden');
        this.visibility.set('hidden');
        this.opacity.set(1);
        this.textOverflow.set('normal');
        break;
    }
  }

  protected reset(): void {
    this.overflow.set('visible');
    this.visibility.set('visible');
    this.opacity.set(1);
    this.textOverflow.set('normal');
  }
}
