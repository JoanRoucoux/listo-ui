import { Component, computed, input } from '@angular/core';

import { UiAvatar } from '@joanroucoux/listo-ui/avatar';

export const COURSE_BANNER_SHOPPER_TONES = ['self', 'other'] as const;
export type CourseBannerShopperTone = (typeof COURSE_BANNER_SHOPPER_TONES)[number];

@Component({
  selector: 'ui-course-banner',
  imports: [UiAvatar],
  template: `
    <span aria-hidden="true" class="size-(--dot) shrink-0 rounded-(--radius-round) bg-(--mark-ink)"></span>
    <span class="type-label min-w-0 flex-1 whitespace-nowrap">{{ text() }}</span>
    @if (shopper(); as who) {
      <span
        size="s"
        ui-avatar
        [label]="shopperLabel() ?? who + ' est au magasin'"
        [name]="who"
        [tone]="shopperTone()"
      ></span>
    }
  `,
  host: {
    class:
      'flex items-center gap-(--space-3) box-border h-(--control) pl-(--space-4) pr-[6px] rounded-(--radius-tile) bg-(--mark) text-(--mark-ink) shadow-(--lift)',
    role: 'status',
  },
})
export class UiCourseBanner {
  readonly since = input<string>();
  readonly label = input<string>();
  readonly shopper = input<string>();
  readonly shopperTone = input<CourseBannerShopperTone>('other');
  readonly shopperLabel = input<string>();
  protected readonly text = computed(() => {
    const since = this.since();
    return this.label() ?? (since ? 'En course depuis ' + since : 'En course');
  });
}
