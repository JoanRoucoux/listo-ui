import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';
import { playMotion } from '@joanroucoux/listo-ui/motion';

export const SWIPE_ACTION_TONES = ['ink', 'danger'] as const;
export type SwipeActionTone = (typeof SWIPE_ACTION_TONES)[number];

export type SwipeAction = {
  readonly id: string;
  readonly label: string;
  readonly icon: IconName;
  readonly tone?: SwipeActionTone;
};

type Drag = {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly from: number;
  at: number;
  on: boolean;
  readonly touch: boolean;
};

const FRONT_CLASSES = 'relative z-1 bg-(--card)';
const SETTLE_CLASSES =
  'transition-[translate] duration-(--dur-medium) ease-(--ease-drawer) motion-reduce:transition-none';
const STRIP_CLASSES = 'absolute inset-y-0 right-0 flex';
const STRIP_SHOWN_CLASSES = 'opacity-100';
const STRIP_HIDDEN_CLASSES = 'opacity-0 transition-[opacity] duration-0 delay-(--dur-medium) motion-reduce:delay-0';
const ACTION_CLASSES =
  'flex flex-col items-center justify-center gap-(--space-1) box-border w-[84px] h-full border-0 px-(--space-1) cursor-pointer select-none type-badge focus-visible:outline-offset-[-5px] focus-visible:outline-current';
const TONE_CLASSES: Record<SwipeActionTone, string> = {
  ink: 'bg-(--ink) text-(--paper)',
  danger: 'bg-(--error) text-(--card)',
};

const START = 8;
const WIDTH = 84;
const CLICK_DELAY = 300;
const HOLD = 500;
const REST = { translate: '0 0' };
const PEEK = { translate: '-72px 0' };

@Component({
  selector: 'ui-swipe-row',
  imports: [UiIcon],
  template: `
    <div #front data-swipe-front [class]="frontClasses()" [style.translate]="shift() + 'px 0'">
      <ng-content />
    </div>
    <div
      #strip
      data-swipe-actions
      [class]="stripClasses()"
      (focusin)="onFocusIn($event)"
      (focusout)="onFocusOut($event)"
    >
      @for (action of actions(); track action.id) {
        <button type="button" [class]="actionClasses(action)" (click)="run(action.id)">
          @if (dressed() || open()) {
            <ui-icon [name]="action.icon" [size]="20" />
          }
          <span
            >{{ action.label }} <span class="sr-only">{{ name() }}</span></span
          >
        </button>
      }
    </div>
  `,
  host: {
    class: 'block relative overflow-hidden rounded-[inherit] touch-pan-y [-webkit-touch-callout:none]',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerEnd($event)',
    '(pointercancel)': 'onPointerEnd($event)',
    '(contextmenu)': 'onContextMenu($event)',
    '(dragstart)': '$event.preventDefault()',
  },
})
export class UiSwipeRow {
  readonly name = input.required<string>();
  readonly actions = input.required<readonly SwipeAction[]>();
  readonly open = model(false);

  readonly action = output<string>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly strip = viewChild.required<ElementRef<HTMLElement>>('strip');
  private readonly offset = signal<number | null>(null);
  private readonly full = computed(() => this.actions().length * WIDTH);
  private readonly front = viewChild.required<ElementRef<HTMLElement>>('front');
  private drag: Drag | null = null;
  private held: number | null = null;
  private readonly peeking = signal<Animation | undefined>(undefined);
  private hold: ReturnType<typeof setTimeout> | undefined;
  private releasedAt = -Infinity;

  protected readonly dressed = signal(false);
  protected readonly shift = computed(() => this.offset() ?? (this.open() ? -this.full() : 0));
  protected readonly frontClasses = computed(() =>
    this.offset() === null ? `${FRONT_CLASSES} ${SETTLE_CLASSES}` : FRONT_CLASSES,
  );
  protected readonly stripClasses = computed(() => {
    const shown = this.open() || this.peeking() !== undefined || this.offset() !== null;

    return `${STRIP_CLASSES} ${shown ? STRIP_SHOWN_CLASSES : STRIP_HIDDEN_CLASSES}`;
  });

  constructor() {
    this.element.addEventListener('click', (event) => this.onClickCapture(event), { capture: true });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.hold));
    effect((onCleanup) => {
      if (!this.open()) {
        return;
      }
      this.dressed.set(true);
      const page = this.element.ownerDocument;
      const closeOutside = (event: Event): void => {
        if (!this.element.contains(event.target as Node)) {
          this.open.set(false);
        }
      };
      page.addEventListener('pointerdown', closeOutside);
      onCleanup(() => page.removeEventListener('pointerdown', closeOutside));
    });
  }

  peek(): void {
    if (!this.full() || this.drag || this.held !== null || this.open()) {
      return;
    }
    this.dressed.set(true);
    this.peeking()?.cancel();
    const animation = playMotion(
      this.front().nativeElement,
      [REST, { ...PEEK, offset: 0.35 }, { ...PEEK, offset: 0.6 }, REST],
      { duration: '--dur-peek', easing: '--ease-move' },
    );
    this.peeking.set(animation);
    const rest = (): void => {
      if (this.peeking() === animation) {
        this.peeking.set(undefined);
      }
    };
    animation?.finished.then(() => {
      animation.cancel();
      rest();
    }, rest);
  }

  protected actionClasses(action: SwipeAction): string {
    return `${ACTION_CLASSES} ${TONE_CLASSES[action.tone ?? 'ink']}`;
  }

  protected run(id: string): void {
    this.open.set(false);
    this.action.emit(id);
  }

  protected onFocusIn(event: FocusEvent): void {
    if ((event.target as HTMLElement).matches(':focus-visible')) {
      this.open.set(true);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.strip().nativeElement.contains(event.relatedTarget as Node | null)) {
      this.open.set(false);
    }
  }

  protected onContextMenu(event: Event): void {
    if (this.held !== null || (this.drag && this.drag.touch)) {
      event.preventDefault();
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    this.dressed.set(true);
    this.releasedAt = -Infinity;
    this.held = null;
    clearTimeout(this.hold);
    this.peeking()?.cancel();

    if (
      !this.full() ||
      !event.isPrimary ||
      event.button !== 0 ||
      (event.target as Element).closest('[data-sort-handle]')
    ) {
      return;
    }

    this.drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: this.open() ? -this.full() : 0,
      at: 0,
      on: false,
      touch: event.pointerType !== 'mouse',
    };

    if (this.drag.touch && !this.open()) {
      this.hold = setTimeout(() => this.onHold(event.pointerId), HOLD);
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    const drag = this.drag;

    if (drag?.id !== event.pointerId) {
      return;
    }

    if (!drag.touch && !drag.on && event.buttons === 0) {
      this.drag = null;
      return;
    }

    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;

    if (Math.max(Math.abs(dx), Math.abs(dy)) >= START) {
      clearTimeout(this.hold);
    }

    if (!drag.on) {
      if (Math.abs(dy) > START && Math.abs(dy) >= Math.abs(dx)) {
        this.drag = null;
        return;
      }

      if (Math.abs(dx) < START || (dx > 0 && !this.open())) {
        return;
      }

      drag.on = true;
      this.element.setPointerCapture(event.pointerId);
    }

    drag.at = Math.max(-this.full(), Math.min(0, drag.from + dx));
    this.offset.set(drag.at);
  }

  protected onPointerEnd(event: PointerEvent): void {
    const drag = this.drag;

    clearTimeout(this.hold);

    if (this.held === event.pointerId) {
      this.held = null;
      this.releasedAt = event.timeStamp;
      return;
    }

    if (drag?.id !== event.pointerId) {
      return;
    }

    this.drag = null;

    if (!drag.on) {
      return;
    }

    this.offset.set(null);

    if (event.type === 'pointerup') {
      this.releasedAt = event.timeStamp;
      this.open.set(drag.at < -this.full() * (this.open() ? 0.75 : 0.25));
    }
  }

  private onHold(pointerId: number): void {
    this.drag = null;
    this.held = pointerId;
    this.open.set(true);
  }

  private onClickCapture(event: MouseEvent): void {
    const swiped = event.timeStamp - this.releasedAt < CLICK_DELAY;
    const onAction = this.strip().nativeElement.contains(event.target as Node);

    this.releasedAt = -Infinity;

    if (!swiped && (!this.open() || !this.full() || onAction)) {
      return;
    }

    if (!swiped) {
      this.open.set(false);
    }

    event.preventDefault();
    event.stopPropagation();
  }
}
