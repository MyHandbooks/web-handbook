import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { ColorSelector } from '../../../components/color-selector/color-selector';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

@Component({
  selector: 'app-borders-shadows',
  standalone: true,
  imports: [
    CommonModule,
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    ColorSelector,
    CheatSheet,
    InfoBlock,
  ],
  templateUrl: './borders-shadows.html',
  styleUrl: './borders-shadows.scss',
})
export class BordersShadows {
  protected readonly presets: PlaygroundPreset[] = [
    {
      id: 'soft-card',
      label: 'Soft Card',
      description: 'Мягкая тень и тонкая рамка со скруглением',
    },
    {
      id: 'focus-outline',
      label: 'Focus Outline',
      description: 'Доступный внешний контур со смещением outline-offset',
    },
    {
      id: 'inset-pressed',
      label: 'Inset Pressed',
      description: 'Эффект вдавленного блока через внутреннюю тень',
    },
    {
      id: 'pill-badge',
      label: 'Pill Badge',
      description: 'Сильное скругление углов в стиле бейджа-капсулы',
    },
  ];

  protected readonly activePresetId = signal<string | null>('soft-card');

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'border',
      values: '<width> <style> <color>',
      description: 'Физическая рамка элемента, входящая в его блочную модель.',
      example: 'border: 2px solid #1c7ed6;',
    },
    {
      property: 'border-radius',
      values: '<length> | <percentage>',
      description: 'Скругляет углы элемента (50% превращает квадрат в круг).',
      example: 'border-radius: 12px;',
    },
    {
      property: 'outline',
      values: '<width> <style> <color>',
      description: 'Внешний контур, который не занимает места и не сдвигает соседние блоки.',
      example: 'outline: 3px solid #f783ac;',
    },
    {
      property: 'outline-offset',
      values: '<length> (может быть отрицательным)',
      description: 'Задаёт зазор между границей элемента и его внешним контуром.',
      example: 'outline-offset: 4px;',
    },
    {
      property: 'box-shadow',
      values: 'x y blur spread color',
      description: 'Добавляет одну или несколько отбрасываемых теней к элементу.',
      example: 'box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);',
    },
    {
      property: 'inset',
      values: 'Ключевое слово в box-shadow',
      description: 'Переносит тень внутрь границ элемента для эффекта глубины или нажатия.',
      example: 'box-shadow: inset 0 4px 12px rgba(0, 0, 0, 0.2);',
    },
  ];

  // Параметры рамки (Border)
  protected readonly borderWidthVal = signal<number>(2);
  protected readonly borderWidthUnit = signal<string>('px');
  protected readonly borderStyle = signal<string>('solid');
  protected readonly borderColor = signal<string>('#1c7ed6');
  protected readonly borderRadiusVal = signal<number>(12);
  protected readonly borderRadiusUnit = signal<string>('px');

  // Параметры тени (Box Shadow)
  protected readonly shadowX = signal<number>(0);
  protected readonly shadowY = signal<number>(10);
  protected readonly shadowBlur = signal<number>(24);
  protected readonly shadowSpread = signal<number>(-4);
  protected readonly shadowColor = signal<string>('#000000');
  protected readonly shadowOpacity = signal<number>(20);
  protected readonly shadowPosition = signal<string>('Снаружи');
  protected readonly shadowPositionOptions = ['Снаружи', 'Внутри (inset)'];

  // Параметры контура (Outline)
  protected readonly outlineWidth = signal<number>(0);
  protected readonly outlineStyle = signal<string>('solid');
  protected readonly outlineColor = signal<string>('#f783ac');
  protected readonly outlineOffset = signal<number>(4);

  // Список стилей для рамок и контуров
  protected readonly borderStyles = ['solid', 'dashed', 'dotted', 'double', 'groove', 'none'];

  protected applyPreset(presetId: string): void {
    this.activePresetId.set(presetId);

    if (presetId === 'soft-card') {
      this.borderWidthVal.set(2);
      this.borderWidthUnit.set('px');
      this.borderStyle.set('solid');
      this.borderColor.set('#1c7ed6');
      this.borderRadiusVal.set(12);
      this.borderRadiusUnit.set('px');
      this.outlineWidth.set(0);
      this.shadowX.set(0);
      this.shadowY.set(10);
      this.shadowBlur.set(24);
      this.shadowSpread.set(-4);
      this.shadowOpacity.set(20);
      this.shadowPosition.set('Снаружи');
      return;
    }

    if (presetId === 'focus-outline') {
      this.borderWidthVal.set(2);
      this.borderWidthUnit.set('px');
      this.borderStyle.set('solid');
      this.borderColor.set('#1c7ed6');
      this.borderRadiusVal.set(12);
      this.borderRadiusUnit.set('px');
      this.outlineWidth.set(4);
      this.outlineStyle.set('solid');
      this.outlineColor.set('#f783ac');
      this.outlineOffset.set(5);
      this.shadowX.set(0);
      this.shadowY.set(6);
      this.shadowBlur.set(14);
      this.shadowSpread.set(0);
      this.shadowOpacity.set(15);
      this.shadowPosition.set('Снаружи');
      return;
    }

    if (presetId === 'inset-pressed') {
      this.borderWidthVal.set(1);
      this.borderWidthUnit.set('px');
      this.borderStyle.set('solid');
      this.borderColor.set('#495057');
      this.borderRadiusVal.set(14);
      this.borderRadiusUnit.set('px');
      this.outlineWidth.set(0);
      this.shadowX.set(0);
      this.shadowY.set(6);
      this.shadowBlur.set(16);
      this.shadowSpread.set(0);
      this.shadowOpacity.set(35);
      this.shadowPosition.set('Внутри (inset)');
      return;
    }

    if (presetId === 'pill-badge') {
      this.borderWidthVal.set(3);
      this.borderWidthUnit.set('px');
      this.borderStyle.set('dashed');
      this.borderColor.set('#0ca678');
      this.borderRadiusVal.set(50);
      this.borderRadiusUnit.set('%');
      this.outlineWidth.set(0);
      this.shadowX.set(0);
      this.shadowY.set(8);
      this.shadowBlur.set(18);
      this.shadowSpread.set(0);
      this.shadowOpacity.set(22);
      this.shadowPosition.set('Снаружи');
    }
  }

  protected resetPlayground(): void {
    this.applyPreset('soft-card');
  }

  private toRgba(hex: string, opacityPct: number): string {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) {
      return hex;
    }
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const alpha = +(opacityPct / 100).toFixed(2);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Вычисляемый CSS-код для демонстрации в песочнице
  protected readonly code = computed(() => {
    const border = `${this.borderWidthVal()}${this.borderWidthUnit()} ${this.borderStyle()} ${this.borderColor()}`;
    const radius = `${this.borderRadiusVal()}${this.borderRadiusUnit()}`;
    const insetStr = this.shadowPosition() === 'Внутри (inset)' ? ' inset' : '';
    const shadowClr = this.toRgba(this.shadowColor(), this.shadowOpacity());
    const shadow = `${this.shadowX()}px ${this.shadowY()}px ${this.shadowBlur()}px ${this.shadowSpread()}px ${shadowClr}${insetStr}`;
    const outline =
      this.outlineWidth() > 0
        ? `\n  outline: ${this.outlineWidth()}px ${this.outlineStyle()} ${this.outlineColor()};\n  outline-offset: ${this.outlineOffset()}px;`
        : '';

    return `.preview-box {
  background-color: var(--surface-elevated);
  border: ${border};
  border-radius: ${radius};
  box-shadow: ${shadow};${outline}
}`;
  });

  // Вычисляемые инлайн-стили для применения к интерактивному превью-элементу
  protected readonly previewStyles = computed(() => {
    const insetStr = this.shadowPosition() === 'Внутри (inset)' ? ' inset' : '';
    const shadowClr = this.toRgba(this.shadowColor(), this.shadowOpacity());
    return {
      border: `${this.borderWidthVal()}${this.borderWidthUnit()} ${this.borderStyle()} ${this.borderColor()}`,
      'border-radius': `${this.borderRadiusVal()}${this.borderRadiusUnit()}`,
      'box-shadow': `${this.shadowX()}px ${this.shadowY()}px ${this.shadowBlur()}px ${this.shadowSpread()}px ${shadowClr}${insetStr}`,
      outline:
        this.outlineWidth() > 0
          ? `${this.outlineWidth()}px ${this.outlineStyle()} ${this.outlineColor()}`
          : 'none',
      'outline-offset': `${this.outlineOffset()}px`,
      'background-color': 'var(--surface-elevated)',
      width: '180px',
      height: '180px',
      transition: 'all 0.15s ease-out',
    };
  });
}
