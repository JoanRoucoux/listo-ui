import { Component, computed, input } from '@angular/core';

import type { Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

export const TAG_TONES = ['outline', 'mark', 'ink', 'card'] as const;
export type TagTone = (typeof TAG_TONES)[number];

export const TAG_SIZES = ['s', 'm'] as const;
export type TagSize = (typeof TAG_SIZES)[number];

const BASE_CLASSES =
  'inline-flex items-center shrink-0 box-border gap-(--space-1) rounded-(--radius-pill) whitespace-nowrap select-none';

const WRAP_BASE_CLASSES =
  'inline-flex items-center box-border gap-(--space-1) rounded-(--radius-pill) select-none py-(--space-1) max-w-full min-w-0 whitespace-normal wrap-anywhere';

const TONE_CLASSES: Record<TagTone, string> = {
  outline: 'bg-transparent text-(--ink) shadow-(--outline)',
  mark: 'bg-(--mark) text-(--mark-ink)',
  ink: 'bg-(--ink) text-(--paper)',
  card: 'bg-(--card) text-(--ink) shadow-(--lift)',
};

const AISLE_CLASSES = 'text-(--r-ink) shadow-(--lift)';

const SIZE_CLASSES: Record<TagSize, string> = {
  s: 'h-(--badge) px-(--space-3) type-label',
  m: 'h-[36px] px-(--space-4) type-button-s',
};

const WRAP_SIZE_CLASSES: Record<TagSize, string> = {
  s: 'min-h-(--badge) px-(--space-3) type-label',
  m: 'min-h-[36px] px-(--space-4) type-button-s',
};

@Component({
  selector: 'ui-tag',
  imports: [UiIcon],
  template: `
    @if (check()) {
      <span
        aria-hidden="true"
        class="inline-grid size-[20px] shrink-0 place-items-center rounded-(--radius-round) bg-(--mark) text-(--mark-ink)"
      >
        <ui-icon name="check" [size]="12" />
      </span>
    }
    @if (icon(); as name) {
      <ui-icon [name]="name" [size]="size() === 'm' ? 18 : 16" />
    }
    <span><ng-content /></span>
  `,
  host: {
    '[class]': 'classes()',
    '[style.background]': 'fill()',
  },
})
export class UiTag {
  readonly tone = input<TagTone>('outline');
  readonly aisle = input<Aisle>();
  readonly icon = input<IconName>();
  readonly check = input(false);
  readonly size = input<TagSize>('s');
  readonly wrap = input(false);

  protected readonly classes = computed(() => {
    const look = this.aisle() ? AISLE_CLASSES : TONE_CLASSES[this.tone()];

    const [base, sizes] = this.wrap() ? [WRAP_BASE_CLASSES, WRAP_SIZE_CLASSES] : [BASE_CLASSES, SIZE_CLASSES];

    return base + ' ' + look + ' ' + sizes[this.size()];
  });
  protected readonly fill = computed(() => {
    const aisle = this.aisle();

    return aisle ? 'var(--' + aisle + ')' : null;
  });
}
