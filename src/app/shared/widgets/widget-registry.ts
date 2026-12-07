import { Type } from '@angular/core';

export type WidgetLoader = () => Promise<Type<unknown>>;

/**
 * Registry of lazy-loaded interactive article widgets keyed by `:::widget <id>`.
 */
export const WIDGET_REGISTRY: Record<string, WidgetLoader> = {
  'http-pipeline': () =>
    import('./http-pipeline-widget/http-pipeline-widget').then((m) => m.HttpPipelineWidget),
  'realtime-transport': () =>
    import('./realtime-transport-widget/realtime-transport-widget').then(
      (m) => m.RealtimeTransportWidget,
    ),
  'rxjs-marble': () =>
    import('./rxjs-marble-widget/rxjs-marble-widget').then((m) => m.RxjsMarbleWidget),
  'di-tree': () => import('./di-tree-widget/di-tree-widget').then((m) => m.DiTreeWidget),
  'html-forms-preview': () =>
    import('./html-forms-preview/html-forms-preview').then((m) => m.HtmlFormsPreviewWidget),
  'html-dialog-preview': () =>
    import('./html-dialog-preview/html-dialog-preview').then((m) => m.HtmlDialogPreviewWidget),
};
