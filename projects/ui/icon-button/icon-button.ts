import { Component, ElementRef, computed, inject, input } from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

export const ICON_BUTTON_VARIANTS = ['outline', 'plain', 'lift', 'ink', 'accent'] as const;
export type IconButtonVariant = (typeof ICON_BUTTON_VARIANTS)[number];

const BASE_CLASSES =
  'inline-flex items-center justify-center shrink-0 box-border size-(--control) no-underline cursor-pointer select-none disabled:opacity-45 disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:cursor-not-allowed';

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  outline: 'rounded-(--radius-round) bg-transparent text-(--ink) shadow-(--outline)',
  plain: 'rounded-(--radius-round) bg-transparent text-(--ink)',
  lift: 'press rounded-(--radius-round) bg-(--card) text-(--ink) shadow-(--lift)',
  ink: 'rounded-(--radius-round) bg-(--ink) text-(--paper)',
  accent: 'press rounded-(--radius-tile) bg-(--accent) text-(--accent-ink) shadow-(--lift)',
};

@Component({
  selector: 'button[ui-icon-button], a[ui-icon-button]',
  imports: [UiIcon],
  template: `<ui-icon [name]="icon()" [size]="22" />`,
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
    '[attr.aria-pressed]': 'isButton ? (pressed() ?? null) : null',
  },
})
export class UiIconButton {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly variant = input<IconButtonVariant>('outline');
  readonly pressed = input<boolean>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly isButton = this.element.localName === 'button';
  protected readonly classes = computed(() => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]}`);

  constructor() {
    if (this.isButton && !this.element.hasAttribute('type')) {
      this.element.setAttribute('type', 'button');
    }
  }
}
