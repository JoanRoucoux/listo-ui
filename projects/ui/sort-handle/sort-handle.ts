import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { UiIconButton } from '@joanroucoux/listo-ui/icon-button';

import { type Lifted, liftRow, settle } from './internal/lift-row';

const START = 4;

type Control = 'grip' | 'up' | 'down';

@Component({
  selector: 'ui-sort-handle',
  imports: [UiIconButton],
  template: `
    <span class="inline-flex cursor-grab touch-none active:cursor-grabbing">
      <button
        #grip
        icon="grip"
        style="cursor: inherit"
        type="button"
        ui-icon-button
        variant="plain"
        [attr.aria-expanded]="open()"
        [attr.aria-label]="label()"
        [label]="label()"
        (click)="onClick($event)"
        (keydown.arrowdown)="onArrow($event, 1)"
        (keydown.arrowup)="onArrow($event, -1)"
        (pointerdown)="onPointerDown($event)"
      ></button>
    </span>
    @if (open()) {
      <button
        #up
        class="order-first"
        icon="chevron-up"
        type="button"
        ui-icon-button
        [attr.aria-label]="upLabel()"
        [disabled]="first()"
        [label]="upLabel()"
        (click)="step(-1, 'up')"
      ></button>
      <button
        #down
        class="order-first"
        icon="chevron-down"
        type="button"
        ui-icon-button
        [attr.aria-label]="downLabel()"
        [disabled]="last()"
        [label]="downLabel()"
        (click)="step(1, 'down')"
      ></button>
    }
  `,
  host: { class: 'inline-flex shrink-0 items-center gap-(--space-1)', 'data-sort-handle': '' },
})
export class UiSortHandle {
  readonly label = input.required<string>();
  readonly upLabel = input.required<string>();
  readonly downLabel = input.required<string>();
  readonly first = input(false);
  readonly last = input(false);

  readonly moved = output<number>();

  protected readonly open = signal(false);

  private readonly injector = inject(Injector);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly grip = viewChild.required('grip', { read: ElementRef<HTMLButtonElement> });
  private readonly up = viewChild('up', { read: ElementRef<HTMLButtonElement> });
  private readonly down = viewChild('down', { read: ElementRef<HTMLButtonElement> });
  private lifted: Lifted | null = null;
  private release: (() => void) | null = null;
  private dragged = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.release?.();
      this.lifted?.cancel();
    });
    effect((onCleanup) => {
      if (!this.open()) {
        return;
      }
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

  protected step(by: -1 | 1, control: Control): void {
    this.moved.emit(by);
    afterNextRender(() => this.focus(control), { injector: this.injector });
  }

  protected onArrow(event: Event, by: -1 | 1): void {
    event.preventDefault();
    if (by < 0 ? !this.first() : !this.last()) {
      this.step(by, 'grip');
    }
  }

  protected onClick({ detail }: MouseEvent): void {
    if (!this.dragged || !detail) {
      this.open.update((open) => !open);
    }
    this.dragged = false;
  }

  protected onPointerDown({ button, isPrimary, pointerId, clientY }: PointerEvent): void {
    if (button !== 0 || !isPrimary) {
      return;
    }
    this.release?.();
    settle();
    this.dragged = false;
    this.lifted = null;
    this.grip().nativeElement.setPointerCapture(pointerId);
    this.follow(pointerId, clientY);
  }

  private follow(pointerId: number, startY: number): void {
    const page = this.element.ownerDocument;
    const listening = new AbortController();
    const listen = (type: 'pointermove' | 'pointerup' | 'pointercancel', heard: (event: PointerEvent) => void): void =>
      page.addEventListener(type, (event) => event.pointerId === pointerId && heard(event), {
        signal: listening.signal,
      });
    const end = (kept: boolean): void => {
      this.release!();
      this.lifted?.drop(kept);
    };
    this.release = () => {
      listening.abort();
      this.release = null;
    };
    listen('pointermove', ({ clientY }) => this.drag(startY, clientY));
    listen('pointerup', () => end(true));
    listen('pointercancel', () => end(false));
  }

  private drag(startY: number, y: number): void {
    if (!this.dragged && Math.abs(y - startY) >= START) {
      this.dragged = true;
      this.open.set(false);
      this.lifted = liftRow(this.element, startY, (by) => this.moved.emit(by));
    }
    this.lifted?.move(y);
  }

  private focus(control: Control): void {
    const buttons = { grip: this.grip(), up: this.up(), down: this.down() };
    const wanted = buttons[control]?.nativeElement;
    const other = buttons[control === 'up' ? 'down' : 'up']?.nativeElement;
    (wanted?.disabled ? other : wanted)?.focus();
  }
}
