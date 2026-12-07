import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ArticlesTree, ArticlesSummary, ArticleLocation } from '../models/handbook.model';
import type { HandbookTrack } from '../../configs/navigation';

const STRIP_CHARS = /[«»"'“”(),.:;!?№]/g;

export interface ArticleNavItem {
  id: number;
  name: string;
  route: string;
  category: string;
  subcategory: string;
  track: Exclude<HandbookTrack, 'css'>;
}

export interface ArticleSubcategoryGroup {
  name: string;
  items: ArticleNavItem[];
}

export interface ArticleSectionGroup {
  key: string;
  slug: string;
  title: string;
  subcategories: ArticleSubcategoryGroup[];
  items: ArticleNavItem[];
}

export interface ArticleNavContext {
  track: Exclude<HandbookTrack, 'css'>;
  current: ArticleNavItem;
  prev: ArticleNavItem | null;
  next: ArticleNavItem | null;
}

@Injectable({
  providedIn: 'root',
})
export class ArticlesService {
  private readonly http = inject(HttpClient);

  readonly articlesTree = signal<ArticlesTree>({});
  readonly summaries = signal<ArticlesSummary>({});
  readonly isLoading = signal<boolean>(true);
  readonly error = signal<string | null>(null);

  readonly articleIndex = computed<Map<string, ArticleLocation>>(() => {
    const tree = this.articlesTree();
    const index = new Map<string, ArticleLocation>();

    for (const category of Object.keys(tree)) {
      const subcategories = tree[category] || {};
      for (const subcategory of Object.keys(subcategories)) {
        const articles = subcategories[subcategory] || [];
        for (const name of articles) {
          index.set(name, { category, subcategory, name });
        }
      }
    }

    return index;
  });

  readonly routeMap = computed<Map<string, ArticleLocation>>(() => {
    const tree = this.articlesTree();
    const map = new Map<string, ArticleLocation>();

    for (const category of Object.keys(tree)) {
      const catSlug = this.slugify(category);
      const subcategories = tree[category] || {};

      for (const subcategory of Object.keys(subcategories)) {
        const subSlug = this.slugify(subcategory);
        const articles = subcategories[subcategory] || [];

        for (const name of articles) {
          const artSlug = this.slugify(name);
          const key = `${catSlug}/${subSlug}/${artSlug}`;
          map.set(key, { category, subcategory, name });
        }
      }
    }

    return map;
  });

  readonly flatItemsByTrack = computed<Record<Exclude<HandbookTrack, 'css'>, ArticleNavItem[]>>(
    () => {
      const tree = this.articlesTree();
      const result: Record<Exclude<HandbookTrack, 'css'>, ArticleNavItem[]> = {
        html: [],
        js: [],
        ts: [],
        angular: [],
      };

      for (const category of Object.keys(tree)) {
        const track = this.getTrackForCategory(category);
        const subcategories = tree[category] || {};
        for (const subcategory of Object.keys(subcategories)) {
          const articles = subcategories[subcategory] || [];
          for (const name of articles) {
            result[track].push({
              id: result[track].length + 1,
              name,
              route: this.buildArticleRoute(category, subcategory, name),
              category,
              subcategory,
              track,
            });
          }
        }
      }

      return result;
    },
  );

  constructor() {
    this.loadInitialData();
  }

  async loadInitialData(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const [tree, summary] = await Promise.all([
        firstValueFrom(this.http.get<ArticlesTree>('articles.json')),
        firstValueFrom(this.http.get<ArticlesSummary>('articles_summary.json')),
      ]);

      this.articlesTree.set(tree);
      this.summaries.set(summary);
    } catch {
      this.error.set('Не удалось загрузить реестр статей.');
    } finally {
      this.isLoading.set(false);
    }
  }

  getTrackForCategory(category: string): Exclude<HandbookTrack, 'css'> {
    const normalized = category.toLowerCase().trim();
    if (
      normalized === 'семантика и структура' ||
      normalized === 'формы и интерактив' ||
      normalized === 'доступность и производительность'
    ) {
      return 'html';
    }
    if (normalized === 'основы javascript') {
      return 'js';
    }
    if (normalized === 'типизация typescript') {
      return 'ts';
    }
    return 'angular';
  }

  formatCategoryTitle(category: string): string {
    if (!category) return '';
    return category.charAt(0).toUpperCase() + category.slice(1);
  }

  slugify(text: string): string {
    if (!text) return '';

    let result = text.toLowerCase().trim();
    result = result.replace(STRIP_CHARS, '');
    result = result.replace(/&/g, 'и');
    result = result.replace(/[\s_/\\]+/g, '-');
    result = result.replace(/[^a-zа-яё0-9-]+/gi, '');
    result = result.replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '');

    return result;
  }

  buildArticleRoute(category: string, subcategory: string, name: string): string {
    return `article/${this.slugify(category)}/${this.slugify(subcategory)}/${this.slugify(name)}`;
  }

  getSectionsForTrack(track: Exclude<HandbookTrack, 'css'>): ArticleSectionGroup[] {
    const tree = this.articlesTree();
    const sections: ArticleSectionGroup[] = [];
    let counter = 1;

    for (const category of Object.keys(tree)) {
      if (this.getTrackForCategory(category) !== track) continue;

      const subcategoriesObj = tree[category] || {};

      // Для JS и TS подкатегории становятся самостоятельными разделами
      if (track === 'js' || track === 'ts') {
        for (const subName of Object.keys(subcategoriesObj)) {
          const articles = subcategoriesObj[subName] || [];
          const items: ArticleNavItem[] = articles.map((name) => ({
            id: counter++,
            name,
            route: this.buildArticleRoute(category, subName, name),
            category,
            subcategory: subName,
            track,
          }));
          sections.push({
            key: `${track}-${this.slugify(subName)}`,
            slug: this.slugify(subName),
            title: subName,
            subcategories: [{ name: subName, items }],
            items,
          });
        }
        continue;
      }

      const subcategories: ArticleSubcategoryGroup[] = [];
      const flatItems: ArticleNavItem[] = [];

      for (const subName of Object.keys(subcategoriesObj)) {
        const articles = subcategoriesObj[subName] || [];
        const items: ArticleNavItem[] = articles.map((name) => ({
          id: counter++,
          name,
          route: this.buildArticleRoute(category, subName, name),
          category,
          subcategory: subName,
          track,
        }));
        subcategories.push({ name: subName, items });
        flatItems.push(...items);
      }

      const title = this.formatCategoryTitle(category);
      sections.push({
        key: `${track}-${this.slugify(category)}`,
        slug: this.slugify(category),
        title,
        subcategories,
        items: flatItems,
      });
    }

    return sections;
  }

  resolveArticleLocationBySlug(
    catSlug: string,
    subSlug: string,
    artSlug: string,
  ): ArticleLocation | null {
    const key = `${catSlug}/${subSlug}/${artSlug}`;
    return this.routeMap().get(key) || null;
  }

  resolveArticleByName(name: string): ArticleLocation | null {
    return this.articleIndex().get(name) || null;
  }

  getFirstArticleRouteForTrack(track: Exclude<HandbookTrack, 'css'>): string | null {
    const items = this.flatItemsByTrack()[track];
    return items.length > 0 ? items[0].route : null;
  }

  getArticleContext(
    catSlug: string,
    subSlug: string,
    artSlug: string,
  ): ArticleNavContext | null {
    const route = `article/${catSlug}/${subSlug}/${artSlug}`;
    const byTrack = this.flatItemsByTrack();

    for (const track of ['html', 'js', 'ts', 'angular'] as const) {
      const list = byTrack[track];
      const idx = list.findIndex((item) => item.route === route);
      if (idx !== -1) {
        return {
          track,
          current: list[idx],
          prev: idx > 0 ? list[idx - 1] : null,
          next: idx < list.length - 1 ? list[idx + 1] : null,
        };
      }
    }

    return null;
  }

  searchArticles(query: string): ArticleNavItem[] {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    const byTrack = this.flatItemsByTrack();
    const all = [...byTrack.html, ...byTrack.js, ...byTrack.ts, ...byTrack.angular];

    return all.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.subcategory.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }

  calculateArticleNumber(category: string, subcategory: string, name: string): string {
    const track = this.getTrackForCategory(category);
    const items = this.flatItemsByTrack()[track];
    const found = items.find(
      (item) => item.category === category && item.subcategory === subcategory && item.name === name,
    );
    return found ? String(found.id) : '';
  }

  async getArticleMarkdown(category: string, subcategory: string, name: string): Promise<string> {
    const url = `articles/${encodeURIComponent(category)}/${encodeURIComponent(subcategory)}/${encodeURIComponent(name)}.md`;
    return firstValueFrom(this.http.get(url, { responseType: 'text' }));
  }
}
