import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';

export interface TimelineStep {
  id: string;
  title: string;
  description: string;
  badge?: string;
  code?: string;
  note?: string;
}

function clampStepIndex(index: number, length: number): number {
  if (length <= 0) {
    return 0;
  }
  return Math.min(Math.max(0, Math.trunc(index)), length - 1);
}

@Component({
  selector: 'app-step-timeline',
  standalone: true,
  templateUrl: './step-timeline.html',
  styleUrl: './step-timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepTimelineComponent {
  readonly steps = input.required<TimelineStep[]>();
  readonly title = input<string>('');
  readonly initialStep = input<number>(0);

  readonly stepChange = output<number>();

  readonly activeIndex = linkedSignal(() =>
    clampStepIndex(this.initialStep(), this.steps().length),
  );

  readonly totalSteps = computed(() => this.steps().length);
  readonly currentStep = computed(() => this.steps()[this.activeIndex()] ?? null);
  readonly canGoPrev = computed(() => this.activeIndex() > 0);
  readonly canGoNext = computed(() => this.activeIndex() < this.totalSteps() - 1);
  readonly isInitial = computed(() => this.activeIndex() === clampStepIndex(this.initialStep(), this.totalSteps()));
  readonly progressPercent = computed(() => {
    const total = this.totalSteps();
    if (total <= 1) {
      return total === 1 ? 100 : 0;
    }
    return Math.round((this.activeIndex() / (total - 1)) * 100);
  });

  goToStep(index: number): void {
    const clamped = clampStepIndex(index, this.totalSteps());
    if (clamped === this.activeIndex()) {
      return;
    }
    this.activeIndex.set(clamped);
    this.stepChange.emit(clamped);
  }

  prev(): void {
    if (this.canGoPrev()) {
      this.goToStep(this.activeIndex() - 1);
    }
  }

  next(): void {
    if (this.canGoNext()) {
      this.goToStep(this.activeIndex() + 1);
    }
  }

  reset(): void {
    this.goToStep(this.initialStep());
  }
}
