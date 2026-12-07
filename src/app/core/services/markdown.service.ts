import { Injectable, inject } from '@angular/core';
import { Marked, TokenizerAndRendererExtension } from 'marked';
import * as Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-scss';
import 'prismjs/components/prism-bash';
import { ComparisonItem } from '../../shared/components/comparison-matrix/comparison-matrix';
import { FlowDirection, FlowNode } from '../../shared/components/flow-diagram/flow-diagram';
import {
  ComponentShowcaseData,
  ShowcaseFile,
} from '../../shared/widgets/component-showcase-widget/component-showcase-widget';
import { ArticlesService } from './articles.service';

export interface DiagramSlotData {
  direction?: FlowDirection;
  nodes: FlowNode[];
  title?: string;
}

export interface CompareSlotData {
  items: ComparisonItem[];
  title?: string;
  columns?: 'auto' | 2 | 3;
}

export type MarkdownWidgetSlot =
  | {
      id: string;
      kind: 'diagram';
      data: DiagramSlotData;
    }
  | {
      id: string;
      kind: 'compare';
      data: CompareSlotData;
    }
  | {
      id: string;
      kind: 'widget';
      widgetId: string;
    }
  | {
      id: string;
      kind: 'component-showcase';
      data: ComponentShowcaseData;
    };

export interface MarkdownRenderResult {
  html: string;
  slots: MarkdownWidgetSlot[];
}

const LANG_LABELS: Record<string, string> = {
  typescript: 'TS',
  ts: 'TS',
  javascript: 'JS',
  js: 'JS',
  html: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  json: 'JSON',
  bash: 'BASH',
  text: 'CODE',
};

const COLLAPSE_LINE_THRESHOLD = 24;

type BadGoodVariant = 'bad' | 'good';

interface BadGoodSection {
  caption: string;
  code: string;
}

interface BadGoodPair {
  bad: BadGoodSection;
  good: BadGoodSection;
}

const BAD_GOOD_HEADER_PATTERN =
  /^\s*(?:\/\/|#|\/\*|<!--)\s*(ПЛОХО|ХОРОШО)(?=$|[\s:(\-–—*/])(.*)$/;

function extractBadGoodCaption(rawTail: string): string {
  let caption = rawTail.replace(/(?:\*\/|-->)\s*$/, '').trim();
  caption = caption.replace(/^[:\-–—]\s*/, '').trim();
  if (caption.startsWith('(') && caption.endsWith(')')) {
    caption = caption.slice(1, -1).trim();
  }
  return caption;
}

function trimBlankEdgeLines(lines: string[]): string {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') {
    start++;
  }
  while (end > start && lines[end - 1].trim() === '') {
    end--;
  }
  return lines.slice(start, end).join('\n');
}

function parseSingleBadGoodSection(
  text: string,
): { variant: BadGoodVariant; caption: string; code: string } | null {
  const lines = text.split(/\r?\n/);
  let markerIndex = -1;
  let variant: BadGoodVariant | null = null;
  let caption = '';

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '') {
      continue;
    }
    const match = BAD_GOOD_HEADER_PATTERN.exec(lines[i]);
    if (!match) {
      return null;
    }
    markerIndex = i;
    variant = match[1] === 'ПЛОХО' ? 'bad' : 'good';
    caption = extractBadGoodCaption(match[2] ?? '');
    break;
  }

  if (markerIndex === -1 || !variant) {
    return null;
  }

  for (let i = markerIndex + 1; i < lines.length; i++) {
    if (BAD_GOOD_HEADER_PATTERN.test(lines[i])) {
      return null;
    }
  }

  const code = trimBlankEdgeLines(lines.slice(markerIndex + 1));
  if (!code) {
    return null;
  }

  return { variant, caption, code };
}

function parseBadGoodSections(text: string): BadGoodPair | null {
  const lines = text.split(/\r?\n/);
  const markers: Array<{ index: number; variant: BadGoodVariant; caption: string }> = [];

  for (let i = 0; i < lines.length; i++) {
    const match = BAD_GOOD_HEADER_PATTERN.exec(lines[i]);
    if (!match) {
      continue;
    }
    markers.push({
      index: i,
      variant: match[1] === 'ПЛОХО' ? 'bad' : 'good',
      caption: extractBadGoodCaption(match[2] ?? ''),
    });
  }

  if (markers.length !== 2 || markers[0].variant === markers[1].variant) {
    return null;
  }

  // Require no stray code before the first marker so nothing is silently dropped.
  for (let i = 0; i < markers[0].index; i++) {
    if (lines[i].trim() !== '') {
      return null;
    }
  }

  const firstCode = trimBlankEdgeLines(lines.slice(markers[0].index + 1, markers[1].index));
  const secondCode = trimBlankEdgeLines(lines.slice(markers[1].index + 1));

  if (!firstCode || !secondCode) {
    return null;
  }

  const firstSection: BadGoodSection = { caption: markers[0].caption, code: firstCode };
  const secondSection: BadGoodSection = { caption: markers[1].caption, code: secondCode };

  return markers[0].variant === 'bad'
    ? { bad: firstSection, good: secondSection }
    : { bad: secondSection, good: firstSection };
}

function renderCodeBlockHtml(options: {
  text: string;
  rawLang: string;
  variant?: BadGoodVariant;
  caption?: string;
}): string {
  const { text, rawLang, variant, caption } = options;
  const prismLang = rawLang === 'html' ? 'markup' : rawLang;
  const badge = LANG_LABELS[rawLang] || rawLang.toUpperCase();
  const lineCount = text.split(/\r?\n/).length;
  const isCollapsible = lineCount > COLLAPSE_LINE_THRESHOLD;

  const grammar = Prism.languages[prismLang];
  const highlightedCode = grammar
    ? Prism.highlight(text, grammar, prismLang)
    : escapeHtml(text);

  const collapseButton = isCollapsible
    ? `<button type="button" class="code-collapse-btn" data-code-toggle aria-expanded="true">Свернуть</button>`
    : '';

  const variantClass = variant ? ` code-block--${variant}` : '';
  const variantBadge = variant
    ? `<span class="bad-good-badge bad-good-badge--${variant}">${variant === 'bad' ? 'Плохо' : 'Хорошо'}</span>`
    : '';
  const captionHtml = caption
    ? `<div class="bad-good-caption">${escapeHtml(caption)}</div>`
    : '';

  return `
        <div class="code-block${variantClass}">
          <div class="code-block-header">
            <div class="code-block-meta">
              ${variantBadge}
              <span class="code-lang-badge">${badge}</span>
              ${isCollapsible ? `<span class="code-line-count">${lineCount} строк</span>` : ''}
            </div>
            <div class="code-block-actions">
              ${collapseButton}
              <button
                type="button"
                class="copy-btn"
                data-code-copy
                aria-label="Скопировать код"
              >
                <span class="btn-text">Копировать</span>
                <svg class="icon" viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
                  <path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 010 1.5h-1.5a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-1.5a.75.75 0 011.5 0v1.5A1.75 1.75 0 019.25 16h-7.5A1.75 1.75 0 010 14.25v-7.5z"></path>
                  <path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0114.25 11h-7.5A1.75 1.75 0 015 9.25v-7.5zm1.75-.25a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-7.5a.25.25 0 00-.25-.25h-7.5z"></path>
                </svg>
              </button>
            </div>
          </div>
          ${captionHtml}
          <pre class="language-${prismLang}"><code class="language-${prismLang}">${highlightedCode}</code></pre>
        </div>
      `;
}

type CalloutVariant = 'note' | 'tip' | 'warning';

interface CalloutMatch {
  variant: CalloutVariant;
  title: string;
  bodyHtml: string;
}

const CALLOUT_PREFIX_PATTERN =
  /^\s*<p>(?:\s*<strong>)?\s*(?:\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]|(Важно|Примечание|Подводные камни|Внимание|Осторожно|Совет|Рекомендация)(?:\s*<\/strong>)?\s*:)\s*(?:<\/strong>)?\s*(?:<br\s*\/?>)?\s*/i;

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function parseCallout(bodyHtml: string): CalloutMatch | null {
  const match = CALLOUT_PREFIX_PATTERN.exec(bodyHtml);
  if (!match) {
    return null;
  }

  const githubTag = match[1]?.toUpperCase();
  const ruTag = match[2];

  let variant: CalloutVariant = 'note';
  let title = 'Примечание';

  if (githubTag) {
    switch (githubTag) {
      case 'TIP':
        variant = 'tip';
        title = 'Совет';
        break;
      case 'WARNING':
      case 'CAUTION':
        variant = 'warning';
        title = githubTag === 'CAUTION' ? 'Осторожно' : 'Предупреждение';
        break;
      case 'IMPORTANT':
        variant = 'note';
        title = 'Важно';
        break;
      case 'NOTE':
      default:
        variant = 'note';
        title = 'Примечание';
        break;
    }
  } else if (ruTag) {
    const normalized = ruTag.toLowerCase();
    title = ruTag.charAt(0).toUpperCase() + ruTag.slice(1);
    if (normalized === 'совет' || normalized === 'рекомендация') {
      variant = 'tip';
    } else if (
      normalized === 'подводные камни' ||
      normalized === 'внимание' ||
      normalized === 'осторожно'
    ) {
      variant = 'warning';
    } else {
      variant = 'note';
    }
  }

  const stripped = bodyHtml.replace(CALLOUT_PREFIX_PATTERN, '<p>');
  const cleanedBody = stripped.replace(/^\s*<p>\s*<\/p>\s*/, '');

  return { variant, title, bodyHtml: cleanedBody };
}

function parseDiagramSlot(text: string): DiagramSlotData | null {
  try {
    const parsed = JSON.parse(text) as Partial<DiagramSlotData> | null;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.nodes)) {
      return null;
    }

    const direction: FlowDirection | undefined =
      parsed.direction === 'vertical' || parsed.direction === 'horizontal'
        ? parsed.direction
        : undefined;

    return {
      nodes: parsed.nodes,
      ...(direction ? { direction } : {}),
      ...(typeof parsed.title === 'string' && parsed.title ? { title: parsed.title } : {}),
    };
  } catch {
    return null;
  }
}

function parseCompareSlot(text: string): CompareSlotData | null {
  try {
    const parsed = JSON.parse(text) as Partial<CompareSlotData> | null;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.items)) {
      return null;
    }

    const columns: 'auto' | 2 | 3 | undefined =
      parsed.columns === 'auto' || parsed.columns === 2 || parsed.columns === 3
        ? parsed.columns
        : undefined;

    return {
      items: parsed.items,
      ...(typeof parsed.title === 'string' && parsed.title ? { title: parsed.title } : {}),
      ...(columns !== undefined ? { columns } : {}),
    };
  } catch {
    return null;
  }
}

function createWidgetExtension(
  nextSlotId: () => string,
  slots: MarkdownWidgetSlot[],
): TokenizerAndRendererExtension {
  return {
    name: 'widgetSlot',
    level: 'block',
    start(src: string) {
      return src.match(/^[ \t]*:::widget\b/m)?.index;
    },
    tokenizer(src: string) {
      const match = /^[ \t]*:::widget[ \t]+([a-zA-Z0-9_-]+)[ \t]*(?:\r?\n|$)/.exec(src);
      if (!match) {
        return undefined;
      }
      return {
        type: 'widgetSlot',
        raw: match[0],
        widgetId: match[1],
      };
    },
    renderer(token) {
      const widgetId = String((token as { widgetId?: string }).widgetId ?? '');
      const slotId = nextSlotId();
      slots.push({
        id: slotId,
        kind: 'widget',
        widgetId,
      });
      return `<div class="article-widget-slot" data-slot-id="${slotId}" data-widget-id="${escapeHtml(widgetId)}"></div>\n`;
    },
  };
}

const SHOWCASE_SECTION_REGEX =
  /(?:^|\n)(?:#{1,6}\s*)?(?:\d+\.\s*)?Файл\s+(логики|разметки|стилей)\s*:\s*`?([^\r\n`]+?)`?[ \t]*\r?\n```([a-zA-Z0-9_-]*)[ \t]*\r?\n([\s\S]*?)```(?=[ \t]*(?:\r?\n|$))/g;

function mapShowcaseTabLabel(kind: string, rawLang: string): string {
  const lowerKind = kind.toLowerCase();
  if (lowerKind === 'разметки') return 'HTML';
  if (lowerKind === 'стилей') return rawLang.toLowerCase() === 'scss' ? 'SCSS' : 'CSS';
  return 'TS';
}

function extractComponentShowcases(
  markdown: string,
  nextSlotId: () => string,
  slots: MarkdownWidgetSlot[],
): string {
  const matches = Array.from(markdown.matchAll(SHOWCASE_SECTION_REGEX));
  if (matches.length < 2) {
    return markdown;
  }

  let result = '';
  let cursor = 0;
  let i = 0;

  while (i < matches.length) {
    const group: RegExpMatchArray[] = [matches[i]];
    let j = i + 1;
    while (j < matches.length) {
      const prevEnd = (group[group.length - 1].index ?? 0) + group[group.length - 1][0].length;
      const nextStart = matches[j].index ?? 0;
      const between = markdown.slice(prevEnd, nextStart);
      if (between.trim() === '') {
        group.push(matches[j]);
        j++;
      } else {
        break;
      }
    }

    const firstStart = group[0].index ?? 0;
    const lastEnd = (group[group.length - 1].index ?? 0) + group[group.length - 1][0].length;

    if (group.length >= 2) {
      const files: ShowcaseFile[] = group.map((m) => {
        const kind = m[1];
        const filename = m[2].trim();
        const rawLang = (m[3] || (kind === 'разметки' ? 'html' : kind === 'стилей' ? 'css' : 'typescript')).toLowerCase();
        const code = m[4].replace(/\r?\n$/, '');
        return {
          tabLabel: mapShowcaseTabLabel(kind, rawLang),
          filename,
          lang: rawLang,
          code,
        };
      });

      const slotId = nextSlotId();
      slots.push({
        id: slotId,
        kind: 'component-showcase',
        data: { files },
      });

      result += markdown.slice(cursor, firstStart);
      result += `\n<div class="article-widget-slot" data-slot-id="${slotId}" data-slot-kind="component-showcase"></div>\n`;
      cursor = lastEnd;
    }

    i = j;
  }

  result += markdown.slice(cursor);
  return result;
}

@Injectable({
  providedIn: 'root',
})
export class MarkdownService {
  private readonly articlesService = inject(ArticlesService);

  render(markdown: string, articleNumber?: string): MarkdownRenderResult {
    let cleanMarkdown = markdown.replace(/^---[\s\S]*?---/, '');

    const articleIndex = this.articlesService.articleIndex();

    cleanMarkdown = cleanMarkdown.replace(/\[\[(.*?)\]\]/g, (_, content: string) => {
      const parts = content.split('|');
      const targetArticle = parts[0].trim();
      const displayText = parts[1] ? parts[1].trim() : targetArticle;

      const location = articleIndex.get(targetArticle);

      if (!location) {
        return `<span class="broken-link" title="Статья не найдена: ${targetArticle}">${displayText}</span>`;
      }

      const route = this.articlesService.buildArticleRoute(
        location.category,
        location.subcategory,
        location.name,
      );

      return `<a href="/${route}" data-article-route="/${route}">${displayText}</a>`;
    });

    if (articleNumber) {
      cleanMarkdown = cleanMarkdown.replace(/^# (.+)$/m, `# ${articleNumber}. $1`);
    }

    let slotCounter = 0;
    const slots: MarkdownWidgetSlot[] = [];
    const nextSlotId = (): string => `slot-${slotCounter++}`;

    cleanMarkdown = extractComponentShowcases(cleanMarkdown, nextSlotId, slots);

    const markedInstance = new Marked();
    markedInstance.use({
      extensions: [createWidgetExtension(nextSlotId, slots)],
    });

    const renderer = new markedInstance.Renderer();
    const defaultTable = renderer.table.bind(renderer);

    renderer.code = ({ text, lang }: { text: string; lang?: string }) => {
      const rawLang = (lang || 'text').toLowerCase();

      if (rawLang === 'diagram') {
        const diagramData = parseDiagramSlot(text);
        if (diagramData) {
          const slotId = nextSlotId();
          slots.push({ id: slotId, kind: 'diagram', data: diagramData });
          return `<div class="article-widget-slot" data-slot-id="${slotId}" data-slot-kind="diagram"></div>\n`;
        }
      }

      if (rawLang === 'compare') {
        const compareData = parseCompareSlot(text);
        if (compareData) {
          const slotId = nextSlotId();
          slots.push({ id: slotId, kind: 'compare', data: compareData });
          return `<div class="article-widget-slot" data-slot-id="${slotId}" data-slot-kind="compare"></div>\n`;
        }
      }

      const badGood = parseBadGoodSections(text);
      if (badGood) {
        const badCard = renderCodeBlockHtml({
          text: badGood.bad.code,
          rawLang,
          variant: 'bad',
          caption: badGood.bad.caption,
        });
        const goodCard = renderCodeBlockHtml({
          text: badGood.good.code,
          rawLang,
          variant: 'good',
          caption: badGood.good.caption,
        });
        return `<div class="bad-good-grid">${badCard}${goodCard}</div>\n`;
      }

      const singleBadGood = parseSingleBadGoodSection(text);
      if (singleBadGood) {
        return renderCodeBlockHtml({
          text: singleBadGood.code,
          rawLang,
          variant: singleBadGood.variant,
          caption: singleBadGood.caption,
        });
      }

      return renderCodeBlockHtml({ text, rawLang });
    };

    renderer.blockquote = function ({ tokens }) {
      const bodyHtml = this.parser.parse(tokens);
      const callout = parseCallout(bodyHtml);

      if (!callout) {
        return `<blockquote>${bodyHtml}</blockquote>\n`;
      }

      return `
        <blockquote class="callout callout-${callout.variant}">
          <div class="callout-title">${callout.title}</div>
          <div class="callout-body">${callout.bodyHtml}</div>
        </blockquote>
      `;
    };

    renderer.table = function (token) {
      return `<div class="table-wrapper">${defaultTable(token)}</div>\n`;
    };

    const html = markedInstance.parse(cleanMarkdown, { renderer, async: false }) as string;
    return { html, slots };
  }
}
