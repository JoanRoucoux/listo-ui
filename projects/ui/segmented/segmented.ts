import { Component, ElementRef, computed, input, model, viewChildren } from '@angular/core';

export const SEGMENTED_LAYOUTS = ['track', 'pills'] as const;
export type SegmentedLayout = (typeof SEGMENTED_LAYOUTS)[number];

export type SegmentedValue = string | number;
export type SegmentedOption = {
  readonly value: SegmentedValue;
  readonly label: string;
  readonly disabled?: boolean;
};

const TRACK_CLASSES: Record<SegmentedLayout, string> = {
  track:
    'grid grid-flow-col auto-cols-fr gap-(--space-1) p-(--space-1) box-border rounded-(--radius-pill) shadow-(--outline)',
  pills: 'flex flex-wrap gap-(--space-2)',
};

const OPTION_BASE_CLASSES =
  'type-button-s inline-flex items-center justify-center box-border h-(--control) rounded-(--radius-pill) cursor-pointer select-none disabled:opacity-45 disabled:cursor-not-allowed';

const OPTION_LAYOUT_CLASSES: Record<SegmentedLayout, string> = {
  track: 'px-(--space-3)',
  pills: 'min-w-[56px] px-(--space-4)',
};

const ON_CLASSES = 'bg-(--ink) text-(--paper)';

const OFF_CLASSES: Record<SegmentedLayout, string> = {
  track: 'bg-transparent text-(--ink)',
  pills: 'bg-transparent text-(--ink) shadow-(--outline)',
};

const DELTAS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

@Component({
  selector: 'ui-segmented',
  template: `
    @for (option of options(); track option.value) {
      <button
        #button
        role="radio"
        type="button"
        [attr.aria-checked]="option.value === current()"
        [class]="optionClasses(option.value === current())"
        [disabled]="option.disabled ?? false"
        [tabindex]="option.value === stop()?.value ? 0 : -1"
        (click)="pick(option.value)"
        (keydown)="move($event, option.value)"
      >
        {{ option.label }}
      </button>
    }
  `,
  host: {
    role: 'radiogroup',
    '[class]': 'trackClasses()',
    '[attr.aria-label]': 'labelledBy() ? null : (label() ?? null)',
    '[attr.aria-labelledby]': 'labelledBy() ?? null',
  },
})
export class UiSegmented {
  readonly options = input.required<readonly SegmentedOption[]>();
  readonly value = model<SegmentedValue>();
  readonly label = input<string>();
  readonly labelledBy = input<string>();
  readonly layout = input<SegmentedLayout>('track');

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('button');

  protected readonly current = computed(() => this.value() ?? this.options()[0]?.value);
  protected readonly enabled = computed(() => this.options().filter((option) => !option.disabled));
  protected readonly stop = computed(
    () => this.enabled().find((option) => option.value === this.current()) ?? this.enabled()[0],
  );
  protected readonly trackClasses = computed(() => TRACK_CLASSES[this.layout()]);

  protected optionClasses(on: boolean): string {
    const layout = this.layout();

    return `${OPTION_BASE_CLASSES} ${OPTION_LAYOUT_CLASSES[layout]} ${on ? ON_CLASSES : OFF_CLASSES[layout]}`;
  }

  protected pick(next: SegmentedValue): void {
    this.value.set(next);
  }

  protected move(event: KeyboardEvent, from: SegmentedValue): void {
    const delta = DELTAS[event.key];
    const enabled = this.enabled();

    if (!delta || enabled.length === 0) {
      return;
    }

    event.preventDefault();

    const at = enabled.findIndex((option) => option.value === from);
    const target = enabled[(at + delta + enabled.length) % enabled.length]!;

    this.pick(target.value);
    this.buttons()[this.options().indexOf(target)]!.nativeElement.focus();
  }
}
