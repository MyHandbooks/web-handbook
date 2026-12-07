import {
  Component,
  input,
  inject,
  signal,
  computed,
  effect,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DomSanitizer, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ArticlesService } from '../../core/services/articles.service';
import { MarkdownService } from '../../core/services/markdown.service';

const SITE_TITLE = 'Web Handbook';

@Component({
  selector: 'app-article-viewer',
  standalone: true,
  templateUrl: './article-viewer.component.html',
  styleUrl: './article-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleViewerComponent {
  readonly category = input.required<string>();
  readonly subcategory = input.required<string>();
  readonly article = input.required<string>();

  private readonly articlesService = inject(ArticlesService);
  private readonly markdownService = inject(MarkdownService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly titleService = inject(Title);
  private readonly router = inject(Router);

  readonly htmlContent = signal<string>('');
  readonly trustedHtml = computed(() =>
    this.sanitizer.bypassSecurityTrustHtml(this.htmlContent()),
  );
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    effect(async () => {
      const catSlug = this.category();
      const subSlug = this.subcategory();
      const artSlug = this.article();

      if (!catSlug || !subSlug || !artSlug) return;

      if (this.articlesService.isLoading()) {
        return;
      }

      this.isLoading.set(true);
      this.errorMessage.set(null);

      const location = this.articlesService.resolveArticleLocationBySlug(
        catSlug,
        subSlug,
        artSlug,
      );

      if (!location) {
        this.isLoading.set(false);
        this.errorMessage.set('Страница не найдена. Проверьте ссылку или выберите тему в меню.');
        this.titleService.setTitle(SITE_TITLE);
        return;
      }

      try {
        const markdown = await this.articlesService.getArticleMarkdown(
          location.category,
          location.subcategory,
          location.name,
        );

        const articleNumber = this.articlesService.calculateArticleNumber(
          location.category,
          location.subcategory,
          location.name,
        );

        const rendered = this.markdownService.render(markdown, articleNumber);
        this.htmlContent.set(rendered);
        this.titleService.setTitle(`${location.name} — ${SITE_TITLE}`);
      } catch {
        this.errorMessage.set(`Не удалось загрузить статью "${location.name}".`);
        this.titleService.setTitle(SITE_TITLE);
      } finally {
        this.isLoading.set(false);
      }
    });
  }

  protected onContentClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    const link = target?.closest('a[data-article-route]') as HTMLAnchorElement | null;
    if (!link) return;

    const route = link.getAttribute('data-article-route');
    if (route) {
      event.preventDefault();
      this.router.navigateByUrl(route);
    }
  }
}
