import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

@Component({
  selector: 'app-position',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    CheatSheet,
    InfoBlock,
  ],
  templateUrl: './position.html',
  styleUrl: './position.scss',
})
export class Position {
  // Режим позиционирования целевого элемента
  protected readonly positionMode = signal<'static' | 'relative' | 'absolute' | 'fixed' | 'sticky'>(
    'relative',
  );

  // Тип позиционирования родительского элемента (важно для демонстрации absolute)
  protected readonly parentPositioned = signal<boolean>(true);

  // Координаты смещения
  protected readonly topVal = signal<number>(20);
  protected readonly leftVal = signal<number>(20);

  // Индекс наложения
  protected readonly zIndexVal = signal<number>(2);

  // Показывать ли текст-заполнитель в родителе для симуляции прокрутки (нужно для sticky)
  protected readonly enableScroll = computed(() => this.positionMode() === 'sticky');

  // Доступные режимы позиционирования для переключателя
  protected readonly positionOptions = ['static', 'relative', 'absolute', 'fixed', 'sticky'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'relative-shift', label: 'Сдвиг (relative)' },
    { id: 'absolute-badge', label: 'Бейдж (absolute)' },
    { id: 'sticky-header', label: 'Липкий блок (sticky)' },
    { id: 'fixed-overlay', label: 'Поверх окна (fixed)' },
  ];

  protected readonly activePresetId = computed<string | null>(() => {
    const mode = this.positionMode();
    const top = this.topVal();
    const left = this.leftVal();
    const z = this.zIndexVal();
    const parentPos = this.parentPositioned();

    if (mode === 'relative' && top === 20 && left === 20 && z === 2) return 'relative-shift';
    if (mode === 'absolute' && parentPos && top === 12 && left === 160 && z === 5) {
      return 'absolute-badge';
    }
    if (mode === 'sticky' && top === 0 && left === 0 && z === 3) return 'sticky-header';
    if (mode === 'fixed' && top === 80 && left === 80 && z === 10) return 'fixed-overlay';
    return null;
  });

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'position: static',
      values: 'по умолчанию',
      description: 'Элемент в нормальном потоке, top/left/z-index игнорируются',
      example: 'position: static;',
    },
    {
      property: 'position: relative',
      values: 'сдвиг в потоке',
      description: 'Смещается относительно своего места, сохраняя исходное пространство',
      example: 'position: relative;\ntop: 10px;\nleft: 20px;',
    },
    {
      property: 'position: absolute',
      values: 'вне потока',
      description: 'Позиционируется относительно ближайшего предка с position != static',
      example: 'position: absolute;\ntop: 12px;\nright: 12px;',
    },
    {
      property: 'position: fixed',
      values: 'относительно viewport',
      description: 'Фиксируется относительно окна браузера и не сдвигается при скролле',
      example: 'position: fixed;\nbottom: 20px;\nright: 20px;',
    },
    {
      property: 'position: sticky',
      values: 'гибридный режим',
      description: 'Ведет себя как relative до порога скролла, затем прилипает внутри родителя',
      example: 'position: sticky;\ntop: 0;',
    },
    {
      property: 'inset',
      values: '<length> | <percentage> | auto',
      description: 'Сокращение для top, right, bottom, left одновременно',
      example: 'inset: 0;',
    },
    {
      property: 'z-index',
      values: 'auto | <integer>',
      description: 'Порядок наложения по оси Z (работает при position != static)',
      example: 'z-index: 10;',
    },
  ];

  protected applyPreset(presetId: string): void {
    switch (presetId) {
      case 'relative-shift':
        this.reset();
        break;
      case 'absolute-badge':
        this.positionMode.set('absolute');
        this.parentPositioned.set(true);
        this.topVal.set(12);
        this.leftVal.set(160);
        this.zIndexVal.set(5);
        break;
      case 'sticky-header':
        this.positionMode.set('sticky');
        this.parentPositioned.set(true);
        this.topVal.set(0);
        this.leftVal.set(0);
        this.zIndexVal.set(3);
        break;
      case 'fixed-overlay':
        this.positionMode.set('fixed');
        this.parentPositioned.set(true);
        this.topVal.set(80);
        this.leftVal.set(80);
        this.zIndexVal.set(10);
        break;
    }
  }

  protected reset(): void {
    this.positionMode.set('relative');
    this.parentPositioned.set(true);
    this.topVal.set(20);
    this.leftVal.set(20);
    this.zIndexVal.set(2);
  }

  // Вычисляемый CSS-код для демонстрации в блоке кода
  protected readonly code = computed(() => {
    const mode = this.positionMode();
    const parentPos = this.parentPositioned() ? 'relative' : 'static';

    let positioningRules = '';
    if (mode !== 'static') {
      positioningRules = `\n  top: ${this.topVal()}px;\n  left: ${this.leftVal()}px;\n  z-index: ${this.zIndexVal()};`;
    }

    return `/* Окружение (Родительский блок) */
.parent-container {
  position: ${parentPos};
  overflow: auto; /* Позволяет скроллить */
}

/* Целевой элемент */
.target-box {
  position: ${mode};${positioningRules}
}`;
  });

  // Динамические инлайн-стили для интерактивного превью-контейнера (родителя)
  protected readonly parentStyles = computed(() => {
    return {
      position: this.parentPositioned() ? 'relative' : 'static',
      border: '2px dashed var(--gray-400)',
      'background-color': 'var(--surface-page)',
      'border-radius': '8px',
      width: '100%',
      height: '280px',
      'overflow-y': 'auto',
      padding: '15px',
      'box-sizing': 'border-box',
    };
  });

  // Динамические инлайн-стили для позиционируемого элемента
  protected readonly targetStyles = computed(() => {
    const mode = this.positionMode();
    const hasOffset = mode !== 'static';

    return {
      position: mode,
      top: hasOffset ? `${this.topVal()}px` : 'auto',
      left: hasOffset ? `${this.leftVal()}px` : 'auto',
      'z-index': hasOffset ? this.zIndexVal() : 'auto',
      'background-color': '#1c7ed6',
      color: '#ffffff',
      border: '2px solid #1565c0',
      'border-radius': '6px',
      width: '120px',
      height: '60px',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      'font-weight': '700',
      'box-shadow': '0 4px 6px rgba(0,0,0,0.1)',
      transition:
        mode === 'fixed' || mode === 'sticky' ? 'none' : 'top 0.1s ease-out, left 0.1s ease-out',
    };
  });
}
