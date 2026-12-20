import { Component, ElementRef, computed, inject, input } from '@angular/core';

import type { Aisle } from '@joanroucoux/listo-ui/aisle-tag';

export const STICKER_BADGE_TONES = ['mark', 'accent'] as const;
export type StickerBadgeTone = (typeof STICKER_BADGE_TONES)[number];
export const STICKER_BADGE_SHAPES = ['round', 'pill'] as const;
export type StickerBadgeShape = (typeof STICKER_BADGE_SHAPES)[number];
export const STICKER_BADGE_SIZES = ['s', 'm', 'l'] as const;
export type StickerBadgeSize = (typeof STICKER_BADGE_SIZES)[number];

const SHAPE_CLASSES: Record<StickerBadgeShape, Record<StickerBadgeSize, string>> = {
  round: {
    s: 'size-[76px] rounded-(--radius-round) text-[15px]',
    m: 'size-[92px] rounded-(--radius-round) text-[12px]',
    l: 'size-[124px] rounded-(--radius-round) text-[16px]',
  },
  pill: {
    s: 'w-[104px] h-[70px] rounded-(--radius-pill) text-[15px]',
    m: 'w-[104px] h-[70px] rounded-(--radius-pill) text-[12px]',
    l: 'w-[140px] h-[95px] rounded-(--radius-pill) text-[16px]',
  },
};
const FACE_CLASSES =
  'grid place-items-center box-border px-(--space-2) text-center leading-[1.08] [hyphens:manual] font-(family-name:--font-display)';
const FILL_CLASSES: Record<StickerBadgeTone, string> = {
  mark: 'bg-(--mark) text-(--r-ink)',
  accent: 'bg-(--accent) text-(--accent-ink)',
};
const AISLE_FILL_CLASSES = 'text-(--r-ink)';
const EARNED_CLASSES = 'shadow-(--lift)';
const LOCKED_CLASSES = 'border-2 border-dashed border-(--ink) text-(--muted) bg-transparent';
const PRESS_CLASSES = 'press';
const FRESH_CLASSES = 'slap';
const ROOT_CLASSES = 'inline-flex flex-col items-center gap-(--space-3) box-border';
const BUTTON_CLASSES =
  'cursor-pointer select-none border-0 bg-transparent p-(--space-1) rounded-(--radius-tile) text-(--ink)';

@Component({
  selector: 'div[ui-sticker-badge], button[ui-sticker-badge]',
  template: `
    <span [class]="faceClasses()" [style.background]="faceBackground()">
      {{ title() }}
      @if (caption()) {
        <span class="sr-only">{{ ' ' }}</span>
      }
    </span>
    @if (caption()) {
      <span class="type-small text-center text-(--muted)">{{ caption() }}</span>
    }
    @if (button) {
      <span class="sr-only">{{ ' ' + (label() ?? status()) }}</span>
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.title]': 'null',
    '[attr.role]': '!button && label() ? "img" : null',
    '[attr.aria-label]': '!button ? (label() ?? null) : null',
  },
})
export class UiStickerBadge {
  readonly title = input.required<string>();
  readonly caption = input<string>();
  readonly earned = input(true);
  readonly aisle = input<Aisle>();
  readonly tone = input<StickerBadgeTone>('mark');
  readonly shape = input<StickerBadgeShape>('round');
  readonly size = input<StickerBadgeSize>('m');
  readonly fresh = input(false);
  readonly label = input<string>();
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly button = this.element.localName === 'button';
  protected readonly classes = computed(() => (this.button ? ROOT_CLASSES + ' ' + BUTTON_CLASSES : ROOT_CLASSES));
  protected readonly faceBackground = computed(() => {
    const aisle = this.aisle();
    return this.earned() && aisle ? 'var(--' + aisle + ')' : null;
  });
  protected readonly faceClasses = computed(() => {
    const earned = this.earned();
    const fill = earned ? (this.aisle() ? AISLE_FILL_CLASSES : FILL_CLASSES[this.tone()]) : '';
    return [
      FACE_CLASSES,
      SHAPE_CLASSES[this.shape()][this.size()],
      this.button ? PRESS_CLASSES : '',
      earned ? EARNED_CLASSES : LOCKED_CLASSES,
      fill,
      earned && this.fresh() ? FRESH_CLASSES : '',
    ]
      .filter(Boolean)
      .join(' ');
  });
  protected readonly status = computed(() => (this.earned() ? 'obtenu' : 'à débloquer'));

  constructor() {
    if (this.button && !this.element.hasAttribute('type')) {
      this.element.setAttribute('type', 'button');
    }
  }
}
