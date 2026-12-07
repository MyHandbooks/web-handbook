import { Component, computed, signal } from '@angular/core';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CodeBlock } from '../../../components/code-block/code-block';

@Component({
  selector: 'app-interactivity',
  standalone: true,
  imports: [
    Playground,
    PlaygroundToggle,
    CheatSheet,
    InfoBlock,
    CodeBlock,
  ],
  templateUrl: './interactivity.html',
  styleUrl: './interactivity.scss',
})
export class Interactivity {
  protected readonly cursor = signal<string>('pointer');
  protected readonly pointerEvents = signal<string>('auto');
  protected readonly userSelect = signal<string>('auto');
  protected readonly accentColor = signal<string>('#1c7ed6');
  protected readonly clickCount = signal<number>(0);

  protected readonly cursorOptions = ['pointer', 'not-allowed', 'grab', 'text'];
  protected readonly pointerEventsOptions = ['auto', 'none'];
  protected readonly userSelectOptions = ['auto', 'none', 'all'];
  protected readonly accentColorOptions = ['#1c7ed6', '#2b8a3e', '#7048e8', '#e67e22'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'interactive', label: 'Активный элемент' },
    { id: 'disabled-overlay', label: 'Недоступен (none)' },
    { id: 'no-select', label: 'Запрет выделения' },
    { id: 'custom-accent', label: 'Акцентный цвет' },
  ];

  protected readonly activePresetId = computed<string | null>(() => {
    const cur = this.cursor();
    const pe = this.pointerEvents();
    const us = this.userSelect();
    const ac = this.accentColor();

    if (cur === 'pointer' && pe === 'auto' && us === 'auto' && ac === '#1c7ed6') return 'interactive';
    if (cur === 'not-allowed' && pe === 'none' && us === 'none' && ac === '#1c7ed6') return 'disabled-overlay';
    if (cur === 'grab' && pe === 'auto' && us === 'none' && ac === '#7048e8') return 'no-select';
    if (cur === 'pointer' && pe === 'auto' && us === 'all' && ac === '#2b8a3e') return 'custom-accent';
    return null;
  });

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'cursor',
      values: 'pointer | not-allowed | grab | text',
      description: 'Внешний вид указателя мыши при наведении на элемент',
      example: 'cursor: pointer;',
    },
    {
      property: 'pointer-events',
      values: 'auto | none',
      description: 'Управляет тем, реагирует ли элемент на события указателя (клик, наведение)',
      example: 'pointer-events: none;',
    },
    {
      property: 'user-select',
      values: 'auto | none | all | text',
      description: 'Разрешает, запрещает или выделяет целиком текст внутри элемента',
      example: 'user-select: none;',
    },
    {
      property: 'accent-color',
      values: 'auto | <color>',
      description: 'Фирменный цвет для нативных checkbox, radio, range и progress',
      example: 'accent-color: #1c7ed6;',
    },
    {
      property: 'scroll-behavior',
      values: 'auto | smooth',
      description: 'Плавная прокрутка при переходе по якорным ссылкам или scrollTo()',
      example: 'scroll-behavior: smooth;',
    },
  ];

  protected readonly code = computed(() => {
    return `.interactive-card {
  cursor: ${this.cursor()};
  pointer-events: ${this.pointerEvents()};
  user-select: ${this.userSelect()};
  accent-color: ${this.accentColor()};
}`;
  });

  protected readonly smoothScrollSnippet = `html {
  scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}`;

  protected incrementClicks(): void {
    this.clickCount.update((count) => count + 1);
  }

  protected applyPreset(presetId: string): void {
    switch (presetId) {
      case 'interactive':
        this.reset();
        break;
      case 'disabled-overlay':
        this.cursor.set('not-allowed');
        this.pointerEvents.set('none');
        this.userSelect.set('none');
        this.accentColor.set('#1c7ed6');
        break;
      case 'no-select':
        this.cursor.set('grab');
        this.pointerEvents.set('auto');
        this.userSelect.set('none');
        this.accentColor.set('#7048e8');
        break;
      case 'custom-accent':
        this.cursor.set('pointer');
        this.pointerEvents.set('auto');
        this.userSelect.set('all');
        this.accentColor.set('#2b8a3e');
        break;
    }
  }

  protected reset(): void {
    this.cursor.set('pointer');
    this.pointerEvents.set('auto');
    this.userSelect.set('auto');
    this.accentColor.set('#1c7ed6');
    this.clickCount.set(0);
  }
}
