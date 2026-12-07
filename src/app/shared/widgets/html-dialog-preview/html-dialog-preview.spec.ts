import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { HtmlDialogPreviewWidget } from './html-dialog-preview';

describe('HtmlDialogPreviewWidget', () => {
  let fixture: ComponentFixture<HtmlDialogPreviewWidget>;
  let component: HtmlDialogPreviewWidget;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HtmlDialogPreviewWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(HtmlDialogPreviewWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render browser mockup, native dialog, popover menu, and HTML code preview', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('app-browser-mockup')).toBeTruthy();
    expect(el.querySelector('dialog.native-dialog')).toBeTruthy();
    expect(el.querySelector('dialog form[method="dialog"]')).toBeTruthy();
    expect(el.querySelector('[popover="auto"]')).toBeTruthy();
    expect(el.querySelector('button[popovertarget="native-popover-menu"]')).toBeTruthy();
    expect(el.querySelector('.code-block')?.textContent).toContain('<dialog');
  });

  it('should open dialog and record dialog.returnValue when form[method="dialog"] submits', () => {
    const el = fixture.nativeElement as HTMLElement;
    const openBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Открыть <dialog>'),
    ) as HTMLButtonElement;

    openBtn.click();
    fixture.detectChanges();
    expect(component.dialogOpen()).toBe(true);

    const confirmBtn = el.querySelector<HTMLButtonElement>(
      'dialog form[method="dialog"] button[value="confirm"]',
    )!;
    const form = el.querySelector<HTMLFormElement>('dialog form[method="dialog"]')!;
    const submitEvent = new SubmitEvent('submit', { cancelable: true, submitter: confirmBtn });
    form.dispatchEvent(submitEvent);
    fixture.detectChanges();

    expect(component.dialogOpen()).toBe(false);
    expect(component.dialogReturnValue()).toBe('confirm');
  });

  it('should toggle popover menu, select an action, and switch code preview tabs', () => {
    const el = fixture.nativeElement as HTMLElement;
    const popBtn = el.querySelector<HTMLButtonElement>(
      'button[popovertarget="native-popover-menu"]',
    )!;

    popBtn.click();
    fixture.detectChanges();
    expect(component.popoverOpen()).toBe(true);

    const menuItems = el.querySelectorAll<HTMLButtonElement>('.popover-item');
    menuItems[0].click();
    fixture.detectChanges();
    expect(component.lastPopoverAction()).toBe('Открыть профиль');
    expect(component.popoverOpen()).toBe(false);

    const codeTabs = el.querySelectorAll<HTMLButtonElement>('.code-tab');
    codeTabs[1].click();
    fixture.detectChanges();
    expect(component.activeCodeTab()).toBe('popover');
    expect(el.querySelector('.code-block')?.textContent).toContain('popover="auto"');
  });
});
