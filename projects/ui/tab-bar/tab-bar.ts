import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  contentChildren,
  inject,
  input,
  signal,
} from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

import { injectShrinkOnScroll } from './internal/shrink-on-scroll';

const HOST_CLASSES = 'pointer-events-none grid grid-cols-3 box-border h-(--tabbar) px-[6px]';
const STATIC_CLASSES = 'relative';
const FLOATING_CLASSES = 'absolute inset-x-(--space-5) bottom-[26px] z-(--z-bar)';

const GLASS_CLASSES = 'glass shadow-(--glass-rim) box-border p-[6px] rounded-(--radius-pill) forced-colors:border';
const PILL_CLASSES = `${GLASS_CLASSES} col-span-full grid grid-cols-subgrid h-(--tabbar) -mx-[6px] origin-left`;
const ROUND_CLASSES = `${GLASS_CLASSES} absolute top-0 left-0 size-(--tabbar) cursor-pointer touch-manipulation`;
const DISC_CLASSES = 'grid size-full place-items-center rounded-(--radius-pill) bg-(--ink) text-(--paper)';

const TRANSITION_CLASSES =
  'transition-[opacity,scale] duration-(--dur-short) ease-(--ease-out) motion-reduce:transition-[opacity]';

const SHOWN_CLASSES = 'opacity-100 scale-100 pointer-events-auto';
const PILL_HIDDEN_CLASSES = 'opacity-0 scale-90 motion-reduce:scale-100 pointer-events-none';
const ROUND_HIDDEN_CLASSES = 'opacity-0 scale-80 motion-reduce:scale-100 pointer-events-none';

const TAB_CLASSES =
  'flex flex-col items-center justify-center gap-(--space-1) rounded-(--radius-pill) no-underline cursor-pointer type-tab';
const TAB_CURRENT_CLASSES = 'bg-(--ink) text-(--paper)';
const TAB_IDLE_CLASSES = 'text-(--ink)';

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

  readonly glyph = computed(() => (this.current() ? (this.iconCurrent() ?? this.icon()) : this.icon()));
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

@Component({
  selector: 'nav[ui-tab-bar]',
  imports: [UiIcon],
  template: `
    <div data-tab-bar-full [class]="pillClasses()" (focusin)="expand()">
      <ng-content />
    </div>
    <button
      aria-hidden="true"
      data-tab-bar-round
      tabindex="-1"
      type="button"
      [class]="roundClasses()"
      (click)="expand(); $any($event.currentTarget).blur()"
    >
      <span [class]="discClasses">
        @if (currentTab(); as tab) {
          <ui-icon [name]="tab.glyph()" [size]="22" />
        }
      </span>
    </button>
  `,
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
  },
})
export class UiTabBar {
  readonly floating = input(false);
  readonly label = input('Navigation principale');
  readonly scroller = input<HTMLElement | null>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly tabs = contentChildren(UiTab, { descendants: true });
  private readonly scroll = injectShrinkOnScroll(
    this.scroller,
    () => this.host.querySelector('[data-tab-bar-full] :focus-visible') !== null,
  );
  private readonly rendered = signal(false);

  protected readonly discClasses = DISC_CLASSES;
  protected readonly currentTab = computed(() => this.tabs().find((tab) => tab.current()));
  private readonly shrunk = computed(() => this.scroll.shrunk() && this.currentTab() !== undefined);

  protected readonly classes = computed(() => `${HOST_CLASSES} ${this.floating() ? FLOATING_CLASSES : STATIC_CLASSES}`);
  protected readonly pillClasses = computed(() =>
    this.layer(PILL_CLASSES, this.shrunk() ? PILL_HIDDEN_CLASSES : SHOWN_CLASSES),
  );
  protected readonly roundClasses = computed(() =>
    this.layer(ROUND_CLASSES, this.shrunk() ? SHOWN_CLASSES : ROUND_HIDDEN_CLASSES),
  );

  constructor() {
    afterNextRender(() => this.rendered.set(true));
  }

  protected expand(): void {
    this.scroll.expand();
  }

  private layer(base: string, state: string): string {
    return this.rendered() ? `${base} ${TRANSITION_CLASSES} ${state}` : `${base} ${state}`;
  }
}
