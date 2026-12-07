import { Component, computed, signal } from '@angular/core';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CodeBlock } from '../../../components/code-block/code-block';

type FallbackMode = 'Задана' | 'Fallback';

@Component({
  selector: 'app-css-variables',
  standalone: true,
  imports: [Playground, PlaygroundSlider, PlaygroundToggle, CheatSheet, InfoBlock, CodeBlock],
  templateUrl: './css-variables.html',
  styleUrl: './css-variables.scss',
})
export class CssVariables {
  protected readonly accentColor = signal<string>('#1c7ed6');
  protected readonly radius = signal<number>(12);
  protected readonly padding = signal<number>(20);
  protected readonly fallbackDemo = signal<FallbackMode>('Задана');
  protected readonly activePresetId = signal<string | null>('ocean');

  protected readonly accentOptions: string[] = ['#1c7ed6', '#2b8a3e', '#7048e8', '#e67e22'];
  protected readonly fallbackOptions: FallbackMode[] = ['Задана', 'Fallback'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'ocean', label: 'Ocean', description: 'Синий акцент, мягкое скругление' },
    { id: 'forest', label: 'Forest', description: 'Зелёный акцент, средние отступы' },
    { id: 'violet', label: 'Violet', description: 'Фиолетовая тема с крупным радиусом' },
    { id: 'compact', label: 'Compact', description: 'Компактные отступы и строгие углы' },
  ];

  protected readonly cheatSheet: CheatSheetItem[] = [
    {
      property: '--custom-prop',
      values: 'любое CSS-значение',
      description: 'Объявление пользовательского свойства (чувствительно к регистру).',
      example: '--card-accent: #1c7ed6;',
    },
    {
      property: 'var(--prop, fallback)',
      values: 'значение и запасной вариант',
      description: 'Читает переменную или подставляет fallback, если она не задана.',
      example: 'color: var(--card-accent, #64748b);',
    },
    {
      property: ':root',
      values: 'глобальная область',
      description: 'Псевдокласс корня документа для дизайн-токенов и тем.',
      example: ':root { --surface: #ffffff; --text: #0f172a; }',
    },
    {
      property: 'Локальная область',
      values: 'каскад и переопределение',
      description: 'Переменную можно переопределить внутри конкретного класса или [data-theme].',
      example: '.card-featured { --card-accent: #7048e8; }',
    },
    {
      property: '@property',
      values: 'syntax, inherits, initial-value',
      description: 'Типизирует переменную в CSS, позволяя анимировать числа, цвета и градиенты.',
      example: "@property --angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }",
    },
    {
      property: 'element.style.setProperty()',
      values: 'JS-интеграция',
      description: 'Динамически обновляет CSS-переменную из JavaScript в реальном времени.',
      example: "document.documentElement.style.setProperty('--card-accent', '#2b8a3e');",
    },
  ];

  protected readonly propertyCode = `@property --glow-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

.animated-border {
  background: conic-gradient(from var(--glow-angle), #1c7ed6, #7048e8, #1c7ed6);
  transition: --glow-angle 0.6s ease;
}

.animated-border:hover {
  --glow-angle: 180deg;
}`;

  protected readonly code = computed(() => {
    const accentLine =
      this.fallbackDemo() === 'Задана'
        ? `  --card-accent: ${this.accentColor()};`
        : `  /* --card-accent не задана — сработает fallback #64748b */`;

    return `.preview-wrapper {
${accentLine}
  --card-radius: ${this.radius()}px;
  --card-pad: ${this.padding()}px;
}

.themed-card {
  border-radius: var(--card-radius, 12px);
  padding: var(--card-pad, 20px);
  border-left: 4px solid var(--card-accent, #64748b);
}

.themed-badge {
  background-color: var(--card-accent, #64748b);
}`;
  });

  protected onPresetSelect(id: string): void {
    this.activePresetId.set(id);
    this.fallbackDemo.set('Задана');
    if (id === 'ocean') {
      this.accentColor.set('#1c7ed6');
      this.radius.set(12);
      this.padding.set(20);
    } else if (id === 'forest') {
      this.accentColor.set('#2b8a3e');
      this.radius.set(10);
      this.padding.set(22);
    } else if (id === 'violet') {
      this.accentColor.set('#7048e8');
      this.radius.set(20);
      this.padding.set(24);
    } else if (id === 'compact') {
      this.accentColor.set('#e67e22');
      this.radius.set(4);
      this.padding.set(10);
    }
  }

  protected onReset(): void {
    this.onPresetSelect('ocean');
  }

  protected onAccentChange(val: string): void {
    this.accentColor.set(val);
    this.activePresetId.set(null);
  }

  protected onRadiusChange(val: number): void {
    this.radius.set(val);
    this.activePresetId.set(null);
  }

  protected onPaddingChange(val: number): void {
    this.padding.set(val);
    this.activePresetId.set(null);
  }

  protected onFallbackChange(val: string): void {
    this.fallbackDemo.set(val as FallbackMode);
    this.activePresetId.set(null);
  }
}
