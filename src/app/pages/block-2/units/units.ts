import { Component } from '@angular/core';
import { EmRemSandbox } from './components/em-rem-sandbox/em-rem-sandbox';
import { ViewportSandbox } from './components/viewport-sandbox/viewport-sandbox';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

@Component({
  selector: 'app-units',
  standalone: true,
  imports: [EmRemSandbox, ViewportSandbox, CheatSheet, InfoBlock],
  templateUrl: './units.html',
  styleUrl: './units.scss',
})
export class Units {
  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'px',
      values: 'Абсолютная единица (пиксель)',
      description: 'Фиксированный размер, не зависит от настроек шрифта браузера. Подходит для тонких рамок и теней.',
      example: 'border: 1px solid currentColor;',
    },
    {
      property: 'rem',
      values: 'Относительно font-size корня <html>',
      description: 'Предсказуемо масштабируется от корневого шрифта (обычно 1rem = 16px). Стандарт для шрифтов и отступов.',
      example: 'font-size: 1.125rem;',
    },
    {
      property: 'em',
      values: 'Относительно шрифта родителя или элемента',
      description: 'В font-size берётся от родителя, в padding/margin/width — от собственного font-size элемента.',
      example: 'padding: 0.75em 1.25em;',
    },
    {
      property: '%',
      values: 'Процент от родительского блока',
      description: 'Задаёт долю от ширины или высоты родителя (для font-size — от шрифта родителя).',
      example: 'width: 50%;',
    },
    {
      property: 'vw / vh',
      values: '1% ширины / высоты окна браузера',
      description: 'Зависят от размеров viewport. На мобильных 100vh может перекрываться панелью адреса.',
      example: 'width: 100vw;',
    },
    {
      property: 'dvh / svh / lvh',
      values: 'Динамический / малый / большой viewport',
      description: 'Учитывают скрытие и появление мобильных панелей браузера; dvh пересчитывается при скролле.',
      example: 'min-height: 100dvh;',
    },
    {
      property: 'ch',
      values: 'Ширина глифа «0» текущего шрифта',
      description: 'Идеальна для ограничения длины строки в текстовых блоках (оптимально 60–65ch).',
      example: 'max-width: 65ch;',
    },
  ];
}
