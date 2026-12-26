import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, model, output } from '@angular/core';

import { AISLES, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiAvatar } from '@joanroucoux/listo-ui/avatar';
import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

export const ITEM_ROW_MODES = ['take', 'pick', 'add', 'keep', 'static'] as const;
export type ItemRowMode = (typeof ITEM_ROW_MODES)[number];

type Round = {
  readonly label: (name: string) => string;
  readonly off: IconName | null;
  readonly on: IconName;
  readonly done: string;
  readonly idle: string;
};

const MODES: Record<ItemRowMode, Round | null> = {
  take: {
    label: (name) => 'Prendre ' + name,
    off: null,
    on: 'check',
    done: 'text-(--muted) line-through',
    idle: '',
  },
  pick: { label: (name) => 'Ajouter ' + name, off: null, on: 'check', done: '', idle: 'text-(--muted)' },
  add: { label: (name) => 'Mettre ' + name + ' sur la liste', off: 'plus', on: 'check', done: '', idle: '' },
  keep: {
    label: (name) => 'Garder ' + name,
    off: 'plus',
    on: 'close',
    done: '',
    idle: 'text-(--muted) line-through',
  },
  static: null,
};

const ROW_CLASSES = 'flex items-stretch w-full min-h-(--row) box-border text-(--ink)';
const SEPARATOR_CLASSES = 'border-t-2 border-dashed border-(--rule)';
const BODY_CLASSES =
  'flex flex-1 min-w-0 flex-col justify-center gap-(--space-1) box-border py-(--space-3) pl-(--space-4) pr-(--space-2) border-0 bg-transparent text-(--ink) text-left';
const PRESSABLE_CLASSES =
  'cursor-pointer select-none focus-visible:outline-offset-[-3px] active:bg-(--paper-2) disabled:opacity-45 disabled:cursor-not-allowed';
const ACTION_CLASSES = 'grid shrink-0 w-[72px] place-items-center border-0 p-0 bg-transparent text-(--ink)';
const DISC_CLASSES = 'grid place-items-center size-(--avatar-s) rounded-(--radius-round)';
const LIME_CLASSES = 'bg-(--mark) text-(--mark-ink)';
const OUTLINE_CLASSES = 'shadow-(--outline)';
const QUANTITY_CLASSES = 'type-button-s tabular-nums whitespace-nowrap';
const EDITABLE_CLASSES = 'underline decoration-dashed decoration-2 decoration-(--rule) underline-offset-4';

@Component({
  selector: 'ui-item-row',
  imports: [NgTemplateOutlet, UiAvatar, UiIcon],
  template: `
    <ng-template #text>
      <span [class]="nameClasses()">
        @if (parts(); as part) {
          <span class="text-(--muted)">{{ part[0] }}</span>
          <span>{{ part[1] }}</span>
          <span class="text-(--muted)">{{ part[2] }}</span>
        } @else {
          {{ name() }}
        }
      </span>
      @if (quantity() || origin() || place()) {
        <span class="type-small flex flex-wrap items-center gap-x-(--space-2) gap-y-0 text-(--muted)">
          @if (quantity()) {
            <span [class]="quantityClasses()">{{ quantity() }}</span>
          }
          @if (addedBy() && !note()) {
            <span size="xs" ui-avatar [name]="addedBy()"></span>
          }
          @if (place()) {
            <span
              aria-hidden="true"
              class="size-(--dot) shrink-0 rounded-(--radius-round)"
              [style.background]="'var(--' + aisle() + ')'"
            ></span>
          }
          @if (origin() || place()) {
            <span>{{ origin() || place() }}</span>
          }
        </span>
      }
    </ng-template>
    @if (openable()) {
      <button
        type="button"
        [attr.aria-expanded]="expanded() ?? null"
        [class]="openClasses"
        [disabled]="disabled()"
        (click)="opened.emit()"
      >
        <ng-container *ngTemplateOutlet="text" />
      </button>
    } @else {
      <span [class]="bodyClasses">
        <ng-container *ngTemplateOutlet="text" />
      </span>
    }
    @if (openable() && !round()) {
      <span aria-hidden="true" class="grid shrink-0 place-items-center pr-(--space-4)">
        <ui-icon name="chevron-right" [size]="18" />
      </span>
    }
    @if (round(); as kind) {
      <button
        type="button"
        [attr.aria-label]="actionLabel() ?? kind.label(name())"
        [attr.aria-pressed]="checked()"
        [class]="actionClasses"
        [disabled]="disabled()"
        (click)="checked.set(!checked())"
      >
        <span aria-hidden="true" [class]="discClasses()">
          @if (glyph(); as icon) {
            <ui-icon [name]="icon" [size]="18" />
          }
        </span>
      </button>
    }
  `,
  host: {
    '[class]': 'classes()',
  },
})
export class UiItemRow {
  readonly name = input.required<string>();
  readonly match = input<readonly [number, number]>();
  readonly quantity = input<string>();
  readonly note = input<string>();
  readonly addedBy = input<string>();
  readonly aisle = input<Aisle>();
  readonly aisleName = input<string>();
  readonly mode = input<ItemRowMode>('take');
  readonly checked = model(false);
  readonly openable = input(false);
  readonly expanded = input<boolean>();
  readonly actionLabel = input<string>();
  readonly disabled = input(false);
  readonly separator = input(true);

  readonly opened = output<void>();

  protected readonly bodyClasses = BODY_CLASSES;
  protected readonly openClasses = `${BODY_CLASSES} ${PRESSABLE_CLASSES}`;
  protected readonly actionClasses = `${ACTION_CLASSES} ${PRESSABLE_CLASSES}`;
  protected readonly round = computed(() => MODES[this.mode()]);
  protected readonly classes = computed(() => (this.separator() ? `${ROW_CLASSES} ${SEPARATOR_CLASSES}` : ROW_CLASSES));
  private readonly tone = computed(() => {
    const round = this.round();

    return round ? (this.checked() ? round.done : round.idle) : '';
  });
  protected readonly nameClasses = computed(() => `type-item wrap-anywhere ${this.tone()}`);
  protected readonly quantityClasses = computed(() => {
    const tone = this.tone();
    const editable = this.openable() && !tone.includes('line-through') ? EDITABLE_CLASSES : '';

    return `${QUANTITY_CLASSES} ${tone || 'text-(--ink)'} ${editable}`;
  });
  protected readonly parts = computed(() => {
    const match = this.match();
    const name = this.name();

    return match ? [name.slice(0, match[0]), name.slice(match[0], match[1]), name.slice(match[1])] : null;
  });
  protected readonly origin = computed(() => this.note() ?? (this.addedBy() ? 'Ajouté par ' + this.addedBy() : null));
  protected readonly place = computed(() => {
    const aisle = this.aisle();

    return !this.origin() && aisle ? (this.aisleName() ?? AISLES[aisle]) : null;
  });
  protected readonly glyph = computed(() => {
    const round = this.round();

    return round ? (this.checked() ? round.on : round.off) : null;
  });
  protected readonly discClasses = computed(() => {
    const lime = this.checked() && this.glyph() === 'check';

    return `${DISC_CLASSES} ${lime ? LIME_CLASSES : OUTLINE_CLASSES}`;
  });
}
