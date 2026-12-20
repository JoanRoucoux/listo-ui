import { Component, computed, input } from '@angular/core';

import { AISLES, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiBadge } from '@joanroucoux/listo-ui/badge';
import { UiCard } from '@joanroucoux/listo-ui/card';

let nextId = 0;

const HEADER_CLASSES = 'flex items-center gap-(--space-3) pt-(--space-3) pb-(--space-2) px-(--space-4) text-(--r-ink)';

const countLabel = (count: number): string => count + (count > 1 ? ' articles' : ' article') + ' à prendre';

@Component({
  selector: 'ui-aisle-band',
  imports: [UiBadge, UiCard],
  template: `
    <section padding="none" ui-card [attr.aria-labelledby]="headingId">
      <div [class]="HEADER_CLASSES" [style.background]="fill()">
        <h2 class="type-section m-0 min-w-0 flex-1" [id]="headingId">{{ name() }}</h2>
        @let total = count();
        @if (total !== undefined) {
          <ui-badge size="s" tone="ink" [aisle]="aisle()" [count]="total" [label]="countLabel(total)" />
        }
      </div>
      <ng-content />
    </section>
  `,
  host: { class: 'block' },
})
export class UiAisleBand {
  readonly aisle = input.required<Aisle>();
  readonly aisleName = input<string>();
  readonly count = input<number>();
  protected readonly HEADER_CLASSES = HEADER_CLASSES;
  protected readonly headingId = 'ui-aisle-band-' + nextId++;
  protected readonly fill = computed(() => 'var(--' + this.aisle() + ')');
  protected readonly name = computed(() => this.aisleName() ?? AISLES[this.aisle()]);
  protected readonly countLabel = countLabel;
}
