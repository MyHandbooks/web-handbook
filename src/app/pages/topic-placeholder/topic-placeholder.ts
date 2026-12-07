import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { NAVIGATION_CONFIG, NavigationItem } from '../../configs/navigation';

@Component({
  selector: 'app-topic-placeholder',
  standalone: true,
  template: `
    <div class="topic-container">
      <header class="topic-header">
        <span class="placeholder-badge">В разработке</span>
        <h1>{{ topic()?.id }}. {{ topic()?.title }}</h1>
        <p class="lead">
          Этот раздел запланирован в дорожной карте и скоро появится в новом формате:
          быстрая шпаргалка по свойствам, интерактивная песочница с пресетами и разбор частых ошибок.
        </p>
      </header>

      @if (topic()?.keywords?.length) {
        <section class="topic-section">
          <h2>Что будет разобрано</h2>
          <div class="keywords-list">
            @for (kw of topic()!.keywords; track kw) {
              <code class="keyword-chip">{{ kw }}</code>
            }
          </div>
        </section>
      }
    </div>
  `,
  styles: [
    `
      .placeholder-badge {
        display: inline-block;
        padding: 0.25rem 0.65rem;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        border-radius: 4px;
        background-color: var(--warning-light);
        color: var(--warning-dark);
        border: 1px solid var(--warning-100);
        margin-bottom: 0.75rem;
      }

      .keywords-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .keyword-chip {
        padding: 0.35rem 0.65rem;
        font-size: 0.85rem;
      }
    `,
  ],
})
export class TopicPlaceholder {
  private readonly route = inject(ActivatedRoute);
  private readonly url = toSignal(this.route.url);

  protected readonly topic = computed<NavigationItem | undefined>(() => {
    const segments = this.url();
    const currentPath = segments?.[0]?.path;
    if (!currentPath) return undefined;

    for (const section of NAVIGATION_CONFIG) {
      const found = section.items.find((item) => item.route === currentPath);
      if (found) return found;
    }
    return undefined;
  });
}
