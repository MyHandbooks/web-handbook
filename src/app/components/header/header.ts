import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs/operators';
import { ThemeService } from '../../services/theme.service';
import { HandbookCatalogService } from '../../core/services/handbook-catalog.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly catalog = inject(HandbookCatalogService);

  private readonly currentPath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.extractPath(this.router.url)),
      startWith(this.extractPath(this.router.url)),
    ),
    { initialValue: this.extractPath(this.router.url) },
  );

  protected readonly breadcrumb = computed(() => this.catalog.getBreadcrumb(this.currentPath()));

  private extractPath(url: string): string {
    const clean = url.split('?')[0].split('#')[0].replace(/^\//, '');
    try {
      return decodeURIComponent(clean);
    } catch {
      return clean;
    }
  }
}
