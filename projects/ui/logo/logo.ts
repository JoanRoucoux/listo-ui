import { Component, computed, input } from '@angular/core';

export const LOGO_SIZES = ['s', 'l'] as const;
export type LogoSize = (typeof LOGO_SIZES)[number];

const BASE_CLASSES =
  'inline-block box-border rounded-(--radius-pill) bg-(--accent) text-(--accent-ink) no-underline whitespace-nowrap';

const SIZE_CLASSES: Record<LogoSize, string> = {
  s: 'type-brand pt-[6px] pb-(--space-1) px-[14px] shadow-(--lift)',
  l: 'type-hero pt-(--space-3) pb-[6px] px-[28px] shadow-(--lift-xl)',
};

@Component({
  selector: 'a[ui-logo], span[ui-logo]',
  template: '<ng-content>Listo</ng-content>',
  host: {
    '[class]': 'classes()',
  },
})
export class UiLogo {
  readonly size = input<LogoSize>('s');

  protected readonly classes = computed(() => `${BASE_CLASSES} ${SIZE_CLASSES[this.size()]}`);
}
