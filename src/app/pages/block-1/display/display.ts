import { Component, signal, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';

@Component({
  selector: 'app-display',
  standalone: true,
  imports: [NgStyle, Playground, PlaygroundToggle, InfoBlock, CheatSheet],
  templateUrl: './display.html',
  styleUrl: './display.scss',
})
export class Display {
  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'display: block',
      values: 'div, p, h1..h6, section',
      description: 'Начинается с новой строки, растягивается на всю доступную ширину, принимает width/height и любые отступы.',
      example: `.card {\n  display: block;\n  width: 100%;\n}`,
    },
    {
      property: 'display: inline',
      values: 'span, a, strong, em',
      description: 'Идёт в строке текста; width, height и вертикальные margin игнорируются.',
      example: `.badge {\n  display: inline;\n  padding: 2px 6px;\n}`,
    },
    {
      property: 'display: inline-block',
      values: 'button, input, img',
      description: 'Располагается в строке, как inline, но уважает width, height и вертикальные отступы, как block.',
      example: `.pill {\n  display: inline-block;\n  padding: 0.5rem 1rem;\n}`,
    },
    {
      property: 'display: flow-root',
      values: 'новый BFC',
      description: 'Создаёт блочный контекст форматирования (BFC) без побочных эффектов overflow: hidden (не обрезает тени).',
      example: `.clearfix-modern {\n  display: flow-root;\n}`,
    },
    {
      property: 'display: none',
      values: 'удаление из потока',
      description: 'Полностью скрывает элемент и убирает его из раскладки: соседи занимают освободившееся место.',
      example: `.modal[hidden] {\n  display: none;\n}`,
    },
    {
      property: 'visibility: hidden',
      values: 'невидимость в потоке',
      description: 'Делает элемент невидимым, но сохраняет его физические размеры и место в макете.',
      example: `.placeholder {\n  visibility: hidden;\n}`,
    },
  ];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'block', label: 'block', description: 'Блочный элемент с переносом строки' },
    { id: 'inline', label: 'inline', description: 'Строчный элемент внутри текста' },
    { id: 'inline-block', label: 'inline-block', description: 'В строке с размерами блока' },
    { id: 'none', label: 'none', description: 'Удалён из потока документа' },
  ];

  protected readonly activePresetId = signal<string | null>('block');
  protected readonly displayMode = signal<'block' | 'inline' | 'inline-block' | 'none'>('block');
  protected readonly visibilityMode = signal<'visible' | 'hidden'>('visible');

  protected readonly targetStyles = computed(() => ({
    display: this.displayMode(),
    visibility: this.visibilityMode(),
  }));

  protected readonly generatedCss = computed(() => {
    const lines: string[] = [];
    lines.push(`.target-box {`);

    if (this.displayMode() === 'none') {
      lines.push(`  display: none;`);
    } else {
      lines.push(`  display: ${this.displayMode()};`);
      if (this.visibilityMode() === 'hidden') {
        lines.push(`  visibility: hidden;`);
      }
    }

    lines.push(`}`);
    return lines.join('\n');
  });

  protected applyPreset(presetId: string): void {
    if (presetId === 'block' || presetId === 'inline' || presetId === 'inline-block' || presetId === 'none') {
      this.activePresetId.set(presetId);
      this.displayMode.set(presetId);
      this.visibilityMode.set('visible');
    }
  }

  protected resetPlayground(): void {
    this.applyPreset('block');
  }
}
