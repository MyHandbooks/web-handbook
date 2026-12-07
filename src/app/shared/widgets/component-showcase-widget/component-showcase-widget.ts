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
import { BrowserMockup } from '../../../components/playground/components/browser-mockup/browser-mockup';
import { ThemeService } from '../../../services/theme.service';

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

function extractSignalDefaults(tsCode: string): Record<string, string> {
  const map: Record<string, string> = {};
  const signalRegex =
    /(?:readonly\s+)?(\w+)\s*=\s*signal(?:<[^>]+>)?\(\s*(['"`])([\s\S]*?)\2\s*\)/g;
  let match: RegExpExecArray | null;
  while ((match = signalRegex.exec(tsCode)) !== null) {
    map[match[1]] = match[3];
  }

  const numBoolRegex =
    /(?:readonly\s+)?(\w+)\s*=\s*signal(?:<[^>]+>)?\(\s*(true|false|\d+(?:\.\d+)?)\s*\)/g;
  while ((match = numBoolRegex.exec(tsCode)) !== null) {
    map[match[1]] = match[2];
  }

  return map;
}

function stripControlFlowDirectives(html: string): string {
  // Remove @if (...), @else if (...), @else, @for (...), @empty, @switch (...), @case (...), @default blocks cleanly
  let out = html.replace(
    /@(?:if|else\s+if|for|switch|case)\s*\((?:[^()]*|\([^()]*\))*\)\s*\{/g,
    '',
  );
  out = out.replace(/@(?:else|empty|default)\s*\{/g, '');
  out = out.replace(/^\s*\}\s*$/gm, '');
  return out;
}

function renderAngularTemplatePreview(htmlCode: string, tsCode: string): string {
  const defaults = extractSignalDefaults(tsCode);
  let out = stripControlFlowDirectives(htmlCode);

  // Replace {{ expr }} interpolations with extracted defaults or readable placeholder
  out = out.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, rawExpr: string) => {
    const expr = rawExpr.split('|')[0].trim();
    const fnMatch = /^(\w+)\(\)$/.exec(expr);
    if (fnMatch && defaults[fnMatch[1]] !== undefined) {
      return escapeHtml(defaults[fnMatch[1]]);
    }
    if (defaults[expr] !== undefined) {
      return escapeHtml(defaults[expr]);
    }
    const lower = expr.toLowerCase();
    if (lower.includes('title')) return 'Заголовок компонента';
    if (lower.includes('name')) return 'Элемент списка';
    if (lower.includes('date') || lower.includes('updated')) return '12:30:00';
    if (lower.includes('count')) return '3';
    if (lower.includes('error')) return 'Пример сообщения об ошибке';
    if (lower.includes('success')) return 'Операция выполнена успешно';
    if (lower.includes('id')) return 'session-42';
    return escapeHtml(expr);
  });

  // Remove Angular event/property binding attributes so native HTML looks clean
  out = out.replace(/\s+\[[^\]]+\]="[^"]*"/g, '');
  out = out.replace(/\s+\([^)]+\)="[^"]*"/g, '');
  out = out.replace(/\s+\*\w+="[^"]*"/g, '');
  out = out.replace(/\s+#\w+(?:="[^"]*")?/g, '');

  return out;
}

@Component({
  selector: 'app-component-showcase-widget',
  standalone: true,
  imports: [BrowserMockup],
  templateUrl: './component-showcase-widget.html',
  styleUrl: './component-showcase-widget.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentShowcaseWidget {
  readonly data = input.required<ComponentShowcaseData>();

  private readonly sanitizer = inject(DomSanitizer);
  private readonly themeService = inject(ThemeService);

  protected readonly selectedTab = signal<string | null>(null);
  protected readonly copied = signal<boolean>(false);

  protected readonly hasPreview = computed(() =>
    this.data().files.some((f) => f.lang === 'html'),
  );

  protected readonly effectiveTab = computed(() => {
    const current = this.selectedTab();
    if (current === 'preview' && this.hasPreview()) {
      return 'preview';
    }
    if (current && this.data().files.some((f) => f.tabLabel === current)) {
      return current;
    }
    return this.data().files[0]?.tabLabel ?? 'TS';
  });

  protected readonly activeFile = computed<ShowcaseFile | null>(() => {
    const tab = this.effectiveTab();
    if (tab === 'preview') return null;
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

  protected readonly previewSrcdoc = computed<string>(() => {
    const files = this.data().files;
    const tsFile = files.find((f) => f.lang === 'typescript' || f.lang === 'ts');
    const htmlFile = files.find((f) => f.lang === 'html');
    const styleFile = files.find((f) => f.lang === 'css' || f.lang === 'scss');

    const bodyHtml = renderAngularTemplatePreview(htmlFile?.code ?? '', tsFile?.code ?? '');
    const rawCss = styleFile?.code ?? '';
    const isDark = this.themeService.resolvedTheme() === 'dark';

    const themeVars = isDark
      ? `
        --bg: #1f1f1f;
        --bg-secondary: #252526;
        --bg-primary: #1f1f1f;
        --surface: #252526;
        --text: #e2e8f0;
        --text-primary: #e2e8f0;
        --text-secondary: #94a3b8;
        --border: #3c3c3c;
        --primary: #3b82f6;
      `
      : `
        --bg: #ffffff;
        --bg-secondary: #f8fafc;
        --bg-primary: #ffffff;
        --surface: #ffffff;
        --text: #0f172a;
        --text-primary: #0f172a;
        --text-secondary: #475569;
        --border: #cbd5e1;
        --primary: #2563eb;
      `;

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  :root { color-scheme: ${isDark ? 'dark' : 'light'}; ${themeVars} }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    min-height: 100%;
    background-color: var(--bg);
    color: var(--text);
  }
  body {
    padding: 16px;
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }
  button {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--primary);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  input, select, textarea {
    padding: 6px 10px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--bg-secondary);
    color: var(--text);
    font-size: 13px;
  }
  ${rawCss}
</style>
</head>
<body>${bodyHtml}</body>
</html>`;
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
