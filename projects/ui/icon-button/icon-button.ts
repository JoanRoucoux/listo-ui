import { Component, ElementRef, computed, inject, input } from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

export const ICON_BUTTON_VARIANTS = ['outline', 'plain', 'lift', 'ink'] as const;
export type IconButtonVariant = (typeof ICON_BUTTON_VARIANTS)[number];

const BASE_CLASSES =
  'inline-flex items-center justify-center shrink-0 box-border size-(--control) rounded-(--radius-round) no-underline cursor-pointer select-none disabled:opacity-45 disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:cursor-not-allowed';

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  outline: 'bg-transparent text-(--ink) shadow-(--outline)',
  plain: 'bg-transparent text-(--ink)',
  lift: 'press bg-(--card) text-(--ink) shadow-(--lift)',
  ink: 'bg-(--ink) text-(--paper)',
};

@Component({
  selector: 'button[ui-icon-button], a[ui-icon-button]',
  imports: [UiIcon],
  template: `<ui-icon [name]="icon()" [size]="22" />`,
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
    '[attr.aria-pressed]': 'pressed() ?? null',
  },
})
export class UiIconButton {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly variant = input<IconButtonVariant>('outline');
  readonly pressed = input<boolean>();

  protected readonly classes = computed(() => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]}`);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    if (element.localName === 'button' && !element.hasAttribute('type')) {
      element.setAttribute('type', 'button');
    }
  }
}
