import { Component, computed, input } from '@angular/core';

import { AISLES, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { UiAvatar } from '@joanroucoux/listo-ui/avatar';

export const PRESENCE_TONES = ['self', 'other'] as const;
export type PresenceTone = (typeof PRESENCE_TONES)[number];

@Component({
  selector: 'ui-presence',
  imports: [UiAvatar],
  template: `
    <span size="xs" ui-avatar [name]="who()" [tone]="whoTone()"></span>
    <span class="flex flex-col gap-(--space-1)">
      <span>{{ who() }} fait les courses</span>
      @if (hasLast()) {
        <span class="type-small flex flex-wrap items-center gap-x-(--space-2) text-(--muted)">
          @if (itemText()) {
            {{ itemText() }}
          }
          @if (aisle() && name()) {
            <span
              aria-hidden="true"
              class="size-(--dot) shrink-0 rounded-(--radius-round)"
              [style.background]="fill()"
            ></span>
          }
          @if (name() || ago()) {
            <span>
              @if (name()) {
                <b class="font-extrabold text-(--ink)">{{ name() }}</b>
              }
              @if (ago()) {
                <span>{{ agoText() }}</span>
              }
            </span>
          }
        </span>
      }
    </span>
  `,
  host: {
    class: 'type-meta flex items-center gap-(--space-2) m-0 text-(--ink)',
  },
})
export class UiPresence {
  readonly who = input.required<string>();
  readonly whoTone = input<PresenceTone>('other');
  readonly item = input<string>();
  readonly aisle = input<Aisle>();
  readonly aisleName = input<string>();
  readonly ago = input<string>();
  protected readonly name = computed(() => {
    const aisle = this.aisle();
    return this.aisleName() ?? (aisle ? AISLES[aisle] : undefined);
  });
  protected readonly hasLast = computed(() => Boolean(this.item() || this.name() || this.ago()));
  protected readonly itemText = computed(() => {
    const item = this.item();
    return item ? 'A pris ' + item + (this.name() ? ' au rayon' : '') : null;
  });
  protected readonly agoText = computed(() => (this.name() ? ', ' : '') + 'il y a ' + this.ago());
  protected readonly fill = computed(() => 'var(--' + this.aisle() + ')');
}
