import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, computed, inject, input, model } from '@angular/core';

import { AISLES, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiAvatar } from '@joanroucoux/listo-ui/avatar';
import { UiCheck } from '@joanroucoux/listo-ui/check';

export const CHECK_PLACEMENTS = ['start', 'end'] as const;
export type CheckPlacement = (typeof CHECK_PLACEMENTS)[number];

const BASE_CLASSES =
  'flex items-center gap-(--space-3) w-full min-h-(--row) py-(--space-3) px-(--space-4) box-border border-0 bg-transparent text-(--ink) text-left cursor-pointer select-none focus-visible:outline-offset-[-3px] active:bg-(--paper-2) disabled:opacity-45 disabled:cursor-not-allowed';
const SEPARATOR_CLASSES = 'border-t-2 border-dashed border-(--rule)';
const NAME_CLASSES = 'type-item';
const NAME_DONE_CLASSES = 'type-item text-(--muted) line-through';

@Component({
  selector: 'button[ui-item-row]',
  imports: [NgTemplateOutlet, UiAvatar, UiCheck],
  template: `
    <ng-template #box><span ui-check [checked]="checked()" [decorative]="true"></span></ng-template>
    @if (check() && checkPlacement() !== 'end') {
      <ng-container *ngTemplateOutlet="box" />
    }
    <span class="flex min-w-0 flex-1 flex-col gap-(--space-1)">
      <span [class]="nameClasses()">{{ name() }}</span>
      @if (sub()) {
        <span class="type-small flex items-center gap-(--space-2) text-(--muted)">
          @if (addedBy()) {
            <span size="xs" ui-avatar [name]="addedBy()"></span>
          }
          <span>{{ sub() }}</span>
        </span>
      } @else if (aisleLine()) {
        <span class="type-small flex items-center gap-(--space-2) text-(--muted)">
          <span
            aria-hidden="true"
            class="size-(--dot) shrink-0 rounded-(--radius-round)"
            [style.background]="fill()"
          ></span>
          <span>{{ aisleLine() }}</span>
        </span>
      }
    </span>
    @if (quantity()) {
      <span class="type-button-s shrink-0 text-(--ink) tabular-nums">{{ quantity() }}</span>
    }
    @if (check() && checkPlacement() === 'end') {
      <ng-container *ngTemplateOutlet="box" />
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.aria-pressed]': 'checked()',
    '(click)': 'toggle()',
  },
})
export class UiItemRow {
  readonly name = input.required<string>();
  readonly quantity = input<string>();
  readonly note = input<string>();
  readonly addedBy = input<string>();
  readonly aisle = input<Aisle>();
  readonly aisleName = input<string>();
  readonly checkPlacement = input<CheckPlacement>('start');
  readonly checked = model(false);
  readonly check = input(true);
  readonly separator = input(true);
  protected readonly classes = computed(() =>
    this.separator() ? BASE_CLASSES + ' ' + SEPARATOR_CLASSES : BASE_CLASSES,
  );
  protected readonly nameClasses = computed(() => (this.checked() && this.check() ? NAME_DONE_CLASSES : NAME_CLASSES));
  protected readonly sub = computed(() => this.note() ?? (this.addedBy() ? 'Ajouté par ' + this.addedBy() : null));
  protected readonly aisleLine = computed(() => {
    const aisle = this.aisle();
    return !this.sub() && aisle ? (this.aisleName() ?? AISLES[aisle]) : null;
  });
  protected readonly fill = computed(() => 'var(--' + this.aisle() + ')');

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    if (!element.hasAttribute('type')) {
      element.setAttribute('type', 'button');
    }
  }

  protected toggle(): void {
    this.checked.update((value) => !value);
  }
}
