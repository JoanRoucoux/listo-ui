import { Component, computed, input } from '@angular/core';

import type { Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiIcon } from '@joanroucoux/listo-ui/icon';

export const BADGE_TONES = ['mark', 'ink', 'card'] as const;
export type BadgeTone = (typeof BADGE_TONES)[number];

export const BADGE_SIZES = ['s', 'm'] as const;
export type BadgeSize = (typeof BADGE_SIZES)[number];

const BASE_CLASSES =
  'inline-grid place-items-center shrink-0 box-border rounded-(--radius-pill) type-label tabular-nums select-none';

const TONE_CLASSES: Record<BadgeTone, string> = {
  mark: 'bg-(--mark) text-(--mark-ink)',
  ink: 'bg-(--r-ink) text-(--die)',
  card: 'bg-(--card) text-(--ink) shadow-(--outline)',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  s: 'h-(--badge) min-w-(--badge) px-(--space-1)',
  m: 'h-(--avatar-s) min-w-(--avatar-s) px-(--space-2)',
};

@Component({
  selector: 'ui-badge',
  imports: [UiIcon],
  template: `
    @if (done()) {
      <ui-icon name="check" [size]="size() === 'm' ? 16 : 14" />
    } @else {
      {{ count() }}
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() ?? null',
    '[style.color]': 'aisle() && tone() === "ink" ? "var(--" + aisle() + ")" : null',
  },
})
export class UiBadge {
  readonly count = input<number>();
  readonly done = input(false);
  readonly tone = input<BadgeTone>('mark');
  readonly size = input<BadgeSize>('s');
  readonly aisle = input<Aisle>();
  readonly label = input<string>();

  protected readonly classes = computed(
    () => `${BASE_CLASSES} ${TONE_CLASSES[this.tone()]} ${SIZE_CLASSES[this.size()]}`,
  );
}
