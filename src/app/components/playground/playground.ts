import { Component, input, model, output } from '@angular/core';
import { BrowserMockup } from './components/browser-mockup/browser-mockup';
import { CodeBlock } from '../code-block/code-block';

export interface PlaygroundPreset {
  id: string;
  label: string;
  description?: string;
}

@Component({
  selector: 'app-playground',
  standalone: true,
  imports: [BrowserMockup, CodeBlock],
  templateUrl: './playground.html',
  styleUrl: './playground.scss',
})
export class Playground {
  visibleControls = input<string[]>([]);
  theme = input<'primary' | 'accent' | 'success' | 'warning' | 'teal' | 'neutral'>('primary');
  browserAddress = input<string>('localhost:4200');

  viewportWidth = model<number | null>(null);
  viewportHeight = model<number | null>(null);

  parentPercent = model<number>(80);
  parentHeight = model<number>(160);
  rootFontSize = model<number>(16);
  parentFontSize = model<number>(20);

  code = input.required<string>();

  presets = input<PlaygroundPreset[]>([]);
  activePresetId = input<string | null>(null);
  showReset = input<boolean>(false);

  presetSelect = output<string>();
  reset = output<void>();
}
