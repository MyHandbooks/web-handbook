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

    renderer.code = ({ text, lang }: { text: string; lang?: string }) => {
      const rawLang = (lang || 'text').toLowerCase();
      const prismLang = rawLang === 'html' ? 'markup' : rawLang;
      const badge = LANG_LABELS[rawLang] || rawLang.toUpperCase();

      const grammar = Prism.languages[prismLang];
      const highlightedCode = grammar
        ? Prism.highlight(text, grammar, prismLang)
        : text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      return `
        <details class="code-details" open>
          <summary class="code-summary">
            <div class="code-summary-left">
              <span class="code-lang-badge">${badge}</span>
              <span class="code-summary-title">Код (${badge})</span>
            </div>
            <div class="code-toggle-wrapper">
              <span class="code-text-collapsed">Развернуть</span>
              <span class="code-text-expanded">Свернуть</span>
              <svg class="code-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </summary>
          <pre class="language-${prismLang}"><code class="language-${prismLang}">${highlightedCode}</code></pre>
        </details>
      `;
    };

    return marked.parse(cleanMarkdown, { renderer, async: false }) as string;
  }
}
