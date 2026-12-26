import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { AISLES, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiAvatar } from '@joanroucoux/listo-ui/avatar';
import { UiIcon } from '@joanroucoux/listo-ui/icon';
import { playMotion, sendOff } from '@joanroucoux/listo-ui/motion';

export const TOAST_WHO_TONES = ['self', 'other'] as const;
export type ToastWhoTone = (typeof TOAST_WHO_TONES)[number];

export const TOAST_PLACEMENTS = ['top', 'bottom'] as const;
export type ToastPlacement = (typeof TOAST_PLACEMENTS)[number];

const BASE_CLASSES =
  'flex items-center gap-(--space-3) box-border min-h-(--row) py-(--space-2) pr-(--space-2) pl-(--space-3) rounded-(--radius-tile) bg-(--card) text-(--ink) shadow-[var(--lift),var(--float)]';
const PLACES: Record<ToastPlacement, { readonly enter: string; readonly at: string; readonly away: string }> = {
  top: {
    enter: 'drop',
    at: 'absolute top-[max(50px,env(safe-area-inset-top))] inset-x-(--space-3) mx-auto max-w-(--column) z-(--z-toast)',
    away: '0 -24px',
  },
  bottom: {
    enter: 'rise',
    at: 'absolute bottom-[calc(26px+var(--tabbar)+var(--space-3))] inset-x-(--space-5) mx-auto max-w-(--column) z-(--z-toast)',
    away: '0 24px',
  },
};
const LEAVE = { duration: '--dur-medium', easing: '--ease-drawer' } as const;
const CLOAKED_CLASSES = 'sr-only';

@Component({
  selector: 'ui-toast',
  imports: [UiAvatar, UiIcon],
  template: `
    @if (ready()) {
      @if (who()) {
        <span size="s" ui-avatar [name]="who()" [tone]="whoTone()"></span>
      }
      <span class="flex min-w-0 flex-1 flex-col gap-(--space-1)">
        <span class="type-meta">{{ title() }}</span>
        @if (secondLine()) {
          <span class="type-small flex items-center gap-(--space-2) text-(--muted)">
            @if (aisle() && name()) {
              <span
                aria-hidden="true"
                class="size-(--dot) shrink-0 rounded-(--radius-round)"
                [style.background]="'var(--' + aisle() + ')'"
              ></span>
            }
            {{ secondLine() }}
          </span>
        }
      </span>
      @if (actionLabel()) {
        <button
          class="type-button-s inline-flex h-(--control) shrink-0 cursor-pointer items-center rounded-(--radius-pill) bg-(--ink) px-(--space-3) text-(--paper) select-none"
          type="button"
          (click)="action.emit()"
        >
          {{ actionLabel() }}
        </button>
      }
      @if (closable()) {
        <button
          class="inline-grid size-(--control) shrink-0 cursor-pointer place-items-center rounded-(--radius-round) bg-transparent text-(--ink)"
          type="button"
          [attr.aria-label]="closeLabel()"
          (click)="closed.emit()"
        >
          <ui-icon name="close" [size]="18" />
        </button>
      }
    }
  `,
  host: {
    role: 'status',
    '[class]': 'classes()',
    '[attr.title]': 'null',
  },
})
export class UiToast {
  readonly who = input<string>();
  readonly whoTone = input<ToastWhoTone>('other');
  readonly title = input.required<string>();
  readonly detail = input<string>();
  readonly aisle = input<Aisle>();
  readonly aisleName = input<string>();
  readonly floating = input(false);
  readonly placement = input<ToastPlacement>('top');
  readonly actionLabel = input<string>();
  readonly closable = input(false);
  readonly closeLabel = input('Fermer');

  readonly action = output<void>();
  readonly closed = output<void>();

  protected readonly ready = signal(false);
  protected readonly name = computed(() => {
    const aisle = this.aisle();

    return this.aisleName() ?? (aisle ? AISLES[aisle] : undefined);
  });
  protected readonly secondLine = computed(() => {
    const name = this.name();
    const detail = this.detail();

    return name ? name + (detail ? ', ' + detail : '') : detail;
  });
  protected readonly classes = computed(() => {
    if (!this.ready()) {
      return CLOAKED_CLASSES;
    }

    const { enter, at } = PLACES[this.placement()];

    return `${BASE_CLASSES} ${enter}${this.floating() ? ' ' + at : ''}`;
  });

  constructor() {
    const toast = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let container: Element | null = null;

    afterNextRender(() => this.ready.set(true));
    afterRenderEffect(() => {
      container = this.ready() && this.floating() ? toast.offsetParent : null;
    });
    inject(DestroyRef).onDestroy(() => {
      if (container?.isConnected) {
        const place = container;

        sendOff(
          toast,
          () => place.prepend(toast),
          () =>
            playMotion(
              toast,
              [
                { translate: '0 0', opacity: 1 },
                { translate: PLACES[this.placement()].away, opacity: 0 },
              ],
              LEAVE,
            ),
        );
      }
    });
  }
}
