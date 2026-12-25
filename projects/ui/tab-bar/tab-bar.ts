import { Component, ElementRef, computed, contentChildren, forwardRef, inject, input } from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

import { injectShrinkOnScroll } from './internal/shrink-on-scroll';

const MOVE_CLASSES =
  'transition-[translate] duration-(--dur-long) ease-(--ease-move) will-change-[translate] motion-reduce:transition-none';
const FADE_CLASSES = 'transition-[opacity] duration-(--dur-medium) ease-(--ease-move) motion-reduce:transition-none';

const HOST_CLASSES = 'pointer-events-none h-(--tabbar)';
const STATIC_CLASSES = 'relative';
const FLOATING_CLASSES = 'absolute inset-x-(--space-5) bottom-[26px] z-(--z-bar)';

const SHADOW_CLASSES = `absolute inset-0 rounded-(--radius-pill) shadow-(--float) ${FADE_CLASSES}`;
const WINDOW_CLASSES =
  'absolute inset-0 overflow-clip rounded-(--radius-pill) before:absolute before:inset-y-0 before:left-0 before:z-1 before:w-[calc(var(--tabbar)/2)] before:rounded-l-(--radius-pill) before:border before:border-r-0 before:border-(--glass-edge)';
const GLASS_CLASSES = `glass absolute inset-0 overflow-clip rounded-(--radius-pill) after:absolute after:inset-y-0 after:right-0 after:left-[calc(var(--tabbar)/2)] after:rounded-r-(--radius-pill) after:border after:border-l-0 after:border-(--glass-edge) ${MOVE_CLASSES}`;
const GLASS_FOLDED_CLASSES = '[translate:calc(var(--tabbar)-100%)_0]';
const ROW_CLASSES = `absolute inset-0 box-border grid grid-cols-4 p-[6px] ${MOVE_CLASSES}`;
const ROW_FOLDED_CLASSES = 'pointer-events-none [translate:calc(100%-var(--tabbar))_0]';
const ROUND_CLASSES = `absolute top-0 left-0 size-(--tabbar) cursor-pointer touch-manipulation rounded-(--radius-pill) bg-transparent shadow-(--float) ${FADE_CLASSES}`;

const TAB_CLASSES =
  'flex flex-col items-center justify-center gap-(--space-1) rounded-(--radius-pill) no-underline cursor-pointer type-tab';
const TAB_CURRENT_CLASSES = `relative z-1 text-(--paper) ${MOVE_CLASSES}`;
const TAB_IDLE_CLASSES = `text-(--ink) ${FADE_CLASSES}`;
const CAP_CLASSES = `absolute inset-0 before:absolute before:inset-y-0 before:w-[calc(var(--tabbar)-12px)] before:rounded-(--radius-pill) before:bg-(--ink) ${MOVE_CLASSES}`;
const LEFT_CAP_CLASSES = `${CAP_CLASSES} before:left-0`;
const RIGHT_CAP_CLASSES = `${CAP_CLASSES} before:right-0`;
const MIDDLE_CLASSES =
  'absolute inset-y-0 inset-x-[calc(var(--tabbar)/2-6px)] bg-(--ink) transition-[scale] duration-(--dur-long) ease-(--ease-move) will-change-[scale] motion-reduce:transition-none';
const ICON_CLASSES = `relative ${MOVE_CLASSES}`;
const LABEL_CLASSES =
  'relative transition-[opacity] duration-(--dur-short) ease-(--ease-move) motion-reduce:transition-none';

@Component({
  selector: 'a[ui-tab]',
  imports: [UiIcon],
  template: `
    @if (current()) {
      <span aria-hidden="true" class="absolute inset-0" data-tab-disc>
        <span [class]="leftCapClasses()"></span>
        <span [class]="middleClasses()"></span>
        <span [class]="rightCapClasses()"></span>
      </span>
    }
    <ui-icon [class]="iconClasses()" [name]="glyph()" [size]="22" />
    <span [class]="labelClasses()">{{ label() }}</span>
  `,
  host: {
    '[class]': 'classes()',
    '[style.translate]': 'place()',
    '[attr.aria-current]': 'current() ? "page" : null',
  },
})
export class UiTab {
  readonly label = input.required<string>();
  readonly icon = input.required<IconName>();
  readonly iconCurrent = input<IconName>();
  readonly current = input(false);

  protected readonly glyph = computed(() => (this.current() ? (this.iconCurrent() ?? this.icon()) : this.icon()));
  private readonly bar = inject<UiTabBar>(
    forwardRef(() => UiTabBar),
    { optional: true },
  );
  private readonly folded = computed(() => this.bar?.folded() ?? false);
  protected readonly place = computed(() => (this.folded() && this.current() ? this.bar!.placeOf(this) : null));
  protected readonly leftCapClasses = computed(
    () => `${LEFT_CAP_CLASSES} ${this.folded() ? '[translate:calc(50%-var(--tabbar)/2+6px)_0]' : ''}`,
  );
  protected readonly rightCapClasses = computed(
    () => `${RIGHT_CAP_CLASSES} ${this.folded() ? '[translate:calc(var(--tabbar)/2-6px-50%)_0]' : ''}`,
  );
  protected readonly middleClasses = computed(
    () => `${MIDDLE_CLASSES} ${this.folded() ? '[scale:0_1]' : '[scale:1_1]'}`,
  );
  protected readonly iconClasses = computed(
    () => `${ICON_CLASSES} ${this.place() ? '[translate:0_var(--space-2)]' : '[translate:0_0]'}`,
  );
  protected readonly labelClasses = computed(() => `${LABEL_CLASSES} ${this.place() ? 'opacity-0' : 'opacity-100'}`);
  protected readonly classes = computed(() =>
    this.current()
      ? `${TAB_CLASSES} ${TAB_CURRENT_CLASSES}`
      : `${TAB_CLASSES} ${TAB_IDLE_CLASSES} ${this.folded() ? 'opacity-0' : 'opacity-100'}`,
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
  template: `
    <span aria-hidden="true" [class]="shadowClasses()"></span>
    <div [class]="windowClasses">
      <div data-tab-bar-glass [class]="glassClasses()">
        <div data-tab-bar-full [class]="rowClasses()" (focusin)="expand()">
          <ng-content />
        </div>
      </div>
    </div>
    <button
      aria-hidden="true"
      data-tab-bar-round
      tabindex="-1"
      type="button"
      [class]="roundClasses()"
      (click)="expand(); $any($event.currentTarget).blur()"
    ></button>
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

  readonly folded = computed(() => this.scroll.shrunk() && this.tabs().some((tab) => tab.current()));

  protected readonly classes = computed(() => `${HOST_CLASSES} ${this.floating() ? FLOATING_CLASSES : STATIC_CLASSES}`);
  protected readonly windowClasses = WINDOW_CLASSES;
  protected readonly shadowClasses = computed(() => `${SHADOW_CLASSES} ${this.folded() ? 'opacity-0' : 'opacity-100'}`);
  protected readonly glassClasses = computed(
    () => `${GLASS_CLASSES} ${this.folded() ? GLASS_FOLDED_CLASSES : '[translate:0_0]'}`,
  );
  protected readonly rowClasses = computed(
    () => `${ROW_CLASSES} ${this.folded() ? ROW_FOLDED_CLASSES : 'pointer-events-auto [translate:0_0]'}`,
  );
  protected readonly roundClasses = computed(
    () =>
      `${ROUND_CLASSES} ${this.folded() ? 'opacity-100 pointer-events-auto delay-160' : 'opacity-0 pointer-events-none'}`,
  );

  placeOf(tab: UiTab): string {
    return `calc(var(--tabbar) / 2 - 6px - ${(this.tabs().indexOf(tab) + 0.5) * 100}%) 0`;
  }

  protected expand(): void {
    this.scroll.expand();
  }
}
