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
  'rise no-scrollbar absolute inset-x-0 bottom-0 overflow-y-auto box-border pt-[10px] px-(--space-5) rounded-t-(--radius-sheet) bg-(--card) text-(--ink) shadow-(--glass-top) outline-none';
const CLOSE_CLASSES =
  'absolute top-(--space-2) right-(--space-3) inline-grid place-items-center size-(--control) rounded-(--radius-round) bg-transparent text-(--ink) no-underline shadow-(--outline) cursor-pointer';
const FOOTER_CLASSES =
  'sticky bottom-0 flex flex-col gap-(--space-3) -mx-(--space-5) px-(--space-5) bg-(--card) pt-(--space-3) pb-[34px]';
const PANEL_PLAIN_CLASSES = 'pb-[34px]';
const PANEL_ACTIONS_CLASSES = 'pb-0';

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
        [style.max-height.px]="maxHeight()"
      >
        <span aria-hidden="true" class="mx-auto block h-[5px] w-[44px] rounded-(--radius-pill) bg-(--rule)"></span>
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

  protected readonly closeClasses = CLOSE_CLASSES;
  protected readonly footerClasses = FOOTER_CLASSES;
  protected readonly titleId = 'ui-sheet-title-' + nextTitleId++;

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly actions = contentChild(UiSheetActions);

  protected readonly hasActions = computed(() => this.actions() !== undefined);
  protected readonly classes = computed(() => (this.open() ? OPEN_CLASSES : CLOSED_CLASSES));
  protected readonly panelClasses = computed(
    () => `${PANEL_CLASSES} ${this.hasActions() ? PANEL_ACTIONS_CLASSES : PANEL_PLAIN_CLASSES}`,
  );

  constructor() {
    effect(() => this.panel()?.nativeElement.focus());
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
