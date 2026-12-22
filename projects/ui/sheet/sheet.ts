import {
  Component,
  Directive,
  ElementRef,
  computed,
  contentChild,
  effect,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { UiIcon } from '@joanroucoux/listo-ui/icon';

const OPEN_CLASSES = 'absolute inset-0 z-(--z-sheet)';
const CLOSED_CLASSES = 'hidden';

const PANEL_CLASSES =
  'rise no-scrollbar absolute inset-x-0 bottom-0 mx-auto max-w-[calc(var(--column)+2*var(--space-5))] overflow-y-auto box-border pt-[10px] px-(--space-5) rounded-t-(--radius-sheet) bg-(--card) text-(--ink) shadow-(--glass-top) outline-none';
const CLOSE_BAR_CLASSES = 'sticky top-0 z-(--z-raised) h-0 -mx-(--space-5)';
const CLOSE_CLASSES =
  'absolute -top-[2px] right-(--space-3) inline-grid place-items-center size-(--control) rounded-(--radius-round) bg-(--card) text-(--ink) no-underline shadow-(--outline) cursor-pointer';
const FOOTER_CLASSES =
  'sticky bottom-0 flex flex-col gap-(--space-3) -mx-(--space-5) px-(--space-5) bg-(--card) pt-(--space-3) pb-(--safe-bottom)';
const PANEL_PLAIN_CLASSES = 'pb-(--safe-bottom)';
const PANEL_ACTIONS_CLASSES = 'pb-0';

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
      <div aria-hidden="true" class="absolute inset-0 bg-(--scrim)" (click)="dismiss()"></div>
      <section
        #panel
        aria-modal="true"
        role="dialog"
        tabindex="-1"
        [attr.aria-labelledby]="title() ? titleId : null"
        [class]="panelClasses()"
        [style.max-height]="panelMaxHeight()"
        (keydown.shift.tab)="trap($event, true)"
        (keydown.tab)="trap($event, false)"
      >
        @if (dismissible()) {
          <div [class]="closeBarClasses">
            @if (closeHref(); as href) {
              <a [attr.aria-label]="closeLabel()" [class]="closeClasses" [href]="href" (click)="closed.emit()">
                <ui-icon name="close" [size]="18" />
              </a>
            } @else {
              <button type="button" [attr.aria-label]="closeLabel()" [class]="closeClasses" (click)="close()">
                <ui-icon name="close" [size]="18" />
              </button>
            }
          </div>
        }
        <span aria-hidden="true" class="mx-auto block h-[5px] w-[44px] rounded-(--radius-pill) bg-(--rule)"></span>
        @if (title()) {
          <h2 class="type-title-s m-0 mt-(--space-4) pr-(--row)" [id]="titleId">{{ title() }}</h2>
        }
        <ng-content />
        @if (hasActions()) {
          <div [class]="footerClasses">
            <ng-content select="[uiSheetActions]" />
          </div>
        }
      </section>
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.title]': 'null',
    '(document:keydown.escape)': 'onEscape()',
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

  protected readonly closeBarClasses = CLOSE_BAR_CLASSES;
  protected readonly closeClasses = CLOSE_CLASSES;
  protected readonly footerClasses = FOOTER_CLASSES;
  protected readonly titleId = 'ui-sheet-title-' + nextTitleId++;

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly actions = contentChild(UiSheetActions);

  protected readonly hasActions = computed(() => this.actions() !== undefined);
  protected readonly classes = computed(() => (this.open() ? OPEN_CLASSES : CLOSED_CLASSES));
  protected readonly panelMaxHeight = computed(() => `min(${this.maxHeight()}px, 100% - var(--space-6))`);
  protected readonly panelClasses = computed(
    () => `${PANEL_CLASSES} ${this.hasActions() ? PANEL_ACTIONS_CLASSES : PANEL_PLAIN_CLASSES}`,
  );

  constructor() {
    effect((onCleanup) => {
      const panel = this.panel()?.nativeElement;

      if (!panel) {
        return;
      }

      const page = panel.ownerDocument;
      const opener = page.activeElement as HTMLElement | null;

      panel.focus();
      onCleanup(() => {
        const active = page.activeElement;
        const lost = !active || active === page.body || panel.contains(active);

        if (lost && opener?.isConnected) {
          opener.focus();
        }
      });
    });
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
