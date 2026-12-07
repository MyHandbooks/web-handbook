import { Injectable, computed, effect, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'web-handbook-theme';

/**
 * Управляет цветовой темой приложения (светлая, тёмная, системная)
 * и синхронизирует атрибут data-theme на корневом элементе документа.
 */
@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly systemPrefersDark = signal<boolean>(this.readSystemPreference());

  readonly mode = signal<ThemeMode>(this.readStoredMode());

  readonly resolvedTheme = computed<ResolvedTheme>(() => {
    const currentMode = this.mode();
    if (currentMode === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return currentMode;
  });

  constructor() {
    this.listenSystemThemeChanges();

    effect(() => {
      const theme = this.resolvedTheme();
      const mode = this.mode();

      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.colorScheme = theme;
      }

      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, mode);
      }
    });
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
  }

  toggleTheme(): void {
    const next: ThemeMode = this.resolvedTheme() === 'dark' ? 'light' : 'dark';
    this.mode.set(next);
  }

  private readStoredMode(): ThemeMode {
    if (typeof localStorage === 'undefined') {
      return 'system';
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
    return 'system';
  }

  private readSystemPreference(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private listenSystemThemeChanges(): void {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (event: MediaQueryListEvent) => {
      this.systemPrefersDark.set(event.matches);
    };
    mediaQuery.addEventListener('change', handler);
  }
}
