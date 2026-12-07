import { Component, signal, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';

@Component({
  selector: 'app-box-model',
  standalone: true,
  imports: [NgStyle, Playground, PlaygroundSlider, PlaygroundToggle, InfoBlock, CheatSheet],
  templateUrl: './box-model.html',
  styleUrl: './box-model.scss',
})
export class BoxModel {
  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'box-sizing: border-box',
      values: 'рекомендуется глобально',
      description: 'Включает padding и border в заданные width и height: итоговый размер блока остаётся предсказуемым.',
      example: `*, *::before, *::after {\n  box-sizing: border-box;\n}`,
    },
    {
      property: 'box-sizing: content-box',
      values: 'по умолчанию в CSS',
      description: 'width и height задают только размер контента; padding и border прибавляются сверху.',
      example: `.legacy-box {\n  box-sizing: content-box;\n  width: 200px;\n  padding: 20px; /* итог: 240px */\n}`,
    },
    {
      property: 'padding',
      values: '1–4 значения (px, rem, %)',
      description: 'Внутренний отступ между контентом и рамкой (border). Фон элемента закрашивает область padding.',
      example: `.card {\n  padding: 1rem 1.5rem;\n}`,
    },
    {
      property: 'margin',
      values: 'отступ снаружи (может быть < 0)',
      description: 'Внешнее поле вокруг рамки, отодвигающее соседние элементы. Всегда остаётся прозрачным.',
      example: `.section {\n  margin: 2rem 0;\n}`,
    },
    {
      property: 'margin: 0 auto',
      values: 'центрирование блока',
      description: 'Центрирует блочный элемент с заданной шириной по горизонтали внутри родителя.',
      example: `.container {\n  max-width: 1200px;\n  margin: 0 auto;\n}`,
    },
    {
      property: 'Margin Collapsing',
      values: 'схлопывание отступов',
      description: 'Вертикальные margin соседних блоков объединяются в один отступ, равный большему из двух.',
      example: `/* 20px + 30px дадут 30px, а не 50px */\nh2 { margin-bottom: 20px; }\np { margin-top: 30px; }`,
    },
  ];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'border-box-card', label: 'Карточка border-box', description: 'Итоговый размер равен заданным 200x120px' },
    { id: 'content-box-overflow', label: 'content-box (раздувание)', description: 'padding и border прибавляются к 200px' },
    { id: 'spacious', label: 'Просторный блок', description: 'Увеличенные внутренние и внешние отступы' },
  ];

  protected readonly activePresetId = signal<string | null>('border-box-card');

  // Реактивное состояние модели параметров
  protected readonly boxSizing = signal<'content-box' | 'border-box'>('border-box');

  protected readonly widthValue = signal<number>(200);
  protected readonly widthUnit = signal<string>('px');

  protected readonly heightValue = signal<number>(120);
  protected readonly heightUnit = signal<string>('px');

  protected readonly paddingValue = signal<number>(20);
  protected readonly paddingUnit = signal<string>('px');

  protected readonly borderWidthValue = signal<number>(6);
  protected readonly borderWidthUnit = signal<string>('px');

  protected readonly marginValue = signal<number>(15);
  protected readonly marginUnit = signal<string>('px');

  // Перевод всех величин в пиксели для математических расчетов формулы
  protected readonly widthPx = computed(() => this.toPx(this.widthValue(), this.widthUnit(), 300));
  protected readonly heightPx = computed(() =>
    this.toPx(this.heightValue(), this.heightUnit(), 200),
  );
  protected readonly paddingPx = computed(() => this.toPx(this.paddingValue(), this.paddingUnit()));
  protected readonly borderPx = computed(() =>
    this.toPx(this.borderWidthValue(), this.borderWidthUnit()),
  );
  protected readonly marginPx = computed(() => this.toPx(this.marginValue(), this.marginUnit()));

  // Фактическая внешняя ширина элемента (занимаемое место в потоке)
  protected readonly totalWidth = computed(() => {
    const baseWidth = this.widthPx();
    if (this.boxSizing() === 'border-box') {
      return Math.round(baseWidth);
    }
    return Math.round(baseWidth + this.paddingPx() * 2 + this.borderPx() * 2);
  });

  // Фактическая внешняя высота элемента
  protected readonly totalHeight = computed(() => {
    const baseHeight = this.heightPx();
    if (this.boxSizing() === 'border-box') {
      return Math.round(baseHeight);
    }
    return Math.round(baseHeight + this.paddingPx() * 2 + this.borderPx() * 2);
  });

  // Реальный размер внутренней контентной области (после вычета отступов)
  protected readonly contentWidth = computed(() => {
    const baseWidth = this.widthPx();
    if (this.boxSizing() === 'content-box') {
      return Math.round(baseWidth);
    }
    const calculated = baseWidth - this.paddingPx() * 2 - this.borderPx() * 2;
    return Math.round(calculated > 0 ? calculated : 0);
  });

  protected readonly contentHeight = computed(() => {
    const baseHeight = this.heightPx();
    if (this.boxSizing() === 'content-box') {
      return Math.round(baseHeight);
    }
    const calculated = baseHeight - this.paddingPx() * 2 - this.borderPx() * 2;
    return Math.round(calculated > 0 ? calculated : 0);
  });

  // Стили для демонстрационного элемента
  protected readonly boxStyles = computed(() => ({
    'box-sizing': this.boxSizing(),
    width: `${this.widthValue()}${this.widthUnit()}`,
    height: `${this.heightValue()}${this.heightUnit()}`,
    padding: `${this.paddingValue()}${this.paddingUnit()}`,
    border: `${this.borderWidthValue()}${this.borderWidthUnit()} solid #1c7ed6`,
    margin: `${this.marginValue()}${this.marginUnit()}`,
  }));

  // Сгенерированный CSS-код шпаргалки
  protected readonly generatedCss = computed(() => {
    return `.box {
  box-sizing: ${this.boxSizing()};
  width: ${this.widthValue()}${this.widthUnit()};
  height: ${this.heightValue()}${this.heightUnit()};
  padding: ${this.paddingValue()}${this.paddingUnit()};
  border: ${this.borderWidthValue()}${this.borderWidthUnit()} solid #1c7ed6;
  margin: ${this.marginValue()}${this.marginUnit()};
}`;
  });

  private toPx(value: number, unit: string, parentSize: number = 300): number {
    if (unit === 'rem' || unit === 'em') {
      return value * 16;
    }
    if (unit === '%') {
      return (value / 100) * parentSize;
    }
    return value;
  }

  protected applyPreset(presetId: string): void {
    this.activePresetId.set(presetId);
    if (presetId === 'border-box-card') {
      this.boxSizing.set('border-box');
      this.widthValue.set(200);
      this.widthUnit.set('px');
      this.heightValue.set(120);
      this.heightUnit.set('px');
      this.paddingValue.set(20);
      this.paddingUnit.set('px');
      this.borderWidthValue.set(6);
      this.borderWidthUnit.set('px');
      this.marginValue.set(15);
      this.marginUnit.set('px');
    } else if (presetId === 'content-box-overflow') {
      this.boxSizing.set('content-box');
      this.widthValue.set(200);
      this.widthUnit.set('px');
      this.heightValue.set(120);
      this.heightUnit.set('px');
      this.paddingValue.set(24);
      this.paddingUnit.set('px');
      this.borderWidthValue.set(8);
      this.borderWidthUnit.set('px');
      this.marginValue.set(12);
      this.marginUnit.set('px');
    } else if (presetId === 'spacious') {
      this.boxSizing.set('border-box');
      this.widthValue.set(260);
      this.widthUnit.set('px');
      this.heightValue.set(150);
      this.heightUnit.set('px');
      this.paddingValue.set(32);
      this.paddingUnit.set('px');
      this.borderWidthValue.set(4);
      this.borderWidthUnit.set('px');
      this.marginValue.set(24);
      this.marginUnit.set('px');
    }
  }

  protected resetPlayground(): void {
    this.applyPreset('border-box-card');
  }
}
