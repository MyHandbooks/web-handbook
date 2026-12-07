import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  signal,
  viewChild,
} from '@angular/core';
import { BrowserMockup } from '../../../components/playground/components/browser-mockup/browser-mockup';

export type FormFieldKey = 'email' | 'number' | 'date' | 'range' | 'color' | 'otp';

export interface FormFieldMeta {
  key: FormFieldKey;
  label: string;
  typeLabel: string;
  hint: string;
}

export interface ValiditySnapshot {
  valid: boolean;
  valueMissing: boolean;
  typeMismatch: boolean;
  rangeUnderflow: boolean;
  rangeOverflow: boolean;
  stepMismatch: boolean;
  patternMismatch: boolean;
  validationMessage: string;
  touched: boolean;
  value: string;
}

export interface FormCheckResult {
  method: 'checkValidity' | 'reportValidity';
  valid: boolean;
  invalidCount: number;
}

export const FORM_FIELDS_META: FormFieldMeta[] = [
  {
    key: 'email',
    label: 'Email',
    typeLabel: 'type="email" required',
    hint: 'Проверяет формат адреса и обязательность заполнения',
  },
  {
    key: 'number',
    label: 'Количество',
    typeLabel: 'type="number" min="1" max="10" step="1"',
    hint: 'Ограничивает диапазон и шаг числа (1-10)',
  },
  {
    key: 'date',
    label: 'Дата доставки',
    typeLabel: 'type="date" min="2024-01-01"',
    hint: 'Нативный календарь с нижней и верхней границей даты',
  },
  {
    key: 'range',
    label: 'Уровень громкости',
    typeLabel: 'type="range" min="0" max="100" step="10"',
    hint: 'Ползунок с дискретным шагом 10',
  },
  {
    key: 'color',
    label: 'Акцентный цвет',
    typeLabel: 'type="color"',
    hint: 'Нативная палитра выбора HEX-цвета',
  },
  {
    key: 'otp',
    label: 'Код из SMS',
    typeLabel: 'pattern="[0-9]{6}" inputmode="numeric"',
    hint: 'Ровно 6 цифр по регулярному выражению без JS',
  },
];

function createEmptySnapshot(initialValue = ''): ValiditySnapshot {
  return {
    valid: true,
    valueMissing: false,
    typeMismatch: false,
    rangeUnderflow: false,
    rangeOverflow: false,
    stepMismatch: false,
    patternMismatch: false,
    validationMessage: '',
    touched: false,
    value: initialValue,
  };
}

@Component({
  selector: 'app-html-forms-preview',
  standalone: true,
  imports: [BrowserMockup],
  templateUrl: './html-forms-preview.html',
  styleUrl: './html-forms-preview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HtmlFormsPreviewWidget implements AfterViewInit {
  private readonly demoFormRef = viewChild<ElementRef<HTMLFormElement>>('demoForm');

  protected readonly fieldsMeta = FORM_FIELDS_META;
  readonly activeField = signal<FormFieldKey>('email');
  readonly formCheckResult = signal<FormCheckResult | null>(null);
  readonly submitMessage = signal<string>('');

  readonly snapshots = signal<Record<FormFieldKey, ValiditySnapshot>>({
    email: createEmptySnapshot(''),
    number: createEmptySnapshot('2'),
    date: createEmptySnapshot('2026-05-15'),
    range: createEmptySnapshot('50'),
    color: createEmptySnapshot('#2563eb'),
    otp: createEmptySnapshot(''),
  });

  readonly activeSnapshot = computed(() => this.snapshots()[this.activeField()]);
  readonly activeMeta = computed(
    () => this.fieldsMeta.find((f) => f.key === this.activeField()) ?? this.fieldsMeta[0],
  );

  readonly activePseudoStatus = computed(() => {
    const snap = this.activeSnapshot();
    if (snap.valid) {
      return snap.touched ? ':valid / :user-valid' : ':valid';
    }
    return snap.touched ? ':invalid / :user-invalid' : ':invalid (ещё не тронуто)';
  });

  readonly invalidFieldsCount = computed(() => {
    const all = this.snapshots();
    return (Object.keys(all) as FormFieldKey[]).filter((k) => !all[k].valid).length;
  });

  ngAfterViewInit(): void {
    this.syncAllFields(false);
  }

  selectField(key: FormFieldKey): void {
    this.activeField.set(key);
  }

  onFieldInput(key: FormFieldKey, event: Event): void {
    this.activeField.set(key);
    const input = event.target as HTMLInputElement;
    this.updateFieldSnapshot(key, input, true);
  }

  onFieldBlur(key: FormFieldKey, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.updateFieldSnapshot(key, input, true);
  }

  runCheckValidity(): void {
    const form = this.demoFormRef()?.nativeElement;
    if (!form) return;
    const isValid = form.checkValidity();
    this.syncAllFields(true);
    this.formCheckResult.set({
      method: 'checkValidity',
      valid: isValid,
      invalidCount: this.invalidFieldsCount(),
    });
  }

  runReportValidity(): void {
    const form = this.demoFormRef()?.nativeElement;
    if (!form) return;
    const isValid =
      typeof form.reportValidity === 'function' ? form.reportValidity() : form.checkValidity();
    this.syncAllFields(true);
    this.formCheckResult.set({
      method: 'reportValidity',
      valid: isValid,
      invalidCount: this.invalidFieldsCount(),
    });
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.runCheckValidity();
    const res = this.formCheckResult();
    if (res?.valid) {
      this.submitMessage.set('Форма валидна: все ограничения Constraint Validation API пройдены.');
    } else {
      this.submitMessage.set('Отправка заблокирована: проверьте поля с ошибками.');
    }
  }

  resetForm(): void {
    const form = this.demoFormRef()?.nativeElement;
    if (form) {
      form.reset();
    }
    this.formCheckResult.set(null);
    this.submitMessage.set('');
    this.syncAllFields(false, true);
  }

  private syncAllFields(markTouched: boolean, resetTouched = false): void {
    const form = this.demoFormRef()?.nativeElement;
    if (!form) return;

    const keys: FormFieldKey[] = ['email', 'number', 'date', 'range', 'color', 'otp'];
    this.snapshots.update((prev) => {
      const next = { ...prev };
      for (const key of keys) {
        const input = form.elements.namedItem(key) as HTMLInputElement | null;
        if (!input) continue;
        const touched = resetTouched ? false : markTouched || prev[key].touched;
        next[key] = this.readInputValidity(input, touched);
      }
      return next;
    });
  }

  private updateFieldSnapshot(key: FormFieldKey, input: HTMLInputElement, touched: boolean): void {
    this.snapshots.update((prev) => ({
      ...prev,
      [key]: this.readInputValidity(input, touched || prev[key].touched),
    }));
  }

  private readInputValidity(input: HTMLInputElement, touched: boolean): ValiditySnapshot {
    const v = input.validity;
    return {
      valid: v.valid,
      valueMissing: v.valueMissing,
      typeMismatch: v.typeMismatch,
      rangeUnderflow: v.rangeUnderflow,
      rangeOverflow: v.rangeOverflow,
      stepMismatch: v.stepMismatch,
      patternMismatch: v.patternMismatch,
      validationMessage: input.validationMessage || '',
      touched,
      value: input.value,
    };
  }
}
