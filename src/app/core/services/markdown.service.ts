import { Injectable, inject } from '@angular/core';
import { marked } from 'marked';
import * as Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-scss';
import 'prismjs/components/prism-bash';
import { ArticlesService } from './articles.service';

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

@Injectable({
  providedIn: 'root',
})
export class MarkdownService {
  private readonly articlesService = inject(ArticlesService);

  render(markdown: string, articleNumber?: string): string {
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

    const renderer = new marked.Renderer();
    const defaultTable = renderer.table.bind(renderer);

    renderer.code = ({ text, lang }: { text: string; lang?: string }) => {
      const rawLang = (lang || 'text').toLowerCase();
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

      return `
        <div class="code-block">
          <div class="code-block-header">
            <div class="code-block-meta">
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
          <pre class="language-${prismLang}"><code class="language-${prismLang}">${highlightedCode}</code></pre>
        </div>
      `;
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

    return marked.parse(cleanMarkdown, { renderer, async: false }) as string;
  }
}
