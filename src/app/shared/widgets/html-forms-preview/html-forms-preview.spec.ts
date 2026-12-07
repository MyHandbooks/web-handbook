import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { HtmlFormsPreviewWidget } from './html-forms-preview';

describe('HtmlFormsPreviewWidget', () => {
  let fixture: ComponentFixture<HtmlFormsPreviewWidget>;
  let component: HtmlFormsPreviewWidget;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HtmlFormsPreviewWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(HtmlFormsPreviewWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render browser mockup and all 6 native HTML5 inputs', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('app-browser-mockup')).toBeTruthy();
    expect(el.querySelector('input[type="email"]')).toBeTruthy();
    expect(el.querySelector('input[type="number"][min="1"][max="10"][step="1"]')).toBeTruthy();
    expect(el.querySelector('input[type="date"]')).toBeTruthy();
    expect(el.querySelector('input[type="range"]')).toBeTruthy();
    expect(el.querySelector('input[type="color"]')).toBeTruthy();
    expect(el.querySelector('input[name="otp"][pattern="[0-9]{6}"]')).toBeTruthy();
  });

  it('should track typeMismatch, rangeUnderflow, patternMismatch, and valueMissing in ValidityState', () => {
    const el = fixture.nativeElement as HTMLElement;

    const emailInput = el.querySelector<HTMLInputElement>('input[name="email"]')!;
    emailInput.value = 'invalid-email';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.activeField()).toBe('email');
    expect(component.activeSnapshot().typeMismatch).toBe(true);
    expect(component.activeSnapshot().valid).toBe(false);
    expect(component.activePseudoStatus()).toContain(':user-invalid');

    emailInput.value = 'test@example.com';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.activeSnapshot().valid).toBe(true);
    expect(component.activePseudoStatus()).toContain(':user-valid');

    const numberInput = el.querySelector<HTMLInputElement>('input[name="number"]')!;
    numberInput.value = '0';
    numberInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.activeField()).toBe('number');
    expect(component.activeSnapshot().rangeUnderflow).toBe(true);

    const otpInput = el.querySelector<HTMLInputElement>('input[name="otp"]')!;
    otpInput.value = '12ab';
    otpInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.activeField()).toBe('otp');
    expect(component.activeSnapshot().patternMismatch).toBe(true);

    otpInput.value = '';
    otpInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.activeSnapshot().valueMissing).toBe(true);
  });

  it('should run checkValidity(), reportValidity(), and resetForm()', () => {
    const el = fixture.nativeElement as HTMLElement;

    const checkBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'checkValidity()',
    ) as HTMLButtonElement;
    checkBtn.click();
    fixture.detectChanges();

    expect(component.formCheckResult()?.method).toBe('checkValidity');
    expect(component.formCheckResult()?.valid).toBe(false);
    expect(el.textContent).toContain('form.checkValidity()');

    const reportBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'reportValidity()',
    ) as HTMLButtonElement;
    reportBtn.click();
    fixture.detectChanges();

    expect(component.formCheckResult()?.method).toBe('reportValidity');
    expect(component.formCheckResult()?.valid).toBe(false);

    const resetBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Сбросить',
    ) as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    expect(component.formCheckResult()).toBeNull();
    expect(component.snapshots().email.touched).toBe(false);
  });
});
