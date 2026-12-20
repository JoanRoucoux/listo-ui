import { Component, ElementRef, computed, inject, input, model } from '@angular/core';

import { UiBadge } from '@joanroucoux/listo-ui/badge';
import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

const BASE_CLASSES =
  'type-button-s inline-flex items-center justify-center gap-(--space-2) box-border h-(--control) px-(--space-4) rounded-(--radius-pill) whitespace-nowrap no-underline cursor-pointer select-none disabled:bg-transparent disabled:text-(--muted) disabled:shadow-(--outline-rule) disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:text-(--muted) aria-disabled:shadow-(--outline-rule) aria-disabled:cursor-not-allowed';

const OFF_CLASSES = 'bg-transparent text-(--ink) shadow-(--outline)';
const ON_CLASSES = 'bg-(--ink) text-(--paper)';

@Component({
  selector: 'button[ui-chip], a[ui-chip]',
  imports: [UiIcon, UiBadge],
  template: `
    @if (icon(); as name) {
      <ui-icon [name]="name" [size]="18" />
    }
    <span><ng-content /></span>
    @if (badgeCount() !== undefined) {
      <ui-badge size="s" [count]="badgeCount()" />
    }
    @if (chevron()) {
      <ui-icon name="chevron-down" [size]="14" />
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.aria-pressed]': 'isToggle() ? pressed() : null',
    '(click)': 'flip()',
  },
})
export class UiChip {
  readonly icon = input<IconName>();
  readonly chevron = input(false);
  readonly count = input<number | string>();
  readonly toggle = input(false);
  readonly pressed = model(false);

  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly isToggle = computed(() => this.toggle() && this.#element.localName === 'button');
  protected readonly badgeCount = computed(() => this.count() as number | undefined);
  protected readonly classes = computed(
    () => `${BASE_CLASSES} ${this.isToggle() && this.pressed() ? ON_CLASSES : OFF_CLASSES}`,
  );

  constructor() {
    if (this.#element.localName === 'button' && !this.#element.hasAttribute('type')) {
      this.#element.setAttribute('type', 'button');
    }
  }

  protected flip(): void {
    if (this.isToggle()) {
      this.pressed.update((value) => !value);
    }
  }
}
