import { Component, ElementRef, computed, inject, input } from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

export const BUTTON_VARIANTS = ['primary', 'secondary', 'ink', 'mark'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export const BUTTON_SIZES = ['l', 'm'] as const;
export type ButtonSize = (typeof BUTTON_SIZES)[number];

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-(--space-2) box-border rounded-(--radius-pill) whitespace-nowrap no-underline cursor-pointer select-none disabled:opacity-45 disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:cursor-not-allowed';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'press bg-(--accent) text-(--accent-ink) shadow-(--lift-l)',
  secondary: 'bg-transparent text-(--ink) shadow-(--outline) active:bg-(--paper-2)',
  ink: 'press bg-(--ink) text-(--paper) shadow-(--lift-l)',
  mark: 'press bg-(--mark) text-(--mark-ink) shadow-(--lift)',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  l: 'h-(--control-l) px-(--space-6) type-button',
  m: 'h-(--control) px-(--space-4) type-button-s',
};

const BLOCK_CLASSES = 'w-full';

@Component({
  selector: 'button[ui-button], a[ui-button]',
  imports: [UiIcon],
  template: `
    @if (icon(); as name) {
      <ui-icon [name]="name" [size]="size() === 'l' ? 22 : 18" />
    }
    <span><ng-content /></span>
  `,
  host: {
    '[class]': 'classes()',
  },
})
export class UiButton {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('l');
  readonly block = input(false);
  readonly icon = input<IconName>();

  protected readonly classes = computed(
    () =>
      `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]} ${SIZE_CLASSES[this.size()]}${this.block() ? ' ' + BLOCK_CLASSES : ''}`,
  );

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    if (element.localName === 'button' && !element.hasAttribute('type')) {
      element.setAttribute('type', 'button');
    }
  }
}
