import { Component, ElementRef, computed, inject, input } from '@angular/core';

export const CARD_SIZES = ['m', 'l'] as const;
export type CardSize = (typeof CARD_SIZES)[number];

export const CARD_PADDINGS = ['m', 'none'] as const;
export type CardPadding = (typeof CARD_PADDINGS)[number];

const BASE_CLASSES = 'block box-border min-w-0 bg-(--card) text-(--ink) rounded-(--radius-card) no-underline text-left';

const SIZE_CLASSES: Record<CardSize, string> = {
  m: 'shadow-(--lift)',
  l: 'shadow-(--lift-l)',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  m: 'p-(--space-4)',
  none: 'p-0 overflow-hidden',
};

const PRESS_CLASSES = 'press cursor-pointer select-none';
const BUTTON_CLASSES = 'w-full border-0';

@Component({
  selector: 'section[ui-card], div[ui-card], a[ui-card], button[ui-card]',
  template: '<ng-content />',
  host: {
    '[class]': 'classes()',
  },
})
export class UiCard {
  readonly size = input<CardSize>('m');
  readonly padding = input<CardPadding>('m');

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly classes = computed(() => {
    const base = `${BASE_CLASSES} ${SIZE_CLASSES[this.size()]} ${PADDING_CLASSES[this.padding()]}`;

    switch (this.element.localName) {
      case 'a':
        return `${base} ${PRESS_CLASSES}`;
      case 'button':
        return `${base} ${BUTTON_CLASSES} ${PRESS_CLASSES}`;
      default:
        return base;
    }
  });

  constructor() {
    if (this.element.localName === 'button' && !this.element.hasAttribute('type')) {
      this.element.setAttribute('type', 'button');
    }
  }
}
