import { Component, computed, input } from '@angular/core';

const BASE_CLASSES =
  'inline-block box-border max-w-full m-0 px-(--space-5) py-(--space-3) rounded-(--radius-tile) bg-(--mark) text-(--mark-ink) shadow-(--lift) type-title-s tracking-[.02em] select-all';

@Component({
  selector: 'code[ui-code]',
  template: '{{ value() }}',
  host: {
    '[class]': 'classes()',
  },
})
export class UiCode {
  readonly value = input.required<string>();
  readonly fresh = input(false);

  protected readonly classes = computed(() => (this.fresh() ? `${BASE_CLASSES} slap` : BASE_CLASSES));
}
