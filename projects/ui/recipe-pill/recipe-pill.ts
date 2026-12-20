import { Component, ElementRef, computed, inject, input } from '@angular/core';

import { UiBadge } from '@joanroucoux/listo-ui/badge';

const BASE_CLASSES =
  'inline-flex items-center shrink-0 gap-(--space-2) h-(--control) pl-(--space-2) pr-(--space-4) box-border border-0 rounded-(--radius-pill) bg-(--ink) text-(--paper) type-meta whitespace-nowrap no-underline select-none';

const LINK_CLASSES = 'cursor-pointer active:opacity-80';

@Component({
  selector: 'a[ui-recipe-pill], button[ui-recipe-pill], span[ui-recipe-pill]',
  imports: [UiBadge],
  template: `
    <ui-badge aria-hidden="true" size="s" [count]="left()" [done]="left() === 0" />
    <span>{{ name() }}</span>
    <span class="sr-only">, {{ description() }}</span>
  `,
  host: {
    '[class]': 'classes()',
  },
})
export class UiRecipePill {
  readonly name = input.required<string>();
  readonly left = input(0);
  readonly total = input<number>();

  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly classes = computed(
    () => `${BASE_CLASSES}${this.#element.localName === 'span' ? '' : ' ' + LINK_CLASSES}`,
  );

  protected readonly description = computed(() => {
    const left = this.left();
    const total = this.total();

    if (left === 0) {
      return 'Tous les ingrédients sont pris';
    }

    const noun = left + (left > 1 ? ' ingrédients' : ' ingrédient');

    return total ? `${noun} sur ${total} à prendre` : `${noun} à prendre`;
  });

  constructor() {
    if (this.#element.localName === 'button' && !this.#element.hasAttribute('type')) {
      this.#element.setAttribute('type', 'button');
    }
  }
}
