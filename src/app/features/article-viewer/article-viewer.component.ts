import {
  Component,
  ComponentRef,
  ElementRef,
  EnvironmentInjector,
  OnDestroy,
  ViewContainerRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DomSanitizer, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ArticlesService } from '../../core/services/articles.service';
import { MarkdownService, MarkdownWidgetSlot } from '../../core/services/markdown.service';
import { ComparisonMatrixComponent } from '../../shared/components/comparison-matrix/comparison-matrix';
import { FlowDiagramComponent } from '../../shared/components/flow-diagram/flow-diagram';
import { ComponentShowcaseWidget } from '../../shared/widgets/component-showcase-widget/component-showcase-widget';
import { WIDGET_REGISTRY } from '../../shared/widgets/widget-registry';

const SITE_TITLE = 'Web Handbook';
const COPY_ICON_PATH =
  '<path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 010 1.5h-1.5a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-1.5a.75.75 0 011.5 0v1.5A1.75 1.75 0 019.25 16h-7.5A1.75 1.75 0 010 14.25v-7.5z"></path><path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0114.25 11h-7.5A1.75 1.75 0 015 9.25v-7.5zm1.75-.25a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-7.5a.25.25 0 00-.25-.25h-7.5z"></path>';
const CHECK_ICON_PATH =
  '<path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 111.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z"></path>';

@Component({
  selector: 'app-article-viewer',
  standalone: true,
  templateUrl: './article-viewer.component.html',
  styleUrl: './article-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleViewerComponent implements OnDestroy {
  readonly category = input.required<string>();
  readonly subcategory = input.required<string>();
  readonly article = input.required<string>();

  private readonly articlesService = inject(ArticlesService);
  private readonly markdownService = inject(MarkdownService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly titleService = inject(Title);
  private readonly router = inject(Router);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly environmentInjector = inject(EnvironmentInjector);

  private readonly articleRoot = viewChild<ElementRef<HTMLElement>>('articleRoot');

  readonly htmlContent = signal<string>('');
  readonly widgetSlots = signal<MarkdownWidgetSlot[]>([]);
  readonly trustedHtml = computed(() =>
    this.sanitizer.bypassSecurityTrustHtml(this.htmlContent()),
  );
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  private readonly copyResetTimers = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>();
  private mountedWidgetRefs: ComponentRef<unknown>[] = [];
  private mountGeneration = 0;

  constructor() {
    effect(async () => {
      const catSlug = this.category();
      const subSlug = this.subcategory();
      const artSlug = this.article();

      if (!catSlug || !subSlug || !artSlug) return;

      if (this.articlesService.isLoading()) {
        return;
      }

      this.destroyMountedWidgets();
      this.widgetSlots.set([]);
      this.htmlContent.set('');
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
        this.widgetSlots.set(rendered.slots);
        this.htmlContent.set(rendered.html);
        this.titleService.setTitle(`${location.name} — ${SITE_TITLE}`);
      } catch {
        this.widgetSlots.set([]);
        this.htmlContent.set('');
        this.errorMessage.set(`Не удалось загрузить статью "${location.name}".`);
        this.titleService.setTitle(SITE_TITLE);
      } finally {
        this.isLoading.set(false);
      }
    });

    afterRenderEffect(() => {
      const root = this.articleRoot()?.nativeElement;
      const slots = this.widgetSlots();
      const loading = this.isLoading();
      this.htmlContent();

      this.destroyMountedWidgets();

      if (loading || !root || slots.length === 0) {
        return;
      }

      const generation = this.mountGeneration;
      void this.mountSlots(root, slots, generation);
    });
  }

  ngOnDestroy(): void {
    this.destroyMountedWidgets();
  }

  private destroyMountedWidgets(): void {
    this.mountGeneration++;
    for (const ref of this.mountedWidgetRefs) {
      ref.destroy();
    }
    this.mountedWidgetRefs = [];
  }

  private async mountSlots(
    root: HTMLElement,
    slots: MarkdownWidgetSlot[],
    generation: number,
  ): Promise<void> {
    for (const slot of slots) {
      if (generation !== this.mountGeneration) {
        return;
      }

      const placeholder = root.querySelector(`[data-slot-id="${slot.id}"]`);
      if (!placeholder) {
        continue;
      }

      if (slot.kind === 'diagram') {
        const ref = this.viewContainerRef.createComponent(FlowDiagramComponent, {
          environmentInjector: this.environmentInjector,
        });
        ref.setInput('nodes', slot.data.nodes);
        if (slot.data.direction) {
          ref.setInput('direction', slot.data.direction);
        }
        if (slot.data.title) {
          ref.setInput('title', slot.data.title);
        }
        placeholder.replaceChildren(ref.location.nativeElement);
        ref.changeDetectorRef.detectChanges();
        this.mountedWidgetRefs.push(ref);
        continue;
      }

      if (slot.kind === 'compare') {
        const ref = this.viewContainerRef.createComponent(ComparisonMatrixComponent, {
          environmentInjector: this.environmentInjector,
        });
        ref.setInput('items', slot.data.items);
        if (slot.data.title) {
          ref.setInput('title', slot.data.title);
        }
        if (slot.data.columns !== undefined) {
          ref.setInput('columns', slot.data.columns);
        }
        placeholder.replaceChildren(ref.location.nativeElement);
        ref.changeDetectorRef.detectChanges();
        this.mountedWidgetRefs.push(ref);
        continue;
      }

      if (slot.kind === 'component-showcase') {
        const ref = this.viewContainerRef.createComponent(ComponentShowcaseWidget, {
          environmentInjector: this.environmentInjector,
        });
        ref.setInput('data', slot.data);
        placeholder.replaceChildren(ref.location.nativeElement);
        ref.changeDetectorRef.detectChanges();
        this.mountedWidgetRefs.push(ref);
        continue;
      }

      const loader = WIDGET_REGISTRY[slot.widgetId];
      if (!loader) {
        continue;
      }

      try {
        const componentType = await loader();
        if (generation !== this.mountGeneration) {
          return;
        }
        const ref = this.viewContainerRef.createComponent(componentType, {
          environmentInjector: this.environmentInjector,
        });
        placeholder.replaceChildren(ref.location.nativeElement);
        ref.changeDetectorRef.detectChanges();
        this.mountedWidgetRefs.push(ref);
      } catch {
        // Keep placeholder empty if lazy widget fails to load
      }
    }
  }

  protected onContentClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const copyBtn = target.closest('button[data-code-copy]') as HTMLButtonElement | null;
    if (copyBtn) {
      this.handleCodeCopy(copyBtn);
      return;
    }

    const toggleBtn = target.closest('button[data-code-toggle]') as HTMLButtonElement | null;
    if (toggleBtn) {
      this.handleCodeToggle(toggleBtn);
      return;
    }

    const link = target.closest('a[data-article-route]') as HTMLAnchorElement | null;
    if (!link) return;

    const route = link.getAttribute('data-article-route');
    if (route) {
      event.preventDefault();
      this.router.navigateByUrl(route);
    }
  }

  private async handleCodeCopy(button: HTMLButtonElement): Promise<void> {
    const codeBlock = button.closest('.code-block');
    const codeText = codeBlock?.querySelector('pre code')?.textContent ?? '';
    if (!codeText) return;

    try {
      await navigator.clipboard.writeText(codeText);
      this.setCopyButtonState(button, true);

      const previousTimer = this.copyResetTimers.get(button);
      if (previousTimer) {
        clearTimeout(previousTimer);
      }

      const timer = setTimeout(() => {
        this.setCopyButtonState(button, false);
        this.copyResetTimers.delete(button);
      }, 2000);

      this.copyResetTimers.set(button, timer);
    } catch {
      // Clipboard API may be unavailable in non-secure contexts
    }
  }

  private setCopyButtonState(button: HTMLButtonElement, copied: boolean): void {
    button.classList.toggle('copied', copied);
    button.setAttribute('aria-label', copied ? 'Скопировано' : 'Скопировать код');

    const textEl = button.querySelector('.btn-text');
    if (textEl) {
      textEl.textContent = copied ? 'Скопировано' : 'Копировать';
    }

    const iconEl = button.querySelector('svg.icon');
    if (iconEl) {
      iconEl.innerHTML = copied ? CHECK_ICON_PATH : COPY_ICON_PATH;
    }
  }

  private handleCodeToggle(button: HTMLButtonElement): void {
    const codeBlock = button.closest('.code-block');
    if (!codeBlock) return;

    const collapsed = codeBlock.classList.toggle('collapsed');
    button.setAttribute('aria-expanded', String(!collapsed));
    button.textContent = collapsed ? 'Развернуть' : 'Свернуть';
  }
}
