import { Component, signal, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { ColorSelector } from '../../../components/color-selector/color-selector';
import { CodeBlock } from '../../../components/code-block/code-block';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { CSS_PROPERTIES_CONFIG } from '../../../configs/css-properties';

@Component({
  selector: 'app-introduction',
  standalone: true,
  imports: [NgStyle, ColorSelector, CodeBlock, InfoBlock, CheatSheet, Playground, PlaygroundSlider],
  templateUrl: './introduction.html',
  styleUrl: './introduction.scss',
})
export class Introduction {
  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'selector { prop: val; }',
      values: 'правило CSS',
      description: 'Базовая анатомия правила: селектор выбирает элементы, блок деклараций задаёт свойства и значения.',
      example: `.box {\n  background-color: #1c7ed6;\n  padding: 1.5rem;\n}`,
    },
    {
      property: 'Порядок каскада',
      values: 'origin -> @layer -> specificity -> order',
      description: 'При конфликте стилей браузер сравнивает происхождение, слои @layer, специфичность и порядок в файле.',
      example: `/* Побеждает правило ниже при равной специфичности */\n.btn { color: gray; }\n.btn { color: #1c7ed6; }`,
    },
    {
      property: 'Специфичность',
      values: '(id, class/attr/pseudo, tag)',
      description: 'Вес селектора определяет приоритет: #id (1,0,0) сильнее .class (0,1,0), а .class сильнее tag (0,0,1).',
      example: `#hero .title { color: #1c7ed6; } /* (1, 1, 0) */`,
    },
    {
      property: '!important',
      values: 'крайняя мера',
      description: 'Перебивает обычный каскад независимо от специфичности. Использовать только для утилит или сторонних стилей.',
      example: `.sr-only {\n  position: absolute !important;\n}`,
    },
    {
      property: '@layer',
      values: 'слои каскада',
      description: 'Управляет приоритетом целых групп стилей до расчёта специфичности: более поздний слой всегда сильнее раннего.',
      example: `@layer reset, base, components, utilities;\n\n@layer base {\n  button { padding: 0.5rem 1rem; }\n}`,
    },
  ];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'default', label: 'Базовый блок', description: 'Стандартные скругление и отступы' },
    { id: 'pill-card', label: 'Карточка-пилюля', description: 'Крупный отступ и скругление 50%' },
    { id: 'compact-tag', label: 'Компактный тег', description: 'Малый отступ и лёгкое скругление' },
  ];

  protected readonly activePresetId = signal<string | null>('default');

  protected readonly linkingMethod = signal<'inline' | 'internal' | 'external'>('external');

  protected readonly selectedColor = signal<string>('#1c7ed6');

  protected readonly radiusValue = signal<number>(8);
  protected readonly radiusUnit = signal<string>('px');
  protected readonly borderRadius = computed(() => `${this.radiusValue()}${this.radiusUnit()}`);

  protected readonly paddingValue = signal<number>(1.5);
  protected readonly paddingUnit = signal<string>('rem');
  protected readonly padding = computed(() => `${this.paddingValue()}${this.paddingUnit()}`);

  // Перевод величины паддинга в пиксели для точных геометрических расчетов
  private readonly paddingPx = computed(() => {
    return this.toPx(this.paddingValue(), this.paddingUnit());
  });

  // Расчет физической высоты бокса: высота текста (~24px) + 2 * padding
  private readonly calculatedHeightPx = computed(() => {
    return 24 + this.paddingPx() * 2;
  });

  // Расчет физической ширины бокса: ширина текста "CSS" (~42px) + 2 * padding
  private readonly calculatedWidthPx = computed(() => {
    return 42 + this.paddingPx() * 2;
  });

  // Физический лимит скругления в пикселях (половина от меньшей стороны элемента)
  private readonly maxRadiusPx = computed(() => {
    return Math.min(this.calculatedWidthPx(), this.calculatedHeightPx()) / 2;
  });

  // Динамический расчет максимального значения слайдера на основе физических размеров бокса
  protected readonly radiusMax = computed(() => {
    const unit = this.radiusUnit();
    if (unit === 'px') {
      return Math.round(this.maxRadiusPx());
    }
    if (unit === '%') {
      return 50; // 50% — физический предел скругления для любого прямоугольника
    }
    // Для rem/em переводим пиксельный лимит в относительные единицы (базовый шрифт 16px)
    return +(this.maxRadiusPx() / 16).toFixed(1);
  });

  protected readonly radiusStep = computed(() => {
    const unit = this.radiusUnit();
    return unit === 'px' || unit === '%' ? 1 : 0.1;
  });

  protected readonly paddingMax = computed(() => {
    const config = CSS_PROPERTIES_CONFIG['padding'];
    return config?.limits[this.paddingUnit()]?.max ?? 100;
  });

  protected readonly paddingStep = computed(() => {
    const unit = this.paddingUnit();
    return unit === 'px' ? 1 : 0.1;
  });

  protected readonly inlineSnippet = signal(
    `<div style="background-color: #1c7ed6; border-radius: 8px; padding: 24px;">CSS</div>`,
  );

  protected readonly internalSnippet = signal(
    `<style>
  .box {
    background-color: #1c7ed6;
    border-radius: 8px;
    padding: 24px;
  }
</style>`,
  );

  protected readonly externalHtmlSnippet = signal(
    `<!-- В HTML-файле внутри <head> -->
<link rel="stylesheet" href="styles.css">`,
  );

  protected readonly externalCssSnippet = signal(
    `/* В файле styles.css */
.box {
  background-color: #1c7ed6;
  border-radius: 8px;
  padding: 24px;
}`,
  );

  protected readonly layerSnippet = signal(
    `/* Порядок слоёв задаётся один раз в начале файла */
@layer reset, base, components, utilities;

@layer base {
  .card .title { color: #495057; } /* специфичность (0, 2, 0) */
}

@layer utilities {
  .text-accent { color: #1c7ed6; } /* побеждает, так как слой utilities выше */
}`,
  );

  protected readonly generatedCss = computed(() => {
    return `.box {
  background-color: ${this.selectedColor()};
  border-radius: ${this.borderRadius()};
  padding: ${this.padding()};
}`;
  });

  protected applyPreset(presetId: string): void {
    this.activePresetId.set(presetId);
    if (presetId === 'default') {
      this.selectedColor.set('#1c7ed6');
      this.radiusValue.set(8);
      this.radiusUnit.set('px');
      this.paddingValue.set(1.5);
      this.paddingUnit.set('rem');
    } else if (presetId === 'pill-card') {
      this.selectedColor.set('#0ca678');
      this.radiusValue.set(50);
      this.radiusUnit.set('%');
      this.paddingValue.set(2);
      this.paddingUnit.set('rem');
    } else if (presetId === 'compact-tag') {
      this.selectedColor.set('#ae3ec9');
      this.radiusValue.set(4);
      this.radiusUnit.set('px');
      this.paddingValue.set(0.5);
      this.paddingUnit.set('rem');
    }
  }

  protected resetPlayground(): void {
    this.applyPreset('default');
  }

  private toPx(value: number, unit: string): number {
    if (unit === 'rem' || unit === 'em') {
      return value * 16;
    }
    if (unit === '%') {
      return (value / 100) * 100;
    }
    return value;
  }

  protected copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text);
  }
}
