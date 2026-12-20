import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-counter',
  template: `
    <span class="type-title tabular-nums">{{ value() }}</span>
    <span class="type-label">{{ label() }}</span>
  `,
  host: {
    class:
      'inline-flex items-center shrink-0 gap-(--space-2) h-(--field) pl-(--space-3) pr-(--space-4) m-0 box-border rounded-(--radius-tile) bg-(--mark) text-(--mark-ink) shadow-(--lift)',
  },
})
export class UiCounter {
  readonly value = input.required<number>();
  readonly label = input('à prendre');
}
