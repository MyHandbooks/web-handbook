import { Injectable, inject } from '@angular/core';
import {
  HANDBOOK_TRACKS,
  HandbookTrack,
  NAVIGATION_CONFIG,
  TrackMeta,
} from '../../configs/navigation';
import { ArticlesService } from './articles.service';

export interface CatalogTopic {
  id: string;
  title: string;
  route: string;
  subgroup?: string;
}

export interface CatalogSection {
  key: string;
  slug: string;
  track: HandbookTrack;
  title: string;
  items: CatalogTopic[];
}

export interface PagerLink {
  route: string;
  title: string;
}

export interface BreadcrumbData {
  track: string;
  trackRoute: string;
  section: string | null;
  sectionRoute: string | null;
  title: string;
}

export interface SearchHit {
  trackLabel: string;
  title: string;
  subtitle: string;
  route: string;
}

const TRACK_LABELS: Record<HandbookTrack, string> = {
  html: 'HTML',
  css: 'CSS',
  js: 'JS',
  ts: 'TS',
  angular: 'Angular',
};

@Injectable({
  providedIn: 'root',
})
export class HandbookCatalogService {
  private readonly articlesService = inject(ArticlesService);

  getTrackMeta(track: HandbookTrack): TrackMeta {
    return HANDBOOK_TRACKS.find((t) => t.id === track) ?? HANDBOOK_TRACKS[0];
  }

  getSectionsForTrack(track: HandbookTrack): CatalogSection[] {
    if (track === 'css') {
      return NAVIGATION_CONFIG.map((sec, idx) => ({
        key: `css-${idx}`,
        slug: `section-${idx + 1}`,
        track: 'css',
        title: sec.title,
        items: sec.items.map((item) => ({
          id: item.id,
          title: item.title,
          route: item.route,
        })),
      }));
    }

    return this.articlesService.getSectionsForTrack(track).map((sec, idx) => {
      const items: CatalogTopic[] = sec.items.map((item) => ({
        id: String(item.id),
        title: item.name,
        route: item.route,
        subgroup: sec.subcategories.length > 1 ? item.subcategory : undefined,
      }));

      if (track === 'js' && sec.slug === 'асинхронность-и-event-loop') {
        items.push({
          id: 'Live',
          title: 'Интерактивный симулятор Event Loop',
          route: 'js/event-loop',
        });
      }

      if (track === 'angular' && sec.slug === 'реактивность-и-состояние') {
        items.unshift({
          id: 'Live',
          title: 'Интерактивный граф Signals (signal, computed, effect)',
          route: 'angular/signals-playground',
          subgroup: 'Сигналы',
        });
      }

      return {
        key: sec.key,
        slug: sec.slug,
        track,
        title: `Раздел ${idx + 1}: ${sec.title}`,
        items,
      };
    });
  }

  getSectionBySlug(
    track: HandbookTrack,
    slug: string,
  ): {
    section: CatalogSection;
    prev: PagerLink | null;
    next: PagerLink | null;
  } | null {
    const sections = this.getSectionsForTrack(track);
    const idx = sections.findIndex((s) => s.slug === slug);
    if (idx === -1) return null;

    return {
      section: sections[idx],
      prev:
        idx > 0
          ? { route: `${track}/section/${sections[idx - 1].slug}`, title: sections[idx - 1].title }
          : null,
      next:
        idx < sections.length - 1
          ? { route: `${track}/section/${sections[idx + 1].slug}`, title: sections[idx + 1].title }
          : null,
    };
  }

  resolveTrackFromPath(path: string): HandbookTrack | null {
    if (
      path === 'html' ||
      path === 'css' ||
      path === 'js' ||
      path === 'ts' ||
      path === 'angular'
    ) {
      return path;
    }

    const sectionMatch = path.match(/^(html|css|js|ts|angular)\/section\//);
    if (sectionMatch) {
      return sectionMatch[1] as HandbookTrack;
    }

    if (path.startsWith('css/')) {
      return 'css';
    }

    if (path === 'js/event-loop') {
      return 'js';
    }

    if (path === 'angular/signals-playground') {
      return 'angular';
    }

    if (path.startsWith('article/')) {
      const parts = path.split('/');
      if (parts.length >= 4) {
        const ctx = this.articlesService.getArticleContext(parts[1], parts[2], parts[3]);
        return ctx?.track ?? null;
      }
    }

    return null;
  }

  getTopicPager(path: string): { prev: PagerLink | null; next: PagerLink | null } | null {
    if (path.startsWith('article/')) {
      const parts = path.split('/');
      if (parts.length < 4) return null;
      const ctx = this.articlesService.getArticleContext(parts[1], parts[2], parts[3]);
      if (!ctx) return null;
      return {
        prev: ctx.prev ? { route: ctx.prev.route, title: `${ctx.prev.id}. ${ctx.prev.name}` } : null,
        next: ctx.next ? { route: ctx.next.route, title: `${ctx.next.id}. ${ctx.next.name}` } : null,
      };
    }

    if (path.startsWith('css/')) {
      const cssSections = this.getSectionsForTrack('css');
      const flat = cssSections.flatMap((s) => s.items);
      const idx = flat.findIndex((item) => item.route === path);
      if (idx === -1) return null;
      return {
        prev:
          idx > 0
            ? { route: flat[idx - 1].route, title: `${flat[idx - 1].id}. ${flat[idx - 1].title}` }
            : null,
        next:
          idx < flat.length - 1
            ? { route: flat[idx + 1].route, title: `${flat[idx + 1].id}. ${flat[idx + 1].title}` }
            : null,
      };
    }

    return null;
  }

  getBreadcrumb(path: string): BreadcrumbData | null {
    const trackOverview = HANDBOOK_TRACKS.find((t) => t.id === path);
    if (trackOverview) {
      return {
        track: trackOverview.label,
        trackRoute: '/' + trackOverview.id,
        section: null,
        sectionRoute: null,
        title: 'Оглавление',
      };
    }

    const sectionMatch = path.match(/^(html|css|js|ts|angular)\/section\/(.+)$/);
    if (sectionMatch) {
      const track = sectionMatch[1] as HandbookTrack;
      const resolved = this.getSectionBySlug(track, sectionMatch[2]);
      return {
        track: this.getTrackMeta(track).label,
        trackRoute: '/' + track,
        section: null,
        sectionRoute: null,
        title: resolved?.section.title ?? decodeURIComponent(sectionMatch[2]).replace(/-/g, ' '),
      };
    }

    if (path.startsWith('article/')) {
      const parts = path.split('/');
      if (parts.length >= 4) {
        const ctx = this.articlesService.getArticleContext(parts[1], parts[2], parts[3]);
        if (ctx) {
          const sections = this.getSectionsForTrack(ctx.track);
          const matchedSection = sections.find((s) =>
            s.items.some((item) => item.route === ctx.current.route),
          );
          return {
            track: TRACK_LABELS[ctx.track],
            trackRoute: '/' + ctx.track,
            section: matchedSection?.title ?? this.articlesService.formatCategoryTitle(ctx.current.category),
            sectionRoute: matchedSection ? `/${ctx.track}/section/${matchedSection.slug}` : null,
            title: `${ctx.current.id}. ${ctx.current.name}`,
          };
        }
      }
      return null;
    }

    if (path === 'js/event-loop') {
      return {
        track: 'JS',
        trackRoute: '/js',
        section: 'Асинхронность и Event Loop',
        sectionRoute: '/js/section/асинхронность-и-event-loop',
        title: 'Интерактивный симулятор Event Loop',
      };
    }

    if (path === 'angular/signals-playground') {
      return {
        track: 'Angular',
        trackRoute: '/angular',
        section: 'Реактивность и состояние',
        sectionRoute: '/angular/section/реактивность-и-состояние',
        title: 'Интерактивный граф Signals',
      };
    }

    if (path.startsWith('css/')) {
      for (const sec of this.getSectionsForTrack('css')) {
        const found = sec.items.find((item) => item.route === path);
        if (found) {
          return {
            track: 'CSS',
            trackRoute: '/css',
            section: sec.title,
            sectionRoute: `/css/section/${sec.slug}`,
            title: `${found.id}. ${found.title}`,
          };
        }
      }
    }

    return null;
  }

  searchAll(query: string): SearchHit[] {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    const hits: SearchHit[] = [];

    for (const section of NAVIGATION_CONFIG) {
      for (const item of section.items) {
        if (
          item.title.toLowerCase().includes(query.toLowerCase().trim()) ||
          item.id.includes(q) ||
          item.keywords.some((k) => k.toLowerCase().includes(q))
        ) {
          hits.push({
            trackLabel: 'CSS',
            title: `${item.id}. ${item.title}`,
            subtitle: section.title,
            route: item.route,
          });
        }
      }
    }

    for (const article of this.articlesService.searchArticles(q)) {
      hits.push({
        trackLabel: TRACK_LABELS[article.track],
        title: `${article.id}. ${article.name}`,
        subtitle: article.subcategory,
        route: article.route,
      });
    }

    if ('event loop симулятор стек микрозадачи'.includes(q) || 'event loop'.includes(q)) {
      hits.unshift({
        trackLabel: 'JS',
        title: 'Интерактивный симулятор Event Loop',
        subtitle: 'Асинхронность и Event Loop',
        route: 'js/event-loop',
      });
    }

    if ('signals computed effect симулятор граф сигналы'.includes(q) || 'signals'.includes(q)) {
      hits.unshift({
        trackLabel: 'Angular',
        title: 'Интерактивный граф Signals (signal, computed, effect)',
        subtitle: 'Реактивность и состояние',
        route: 'angular/signals-playground',
      });
    }

    return hits;
  }
}
