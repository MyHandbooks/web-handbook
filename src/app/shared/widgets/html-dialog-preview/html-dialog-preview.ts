import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  signal,
  viewChild,
} from '@angular/core';
import { BrowserMockup } from '../../../components/playground/components/browser-mockup/browser-mockup';

export type CodeTab = 'dialog' | 'popover';

export const DIALOG_CODE_SNIPPET = `<button type="button" onclick="confirmModal.showModal()">
  Открыть диалог
</button>

<dialog id="confirmModal" closedby="any">
  <h3>Подтверждение действия</h3>
  <p>Изменения вступят в силу сразу после сохранения.</p>
  <form method="dialog">
    <button value="cancel">Отмена</button>
    <button value="archive">В архив</button>
    <button value="confirm">Сохранить</button>
  </form>
</dialog>`;

export const POPOVER_CODE_SNIPPET = `<button type="button" popovertarget="accountMenu">
  Меню профиля
</button>

<div id="accountMenu" popover="auto">
  <button type="button">Открыть профиль</button>
  <button type="button">Настройки доступа</button>
  <button type="button">Выйти из аккаунта</button>
</div>`;

@Component({
  selector: 'app-html-dialog-preview',
  standalone: true,
  imports: [BrowserMockup],
  templateUrl: './html-dialog-preview.html',
  styleUrl: './html-dialog-preview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HtmlDialogPreviewWidget {
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('nativeDialog');
  private readonly popoverRef = viewChild<ElementRef<HTMLElement>>('nativePopover');

  readonly dialogOpen = signal(false);
  readonly dialogReturnValue = signal<string>('—');
  readonly popoverOpen = signal(false);
  readonly lastPopoverAction = signal<string>('—');
  readonly activeCodeTab = signal<CodeTab>('dialog');

  readonly activeCode = computed(() =>
    this.activeCodeTab() === 'dialog' ? DIALOG_CODE_SNIPPET : POPOVER_CODE_SNIPPET,
  );

  openModal(): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      dialog.setAttribute('open', '');
    }
    this.dialogOpen.set(true);
  }

  onDialogFormSubmit(event: SubmitEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;

    const submitter = event.submitter as HTMLButtonElement | null;
    const returnVal = submitter?.value ?? '';

    if (typeof dialog.close === 'function') {
      // Native form[method="dialog"] closes automatically in browsers;
      // ensure returnValue is updated if needed.
      if (dialog.open) {
        event.preventDefault();
        dialog.close(returnVal);
      }
    } else {
      event.preventDefault();
      dialog.removeAttribute('open');
      dialog.returnValue = returnVal;
      this.dialogOpen.set(false);
      this.dialogReturnValue.set(returnVal || '(пусто)');
    }
  }

  onDialogClose(): void {
    const dialog = this.dialogRef()?.nativeElement;
    this.dialogOpen.set(false);
    this.dialogReturnValue.set(dialog?.returnValue || '(пусто)');
  }

  onDialogBackdropClick(event: MouseEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog || event.target !== dialog) return;

    if (typeof dialog.close === 'function') {
      dialog.close('backdrop');
    } else {
      dialog.removeAttribute('open');
      dialog.returnValue = 'backdrop';
      this.dialogOpen.set(false);
      this.dialogReturnValue.set('backdrop');
    }
  }

  onPopoverTriggerClick(): void {
    const pop = this.popoverRef()?.nativeElement as
      | (HTMLElement & { togglePopover?: () => boolean })
      | undefined;
    if (!pop) return;

    // Native popovertarget handles toggle in supporting browsers.
    // Fallback for environments without Popover API (e.g. jsdom).
    if (typeof pop.togglePopover !== 'function') {
      const next = !this.popoverOpen();
      this.popoverOpen.set(next);
      if (next) {
        pop.setAttribute('data-popover-open', 'true');
      } else {
        pop.removeAttribute('data-popover-open');
      }
    }
  }

  onPopoverToggle(event: Event): void {
    const toggleEvent = event as Event & { newState?: string };
    if (toggleEvent.newState) {
      this.popoverOpen.set(toggleEvent.newState === 'open');
    }
  }

  selectPopoverAction(action: string): void {
    this.lastPopoverAction.set(action);
    const pop = this.popoverRef()?.nativeElement as
      | (HTMLElement & { hidePopover?: () => void })
      | undefined;
    if (!pop) return;

    if (typeof pop.hidePopover === 'function') {
      pop.hidePopover();
    } else {
      pop.removeAttribute('data-popover-open');
      this.popoverOpen.set(false);
    }
  }

  setCodeTab(tab: CodeTab): void {
    this.activeCodeTab.set(tab);
  }
}
