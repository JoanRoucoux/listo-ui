import { Component, ElementRef, computed, inject, input } from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

const BAR_CLASSES =
  'glass shadow-(--glass-rim) grid grid-cols-3 box-border h-(--tabbar) p-[6px] rounded-(--radius-pill)';
const FLOATING_CLASSES = 'absolute inset-x-(--space-5) bottom-[26px] z-(--z-bar)';

const TAB_CLASSES =
  'flex flex-col items-center justify-center gap-(--space-1) rounded-(--radius-pill) no-underline cursor-pointer type-tab';
const TAB_CURRENT_CLASSES = 'bg-(--ink) text-(--paper)';
const TAB_IDLE_CLASSES = 'text-(--ink)';

@Component({
  selector: 'nav[ui-tab-bar]',
  template: '<ng-content />',
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
  },
})
export class UiTabBar {
  readonly floating = input(false);
  readonly label = input('Navigation principale');

  protected readonly classes = computed(() => (this.floating() ? `${BAR_CLASSES} ${FLOATING_CLASSES}` : BAR_CLASSES));
}

@Component({
  selector: 'a[ui-tab]',
  imports: [UiIcon],
  template: `
    <ui-icon [name]="glyph()" [size]="22" />
    <span>{{ label() }}</span>
  `,
  host: {
    '[class]': 'classes()',
    '[attr.aria-current]': 'current() ? "page" : null',
  },
})
export class UiTab {
  readonly label = input.required<string>();
  readonly icon = input.required<IconName>();
  readonly iconCurrent = input<IconName>();
  readonly current = input(false);

  protected readonly glyph = computed(() => (this.current() ? (this.iconCurrent() ?? this.icon()) : this.icon()));
  protected readonly classes = computed(
    () => `${TAB_CLASSES} ${this.current() ? TAB_CURRENT_CLASSES : TAB_IDLE_CLASSES}`,
  );

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    if (!element.hasAttribute('href')) {
      element.setAttribute('href', '#');
    }
  }
}
