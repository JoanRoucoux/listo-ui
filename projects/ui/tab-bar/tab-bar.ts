import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

import { injectShrinkOnScroll } from './internal/shrink-on-scroll';

const HOST_CLASSES = 'pointer-events-none grid grid-cols-4 box-border h-(--tabbar) px-[6px]';
const STATIC_CLASSES = 'relative';
const FLOATING_CLASSES = 'absolute inset-x-(--space-5) bottom-[26px] z-(--z-bar)';

const GLASS_CLASSES = 'glass shadow-(--glass-rim) box-border p-[6px] rounded-(--radius-pill) forced-colors:border';
const PILL_CLASSES = `${GLASS_CLASSES} col-span-full grid grid-cols-subgrid h-(--tabbar) -mx-[6px]`;
const ROUND_CLASSES = `${GLASS_CLASSES} absolute top-0 left-0 size-(--tabbar) cursor-pointer touch-manipulation`;
const DISC_CLASSES = 'grid size-full place-items-center rounded-(--radius-pill) bg-(--ink) text-(--paper)';

const PILL_MOVE_CLASSES =
  'transition-[clip-path,opacity] [transition-duration:var(--dur-medium),0ms] ease-(--ease-drawer) motion-reduce:transition-[opacity] motion-reduce:duration-(--dur-micro)';
const PILL_LEAVE_CLASSES = '[transition-delay:0ms,var(--dur-medium)] motion-reduce:delay-0';
const ROUND_MOVE_CLASSES = 'transition-[opacity] duration-(--dur-micro) ease-(--ease-out)';
const ROUND_ENTER_CLASSES = 'delay-120 motion-reduce:delay-0';

const PILL_SHOWN_CLASSES = 'opacity-100 pointer-events-auto [clip-path:inset(-32px_-32px_-48px_round_var(--tabbar))]';
const PILL_HIDDEN_CLASSES =
  'opacity-0 pointer-events-none [clip-path:inset(0_calc(100%-var(--tabbar))_0_0_round_var(--tabbar))] motion-reduce:[clip-path:none]';
const ROUND_SHOWN_CLASSES = 'opacity-100 pointer-events-auto';
const ROUND_HIDDEN_CLASSES = 'opacity-0 pointer-events-none';

const TAB_CLASSES =
  'flex flex-col items-center justify-center gap-(--space-1) rounded-(--radius-pill) no-underline cursor-pointer type-tab';
const TAB_CURRENT_CLASSES = 'bg-(--ink) text-(--paper)';
const TAB_IDLE_CLASSES = 'text-(--ink)';
const TAB_MOVE_CLASSES =
  'transition-[translate,clip-path] duration-(--dur-medium) ease-(--ease-drawer) motion-reduce:transition-none motion-reduce:translate-none!';
const TAB_WHOLE_CLASSES = '[clip-path:inset(-6px_round_var(--tabbar))]';
const TAB_SHRUNK_CLASSES =
  '[clip-path:inset(0_calc(50%-var(--tabbar)/2+6px)_round_var(--tabbar))] motion-reduce:[clip-path:none]';
const PART_MOVE_CLASSES =
  'transition-[translate,opacity] duration-(--dur-medium) ease-(--ease-drawer) motion-reduce:transition-none motion-reduce:translate-none!';

@Component({
  selector: 'a[ui-tab]',
  imports: [UiIcon],
  template: `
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

  readonly glyph = computed(() => (this.current() ? (this.iconCurrent() ?? this.icon()) : this.icon()));
  private readonly bar = inject<UiTabBar>(
    forwardRef(() => UiTabBar),
    { optional: true },
  );
  protected readonly place = computed(() => this.bar?.placeOf(this) ?? null);
  protected readonly iconClasses = computed(
    () => `${PART_MOVE_CLASSES} ${this.place() ? 'translate-y-(--space-2)' : 'translate-y-0'}`,
  );
  protected readonly labelClasses = computed(
    () => `${PART_MOVE_CLASSES} ${this.place() ? 'opacity-0' : 'opacity-100'}`,
  );
  protected readonly classes = computed(() =>
    this.current()
      ? `${TAB_CLASSES} ${TAB_CURRENT_CLASSES} ${TAB_MOVE_CLASSES} ${this.place() ? TAB_SHRUNK_CLASSES : TAB_WHOLE_CLASSES}`
      : `${TAB_CLASSES} ${TAB_IDLE_CLASSES}`,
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
    this.shrunk()
      ? this.layer(PILL_CLASSES, `${PILL_MOVE_CLASSES} ${PILL_LEAVE_CLASSES}`, PILL_HIDDEN_CLASSES)
      : this.layer(PILL_CLASSES, PILL_MOVE_CLASSES, PILL_SHOWN_CLASSES),
  );
  protected readonly roundClasses = computed(() =>
    this.shrunk()
      ? this.layer(ROUND_CLASSES, `${ROUND_MOVE_CLASSES} ${ROUND_ENTER_CLASSES}`, ROUND_SHOWN_CLASSES)
      : this.layer(ROUND_CLASSES, ROUND_MOVE_CLASSES, ROUND_HIDDEN_CLASSES),
  );

  constructor() {
    afterNextRender(() => this.rendered.set(true));
  }

  placeOf(tab: UiTab): string | null {
    const middle = this.tabs().indexOf(tab) + 0.5;

    return this.shrunk() && tab.current() ? `calc(var(--tabbar) / 2 - 6px - ${middle * 100}%) 0` : null;
  }

  protected expand(): void {
    this.scroll.expand();
  }

  private layer(base: string, move: string, state: string): string {
    return this.rendered() ? `${base} ${move} ${state}` : `${base} ${state}`;
  }
}
