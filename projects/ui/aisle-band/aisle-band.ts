import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, model } from '@angular/core';

import { AISLES, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiBadge } from '@joanroucoux/listo-ui/badge';
import { UiCard } from '@joanroucoux/listo-ui/card';
import { UiIcon } from '@joanroucoux/listo-ui/icon';

let nextId = 0;

const HEADER_CLASSES = 'flex items-center gap-(--space-3) pt-(--space-3) pb-(--space-2) px-(--space-4) text-(--r-ink)';

const STICKY_CLASSES = 'type-section m-0 sticky top-(--band-top,0px) z-1 text-(--r-ink)';
const FOLDER_CLASSES =
  'm-0 flex w-full items-center gap-(--space-3) border-0 bg-transparent p-0 text-left text-inherit cursor-pointer select-none min-h-(--row) px-(--space-4)! focus-visible:outline-offset-[-3px]';
const FOLD_CLASSES =
  'grid transition-[grid-template-rows,visibility] duration-(--dur-medium) ease-(--ease-move) motion-reduce:transition-none';
const OPEN_CLASSES = 'grid-rows-[1fr]';
const CLOSED_CLASSES = 'grid-rows-[0fr] invisible';
const CHEVRON_CLASSES = 'transition-[rotate] duration-(--dur-medium) motion-reduce:transition-none';

const countLabel = (count: number): string => count + (count > 1 ? ' articles' : ' article') + ' à prendre';

@Component({
  selector: 'ui-aisle-band',
  imports: [NgTemplateOutlet, UiBadge, UiCard, UiIcon],
  template: `
    <ng-template #rows><ng-content /></ng-template>
    <ng-template #badge>
      @let total = count();
      @if (total !== undefined) {
        <ui-badge size="s" tone="ink" [aisle]="aisle()" [count]="total" [label]="countLabel(total)" />
      }
    </ng-template>
    <section padding="none" ui-card [attr.aria-labelledby]="headingId">
      @if (foldable()) {
        <h2 [class]="stickyClasses" [style.background]="fill()">
          <button type="button" [attr.aria-expanded]="open()" [class]="folderClasses" (click)="open.set(!open())">
            <span class="min-w-0 flex-1" [id]="headingId">{{ name() }}</span>
            <ng-container *ngTemplateOutlet="badge" />
            <ui-icon name="chevron-down" [class]="chevronClasses()" [size]="22" />
          </button>
        </h2>
        <div [attr.inert]="open() ? null : ''" [class]="foldClasses()">
          <div class="min-h-0 overflow-hidden">
            <ng-container *ngTemplateOutlet="rows" />
          </div>
        </div>
      } @else {
        <div [class]="headerClasses" [style.background]="fill()">
          <h2 class="type-section m-0 min-w-0 flex-1" [id]="headingId">{{ name() }}</h2>
          <ng-container *ngTemplateOutlet="badge" />
        </div>
        <ng-container *ngTemplateOutlet="rows" />
      }
    </section>
  `,
  host: { class: 'block' },
})
export class UiAisleBand {
  readonly aisle = input.required<Aisle>();
  readonly aisleName = input<string>();
  readonly count = input<number>();
  readonly foldable = input(false);
  readonly open = model(true);

  protected readonly headerClasses = HEADER_CLASSES;
  protected readonly stickyClasses = STICKY_CLASSES;
  protected readonly folderClasses = FOLDER_CLASSES;
  protected readonly foldClasses = computed(() => `${FOLD_CLASSES} ${this.open() ? OPEN_CLASSES : CLOSED_CLASSES}`);
  protected readonly chevronClasses = computed(() => (this.open() ? `${CHEVRON_CLASSES} rotate-180` : CHEVRON_CLASSES));
  protected readonly headingId = 'ui-aisle-band-' + nextId++;
  protected readonly fill = computed(() => 'var(--' + this.aisle() + ')');
  protected readonly name = computed(() => this.aisleName() ?? AISLES[this.aisle()]);
  protected readonly countLabel = countLabel;
}
