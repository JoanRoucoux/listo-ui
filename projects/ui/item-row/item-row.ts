import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, computed, inject, input, model } from '@angular/core';

import { AISLES, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiAvatar } from '@joanroucoux/listo-ui/avatar';
import { UiCheck } from '@joanroucoux/listo-ui/check';

export const CHECK_PLACEMENTS = ['start', 'end'] as const;
export type CheckPlacement = (typeof CHECK_PLACEMENTS)[number];

export const ITEM_ROW_MODES = ['take', 'pick', 'static'] as const;
export type ItemRowMode = (typeof ITEM_ROW_MODES)[number];

const BASE_CLASSES =
  'flex items-center gap-(--space-3) w-full min-h-(--row) py-(--space-3) pl-(--space-4) pr-(--row-end,var(--space-4)) box-border border-0 bg-transparent text-(--ink) text-left cursor-pointer select-none focus-visible:outline-offset-[-3px] active:bg-(--paper-2) disabled:opacity-45 disabled:cursor-not-allowed';
const STATIC_CLASSES =
  'flex items-center gap-(--space-3) w-full min-h-(--row) py-(--space-3) pl-(--space-4) pr-(--row-end,var(--space-4)) box-border text-(--ink) text-left';
const SEPARATOR_CLASSES = 'border-t-2 border-dashed border-(--rule)';
const NAME_CLASSES = 'type-item';
const NAME_DONE_CLASSES = 'type-item text-(--muted) line-through';

@Component({
  selector: 'button[ui-item-row], div[ui-item-row]',
  imports: [NgTemplateOutlet, UiAvatar, UiCheck],
  template: `
    <ng-template #box><span ui-check [checked]="checked()"></span></ng-template>
    @if (showCheck() && checkPlacement() !== 'end') {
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
    @if (showCheck() && checkPlacement() === 'end') {
      <ng-container *ngTemplateOutlet="box" />
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.aria-pressed]': 'pressable() ? checked() : null',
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
  readonly mode = input<ItemRowMode>('take');
  readonly checkPlacement = input<CheckPlacement>('start');
  readonly checked = model(false);
  readonly check = input(true);
  readonly separator = input(true);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isButton = this.element.localName === 'button';
  protected readonly isStatic = computed(() => this.mode() === 'static' || !this.isButton);
  protected readonly pressable = computed(() => this.isButton && !this.isStatic());
  protected readonly showCheck = computed(() => this.check() && !this.isStatic());
  protected readonly classes = computed(() => {
    const base = this.isStatic() ? STATIC_CLASSES : BASE_CLASSES;

    return this.separator() ? base + ' ' + SEPARATOR_CLASSES : base;
  });
  protected readonly nameClasses = computed(() =>
    this.mode() === 'take' && this.checked() && this.check() ? NAME_DONE_CLASSES : NAME_CLASSES,
  );
  protected readonly sub = computed(() => this.note() ?? (this.addedBy() ? 'Ajouté par ' + this.addedBy() : null));
  protected readonly aisleLine = computed(() => {
    const aisle = this.aisle();
    return !this.sub() && aisle ? (this.aisleName() ?? AISLES[aisle]) : null;
  });
  protected readonly fill = computed(() => 'var(--' + this.aisle() + ')');

  constructor() {
    if (this.isButton && !this.element.hasAttribute('type')) {
      this.element.setAttribute('type', 'button');
    }
  }

  protected toggle(): void {
    if (!this.pressable()) {
      return;
    }

    this.checked.update((value) => !value);
  }
}
