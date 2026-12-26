import {
  Component,
  Directive,
  ElementRef,
  afterEveryRender,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { UiIcon } from '@joanroucoux/listo-ui/icon';
import { playMotion, sendOff } from '@joanroucoux/listo-ui/motion';

import { type LetGo, dragToDismiss } from './internal/drag';

const OPEN_CLASSES = 'absolute inset-0 z-(--z-sheet)';
const CLOSED_CLASSES = 'hidden';

const PANEL_CLASSES =
  'sheet-in no-scrollbar absolute inset-x-0 bottom-0 mx-auto max-w-[calc(var(--column)+2*var(--space-5))] flex flex-col overflow-y-auto box-border rounded-t-(--radius-sheet) bg-(--card) text-(--ink) shadow-(--glass-top) outline-none';
const HEADER_CLASSES = 'relative shrink-0 px-(--space-5) pt-[10px] pb-(--space-1)';
const HEADER_GRAB_CLASSES = 'touch-none cursor-grab active:cursor-grabbing select-none';
const CLOSE_CLASSES =
  'absolute top-(--space-2) right-(--space-3) z-(--z-raised) inline-grid place-items-center size-(--control) rounded-(--radius-round) bg-transparent text-(--ink) no-underline shadow-(--outline) cursor-pointer';
const BODY_CLASSES =
  'relative no-scrollbar min-h-0 overflow-y-auto overscroll-contain px-(--space-5) scroll-py-(--space-3) focus-visible:-outline-offset-3 [@media(max-height:300px)]:shrink-0 [@media(max-height:300px)]:overscroll-auto';
const BODY_PLAIN_CLASSES = 'pb-(--safe-bottom)';
const BODY_ACTIONS_CLASSES = 'pb-[6px]';
const BODY_BESIDE_CLOSE_CLASSES = 'pr-(--row)';
const FOOTER_CLASSES = 'shrink-0 flex flex-col gap-(--space-3) px-(--space-5) pt-(--space-3) pb-(--safe-bottom)';

const REST = { at: 0, shade: 1, duration: '--dur-medium' } as const;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let nextTitleId = 0;

@Directive({ selector: '[uiSheetActions]' })
export class UiSheetActions {}

@Component({
  selector: 'ui-sheet',
  imports: [UiIcon],
  template: `
    @if (open()) {
      <div #layer class="absolute inset-0 z-(--z-sheet)">
        <div #scrim aria-hidden="true" class="sheet-shade absolute inset-0 bg-(--scrim)" (click)="dismiss()"></div>
        <section
          #panel
          aria-modal="true"
          role="dialog"
          tabindex="-1"
          [attr.aria-labelledby]="title() ? titleId : null"
          [class]="panelClasses"
          [style.max-height]="panelMaxHeight()"
          (keydown.shift.tab)="trap($event, true)"
          (keydown.tab)="trap($event, false)"
        >
          <div #header [class]="headerClasses()">
            @if (dismissible()) {
              @if (closeHref(); as href) {
                <a [attr.aria-label]="closeLabel()" [class]="closeClasses" [href]="href" (click)="closed.emit()">
                  <ui-icon name="close" [size]="18" />
                </a>
              } @else {
                <button type="button" [attr.aria-label]="closeLabel()" [class]="closeClasses" (click)="close()">
                  <ui-icon name="close" [size]="18" />
                </button>
              }
            }
            @if (dismissible()) {
              <span
                aria-hidden="true"
                class="mx-auto block h-[5px] w-[44px] rounded-(--radius-pill) bg-(--muted) opacity-50"
              ></span>
            }
            @if (title()) {
              <h2 class="type-title-s m-0 mt-(--space-4) pr-(--row) wrap-break-word" [id]="titleId">{{ title() }}</h2>
            }
          </div>
          <div #body [attr.tabindex]="bodyStop() ? 0 : null" [class]="bodyClasses()">
            <ng-content />
          </div>
          @if (hasActions()) {
            <div data-sheet-actions [class]="footerClasses">
              <ng-content select="[uiSheetActions]" />
            </div>
          }
        </section>
      </div>
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.title]': 'null',
    '(document:keydown.escape)': 'onEscape()',
    '(window:resize)': 'measureBody()',
  },
})
export class UiSheet {
  readonly open = model(true);
  readonly title = input<string>();
  readonly closeLabel = input('Fermer');
  readonly closeHref = input<string>();
  readonly dismissible = input(true);
  readonly maxHeight = input(790);

  readonly closed = output<void>();

  protected readonly panelClasses = PANEL_CLASSES;
  protected readonly closeClasses = CLOSE_CLASSES;
  protected readonly footerClasses = FOOTER_CLASSES;
  protected readonly titleId = 'ui-sheet-title-' + nextTitleId++;

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly layer = viewChild<ElementRef<HTMLElement>>('layer');
  private readonly scrim = viewChild<ElementRef<HTMLElement>>('scrim');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly header = viewChild<ElementRef<HTMLElement>>('header');
  private readonly body = viewChild<ElementRef<HTMLElement>>('body');
  private readonly actions = contentChild(UiSheetActions);

  protected readonly hasActions = computed(() => this.actions() !== undefined);
  protected readonly classes = computed(() => (this.open() ? OPEN_CLASSES : CLOSED_CLASSES));
  protected readonly headerClasses = computed(() =>
    this.dismissible() ? `${HEADER_CLASSES} ${HEADER_GRAB_CLASSES}` : HEADER_CLASSES,
  );
  protected readonly panelMaxHeight = computed(() => `min(${this.maxHeight()}px, 100% - var(--space-6))`);
  protected readonly bodyClasses = computed(() => {
    const spacing = this.hasActions() ? BODY_ACTIONS_CLASSES : BODY_PLAIN_CLASSES;
    const beside = !this.title() && this.dismissible() ? ' ' + BODY_BESIDE_CLOSE_CLASSES : '';

    return `${BODY_CLASSES} ${spacing}${beside}`;
  });
  protected readonly bodyStop = signal(false);

  constructor() {
    afterEveryRender(() => this.measureBody());

    effect((onCleanup) => {
      const panel = this.panel()?.nativeElement;

      if (!panel) {
        return;
      }

      const page = panel.ownerDocument;
      const opener = page.activeElement as HTMLElement | null;
      const container = this.element.offsetParent;
      const layer = this.layer()!.nativeElement;
      const scrim = this.scrim()!.nativeElement;
      const body = this.body()!.nativeElement;
      const header = this.header()!.nativeElement;
      let scrolled = 0;
      let settled = false;
      let letGo: LetGo | undefined;

      body.addEventListener('scroll', () => (scrolled = body.scrollTop), { passive: true });
      panel.addEventListener('animationend', ({ target }) => (settled ||= target === panel));
      dragToDismiss(
        { header, panel, scrim },
        {
          enabled: () => this.dismissible(),
          grabbed: () => {
            settled = true;
            letGo = undefined;
          },
          thrown: (thrown) => {
            letGo = thrown;
            this.dismiss();
          },
        },
      );
      panel.focus({ preventScroll: true });
      onCleanup(() => {
        const active = page.activeElement;
        const lost = !active || active === page.body || panel.contains(active);

        if (lost && opener?.isConnected) {
          opener.focus();
        }

        if (settled && container?.isConnected) {
          sendOff(
            layer,
            () => {
              container.prepend(layer);
              body.scrollTop = scrolled;
            },
            () => {
              const { at, shade, duration } = letGo ?? REST;
              const motion = { duration, easing: '--ease-drawer' } as const;

              playMotion(scrim, [{ opacity: shade }, { opacity: 0 }], motion);

              return playMotion(panel, [{ translate: `0 ${at}px` }, { translate: '0 100%' }], motion);
            },
          );
        }
      });
    });
  }

  protected measureBody(): void {
    const body = this.body()?.nativeElement;

    this.bodyStop.set(!!body && body.scrollHeight > body.clientHeight && !body.querySelector(FOCUSABLE));
  }

  protected trap(event: Event, backwards: boolean): void {
    const panel = event.currentTarget as HTMLElement;
    const stops = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (stop) => stop.getClientRects().length > 0,
    );
    const edge = backwards ? stops[0] : stops.at(-1);
    const active = panel.ownerDocument.activeElement;

    if (!edge) {
      event.preventDefault();
      return;
    }

    if (active === edge || (backwards && active === panel)) {
      event.preventDefault();
      (backwards ? stops.at(-1) : stops[0])?.focus();
    }
  }

  protected close(): void {
    this.open.set(false);
    this.closed.emit();
  }

  protected dismiss(): void {
    if (!this.dismissible()) {
      return;
    }

    const href = this.closeHref();

    if (href) {
      this.closed.emit();
      window.location.assign(href);
    } else {
      this.close();
    }
  }

  protected onEscape(): void {
    if (this.open()) {
      this.dismiss();
    }
  }
}
