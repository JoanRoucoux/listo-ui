import { Component, computed, input, model } from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

const BUTTON_CLASSES =
  'inline-flex items-center justify-center shrink-0 box-border size-(--control) rounded-(--radius-round) bg-transparent text-(--ink) shadow-(--outline) cursor-pointer select-none active:bg-(--paper-2) disabled:opacity-45 disabled:cursor-not-allowed';

const VALUE_BASE_CLASSES = 'text-center tabular-nums text-(--ink)';

const ROW_CLASSES = {
  inline: 'inline-flex items-center gap-(--space-1)',
  block: 'flex items-center justify-center gap-(--space-3) w-full',
};

const VALUE_CLASSES = {
  inline: `${VALUE_BASE_CLASSES} box-border min-w-[58px] px-(--space-1)`,
  block: `${VALUE_BASE_CLASSES} min-w-[120px]`,
};

const round = (n: number): number => Math.round(n * 1000) / 1000;

@Component({
  selector: 'ui-stepper',
  imports: [UiIcon],
  template: `
    <button
      type="button"
      [attr.aria-label]="decrementLabel()"
      [class]="buttonClasses"
      [disabled]="atMin()"
      (click)="set(lower())"
    >
      <ui-icon [name]="decrementIcon()" [size]="18" />
    </button>
    <span aria-live="polite" [class]="valueClasses()">
      <span class="type-title-s block tabular-nums">{{ shown() }}</span>
      @if (unit()) {
        <span class="type-small block text-(--muted)">{{ unit() }}</span>
      }
    </span>
    <button
      type="button"
      [attr.aria-label]="incrementLabel()"
      [class]="buttonClasses"
      [disabled]="atMax()"
      (click)="set(higher())"
    >
      <ui-icon name="plus" [size]="18" />
    </button>
  `,
  host: {
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[class]': 'rowClasses()',
  },
})
export class UiStepper {
  readonly value = model<number>();
  readonly label = input.required<string>();
  readonly min = input(0);
  readonly max = input<number>();
  readonly step = input(1);
  readonly unit = input<string>();
  readonly decrementIcon = input<IconName>('minus');
  readonly decrementLabel = input('Moins');
  readonly incrementLabel = input('Plus');
  readonly format = input<(value: number) => string>();
  readonly block = input(false);

  protected readonly buttonClasses = BUTTON_CLASSES;
  protected readonly current = computed(() => this.value() ?? this.min());
  protected readonly lower = computed(() => round(this.current() - this.step()));
  protected readonly higher = computed(() => round(this.current() + this.step()));
  protected readonly atMin = computed(() => this.lower() < this.min());
  protected readonly atMax = computed(() => {
    const max = this.max();

    return max !== undefined && this.higher() > max;
  });
  protected readonly shown = computed(() => {
    const format = this.format();
    const current = this.current();

    return format ? format(current) : String(round(current)).replace('.', ',');
  });
  protected readonly rowClasses = computed(() => ROW_CLASSES[this.block() ? 'block' : 'inline']);
  protected readonly valueClasses = computed(() => VALUE_CLASSES[this.block() ? 'block' : 'inline']);

  protected set(next: number): void {
    this.value.set(next);
  }
}
