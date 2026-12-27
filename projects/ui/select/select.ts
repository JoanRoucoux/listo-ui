import { Component, ElementRef, afterRenderEffect, computed, input, model, viewChild } from '@angular/core';

import type { Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiIcon } from '@joanroucoux/listo-ui/icon';

export type SelectOption = {
  readonly value: string;
  readonly label: string;
};

const WRAP_CLASSES =
  'relative flex items-center gap-(--space-3) box-border w-full h-(--field) px-(--space-4) rounded-(--radius-tile) bg-(--card) text-(--ink) shadow-(--outline) focus-within:shadow-[inset_0_0_0_3px_var(--focus)]';
const SELECT_CLASSES =
  'type-item absolute inset-0 w-full box-border m-0 border-0 rounded-(--radius-tile) bg-transparent text-(--ink) pr-(--space-10) outline-transparent appearance-none cursor-pointer disabled:cursor-not-allowed';
const PLAIN_CLASSES = 'pl-(--space-4)';
const TONED_CLASSES = 'pl-[calc(var(--space-4)+var(--dot)+var(--space-3))]';
const HOST_CLASSES = 'block w-full';
const OFF_CLASSES = 'opacity-45';

let nextId = 0;

@Component({
  selector: 'ui-select',
  imports: [UiIcon],
  template: `
    <label class="type-small mb-(--space-2) block text-(--muted)" [for]="id">{{ label() }}</label>
    <div [class]="wrapClasses">
      <select #select [class]="selectClasses()" [disabled]="disabled()" [id]="id" (change)="value.set(select.value)">
        @for (option of options(); track option.value) {
          <option [value]="option.value">{{ option.label }}</option>
        }
      </select>
      @if (tone(); as aisle) {
        <span
          aria-hidden="true"
          class="pointer-events-none relative size-(--dot) shrink-0 rounded-(--radius-round)"
          [style.background]="'var(--' + aisle + ')'"
        ></span>
      }
      <span aria-hidden="true" class="pointer-events-none relative ml-auto grid">
        <ui-icon name="chevron-down" [size]="20" />
      </span>
    </div>
  `,
  host: {
    '[class]': 'classes()',
  },
})
export class UiSelect {
  readonly label = input.required<string>();
  readonly options = input.required<readonly SelectOption[]>();
  readonly tone = input<Aisle>();
  readonly disabled = input(false);
  readonly value = model.required<string>();

  protected readonly id = 'ui-select-' + nextId++;
  protected readonly wrapClasses = WRAP_CLASSES;
  protected readonly classes = computed(() => (this.disabled() ? `${HOST_CLASSES} ${OFF_CLASSES}` : HOST_CLASSES));
  protected readonly selectClasses = computed(() => `${SELECT_CLASSES} ${this.tone() ? TONED_CLASSES : PLAIN_CLASSES}`);

  private readonly select = viewChild.required<ElementRef<HTMLSelectElement>>('select');

  constructor() {
    afterRenderEffect(() => {
      this.options();
      this.select().nativeElement.value = this.value();
    });
  }
}
