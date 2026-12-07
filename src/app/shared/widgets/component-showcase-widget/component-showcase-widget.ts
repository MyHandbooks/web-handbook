import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import * as Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-scss';

export interface ShowcaseFile {
  tabLabel: string;
  filename: string;
  lang: string;
  code: string;
}

export interface ComponentShowcaseData {
  files: ShowcaseFile[];
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

@Component({
  selector: 'app-component-showcase-widget',
  standalone: true,
  imports: [],
  templateUrl: './component-showcase-widget.html',
  styleUrl: './component-showcase-widget.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentShowcaseWidget {
  readonly data = input.required<ComponentShowcaseData>();

  private readonly sanitizer = inject(DomSanitizer);

  protected readonly selectedTab = signal<string | null>(null);
  protected readonly copied = signal<boolean>(false);

  protected readonly effectiveTab = computed(() => {
    const current = this.selectedTab();
    if (current && this.data().files.some((f) => f.tabLabel === current)) {
      return current;
    }
    return this.data().files[0]?.tabLabel ?? 'TS';
  });

  protected readonly activeFile = computed<ShowcaseFile | null>(() => {
    const tab = this.effectiveTab();
    return this.data().files.find((f) => f.tabLabel === tab) ?? null;
  });

  protected readonly highlightedCode = computed<SafeHtml>(() => {
    const file = this.activeFile();
    if (!file) return '';
    const prismLang = file.lang === 'html' ? 'markup' : file.lang;
    const grammar = Prism.languages[prismLang];
    const html = grammar
      ? Prism.highlight(file.code, grammar, prismLang)
      : escapeHtml(file.code);
    return this.sanitizer.bypassSecurityTrustHtml(html);
  });

  protected selectTab(tab: string): void {
    this.selectedTab.set(tab);
    this.copied.set(false);
  }

  protected copyActiveCode(): void {
    const file = this.activeFile();
    if (!file || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(file.code).then(
      () => {
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 1800);
      },
      () => undefined,
    );
  }
}
