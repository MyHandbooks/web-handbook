import { Component, computed, signal } from '@angular/core';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

@Component({
  selector: 'app-math-functions',
  standalone: true,
  imports: [Playground, PlaygroundSlider, CheatSheet, InfoBlock],
  templateUrl: './math-functions.html',
  styleUrl: './math-functions.scss',
})
export class MathFunctions {
  protected readonly containerWidth = signal<number>(420);
  protected readonly minPx = signal<number>(18);
  protected readonly vwPart = signal<number>(5);
  protected readonly maxPx = signal<number>(44);
  protected readonly activePresetId = signal<string | null>('fluid-title');

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'fluid-title', label: 'Fluid Title', description: 'Плавный заголовок от 18px до 44px' },
    { id: 'container-max', label: 'Container Max', description: 'Крупный диапазон на широком экране' },
    { id: 'sidebar-calc', label: 'Sidebar Calc', description: 'Компактный размер в узком слоте' },
    { id: 'safe-gap', label: 'Safe Gap', description: 'Мягкий рост с высоким нижним порогом' },
  ];

  protected readonly cheatSheet: CheatSheetItem[] = [
    {
      property: 'calc()',
      values: '+, -, *, /',
      description: 'Выполняет арифметику прямо в CSS, позволяя смешивать разные единицы.',
      example: 'width: calc(100% - 2rem);',
    },
    {
      property: 'min()',
      values: 'min(a, b, ...)',
      description: 'Выбирает наименьшее значение; удобно для ограничения максимальной ширины.',
      example: 'width: min(100% - 2rem, 960px);',
    },
    {
      property: 'max()',
      values: 'max(a, b, ...)',
      description: 'Выбирает наибольшее значение; задаёт минимальный безопасный порог.',
      example: 'padding: max(1rem, 4vw);',
    },
    {
      property: 'clamp(min, preferred, max)',
      values: 'трёхпараметрическая граница',
      description: 'Удерживает вычисляемое значение в диапазоне между min и max.',
      example: 'font-size: clamp(1.125rem, 1rem + 2vw, 2.75rem);',
    },
    {
      property: 'Смешивание единиц',
      values: '100% - 2rem',
      description: 'Обязательны пробелы вокруг + и - (иначе парсер сочтёт это знаком числа).',
      example: 'height: calc(100dvh - 64px);',
    },
    {
      property: 'Fluid Typography',
      values: 'rem + vw',
      description: 'Связка rem и vw сохраняет масштабирование при зуме браузера (доступность).',
      example: 'font-size: clamp(1rem, 0.75rem + 1.5vw, 2rem);',
    },
  ];

  protected readonly preferredPx = computed(() => {
    return Number(((this.containerWidth() * this.vwPart()) / 100).toFixed(1));
  });

  protected readonly computedFontPx = computed(() => {
    const raw = (this.containerWidth() * this.vwPart()) / 100;
    return Number(Math.min(this.maxPx(), Math.max(this.minPx(), raw)).toFixed(1));
  });

  protected readonly activeBound = computed(() => {
    const raw = (this.containerWidth() * this.vwPart()) / 100;
    if (raw <= this.minPx()) return 'MIN (нижний порог)';
    if (raw >= this.maxPx()) return 'MAX (верхний порог)';
    return 'PREFERRED (плавный рост)';
  });

  protected readonly code = computed(() => {
    return `.fluid-heading {
  /* clamp(MIN, PREFERRED, MAX) */
  font-size: clamp(${this.minPx()}px, ${this.vwPart()}vw, ${this.maxPx()}px);
}

.responsive-box {
  /* Смешивание процентов и фиксированных отступов */
  width: min(calc(100% - 2rem), 420px);
  padding: max(0.75rem, 3%);
}`;
  });

  protected onPresetSelect(id: string): void {
    this.activePresetId.set(id);
    if (id === 'fluid-title') {
      this.containerWidth.set(420);
      this.minPx.set(18);
      this.vwPart.set(5);
      this.maxPx.set(44);
    } else if (id === 'container-max') {
      this.containerWidth.set(580);
      this.minPx.set(20);
      this.vwPart.set(7);
      this.maxPx.set(56);
    } else if (id === 'sidebar-calc') {
      this.containerWidth.set(280);
      this.minPx.set(16);
      this.vwPart.set(4);
      this.maxPx.set(36);
    } else if (id === 'safe-gap') {
      this.containerWidth.set(460);
      this.minPx.set(24);
      this.vwPart.set(6);
      this.maxPx.set(48);
    }
  }

  protected onReset(): void {
    this.onPresetSelect('fluid-title');
  }

  protected onContainerWidthChange(val: number): void {
    this.containerWidth.set(val);
    this.activePresetId.set(null);
  }

  protected onMinPxChange(val: number): void {
    this.minPx.set(val);
    this.activePresetId.set(null);
  }

  protected onVwPartChange(val: number): void {
    this.vwPart.set(val);
    this.activePresetId.set(null);
  }

  protected onMaxPxChange(val: number): void {
    this.maxPx.set(val);
    this.activePresetId.set(null);
  }
}
