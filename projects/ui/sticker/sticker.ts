import { Component, ElementRef, computed, inject, input, output } from '@angular/core';

import type { Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiAvatar } from '@joanroucoux/listo-ui/avatar';
import { UiIcon } from '@joanroucoux/listo-ui/icon';

export const STICKER_TAKEN_BY_TONES = ['self', 'other'] as const;
export type StickerTakenByTone = (typeof STICKER_TAKEN_BY_TONES)[number];

const BASE_CLASSES =
  'press inline-flex items-center gap-(--space-2) h-(--control) pl-(--space-2) pr-(--space-3) box-border border-0 rounded-(--radius-pill) text-(--r-ink) type-label cursor-pointer select-none shadow-(--lift)';
const FRESH_CLASSES = 'slap';

@Component({
  selector: 'button[ui-sticker]',
  imports: [UiAvatar, UiIcon],
  template: `
    <span
      aria-hidden="true"
      class="grid size-(--badge) shrink-0 place-items-center rounded-(--radius-round) bg-(--r-ink)"
      [style.color]="fill()"
    >
      <ui-icon name="check" [size]="15" />
    </span>
    <span>
      <span class="sr-only">Remettre </span>{{ name() }}
      @if (quantity()) {
        {{ ' ' }}
      } @else {
        <span class="sr-only">{{ tail() }}</span>
      }
    </span>
    @if (quantity()) {
      <span>
        {{ quantity() }}
        <span class="sr-only">{{ tail() }}</span>
      </span>
    }
    @if (takenBy(); as who) {
      <span size="xs" ui-avatar [label]="'Pris par ' + who" [name]="who" [tone]="takenByTone()"></span>
    }
  `,
  host: {
    '[class]': 'classes()',
    '[style.background]': 'fill()',
    '(click)': 'toggled.emit()',
  },
})
export class UiSticker {
  readonly aisle = input.required<Aisle>();
  readonly name = input.required<string>();
  readonly quantity = input<string>();
  readonly takenBy = input<string>();
  readonly takenByTone = input<StickerTakenByTone>('other');
  readonly fresh = input(false);
  readonly toggled = output<void>();
  protected readonly tail = computed(() => ' sur la liste' + (this.takenBy() ? ', ' : ''));
  protected readonly fill = computed(() => 'var(--' + this.aisle() + ')');
  protected readonly classes = computed(() => (this.fresh() ? BASE_CLASSES + ' ' + FRESH_CLASSES : BASE_CLASSES));

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    if (!element.hasAttribute('type')) {
      element.setAttribute('type', 'button');
    }
  }
}
